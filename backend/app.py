from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import date, datetime, time, timedelta
from hashlib import sha256
import mysql.connector
from werkzeug.exceptions import RequestEntityTooLarge
from db import get_db_connection
from cooking import collect_recipe_measurements, prepare_deductions, recipe_unit_issue
from pantry import PantryError, read_pantry_item, save_pantry_stock
from scanner import (
    MAX_PHOTO_BYTES, MAX_SUGGESTIONS, VisionUnavailable,
    catalog_suggestions, detect_ingredients, read_photo,
)
from recipe_matching import rank_recipes, recipe_ingredient_rows, recipe_measurement_rows
import ast
import json

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for React requests to backend
CORS(app)

# Converts lists from MySQL into Python lists for React
def parse_db_field(value):
    if value is None or value == "":
        return []
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            return []
        
        # Try standard JSON parsing first
        try:
            parsed = json.loads(stripped)
            if isinstance(parsed, list):
                return parsed
            return [parsed]
        except (json.JSONDecodeError, TypeError):
            pass

        # Try Python literal evaluation for sets/tuples stored as strings
        try:
            parsed = ast.literal_eval(stripped)
            if isinstance(parsed, (list, set, tuple)):
                return list(parsed)
            return [parsed]
        except (ValueError, SyntaxError):
            return [stripped]

    return value if isinstance(value, list) else [value]

# Verify backend is working
@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Recipe Finder API is running"})

# Browse one page of recipes and count every recipe matching the same filters.
@app.route("/api/recipes", methods=["GET"])
def get_recipes():
    try:
        limit = int(request.args.get("limit", "50"))
        offset = int(request.args.get("offset", "0"))
    except ValueError:
        return jsonify({"error": "Limit and offset must be integers."}), 400

    if not 1 <= limit <= 100 or not 0 <= offset <= 2147483647:
        return jsonify({"error": "Limit must be 1 to 100 and offset must be 0 to 2147483647."}), 400

    search = request.args.get("q", request.args.get("search", "")).strip().lower()
    tags = request.args.getlist("tag")
    if not tags:
        tags = request.args.get("tags", "").replace("+", " ").split()

    where = " FROM recipes WHERE 1=1"
    params = []

    for word in search.split():
        where += (
            " AND (LOCATE(%s, LOWER(name)) > 0 OR LOCATE(%s, LOWER(ingredients)) > 0"
            " OR LOCATE(%s, LOWER(search_terms)) > 0)"
        )
        params.extend((word, word, word))

    for tag in tags:
        tag = tag.strip().lower()
        if tag:
            where += " AND LOCATE(%s, LOWER(tags)) > 0"
            params.append(tag)

    order = " ORDER BY id"
    page_params = params.copy()
    if search:
        # Put titles containing the search phrase first. ID keeps paging stable.
        order = " ORDER BY COALESCE(LOCATE(%s, LOWER(name)), 0) = 0, id"
        page_params.append(search)

    try:
        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT COUNT(*) AS total" + where, tuple(params))
            total = cursor.fetchone()["total"]
            cursor.execute(
                "SELECT *" + where + order + " LIMIT %s OFFSET %s",
                (*page_params, limit, offset),
            )
            recipes = cursor.fetchall()

        for recipe in recipes:
            recipe["ingredients"] = parse_db_field(recipe.get("ingredients"))
            recipe["ingredients_raw_str"] = parse_db_field(recipe.get("ingredients_raw_str"))
            recipe["steps"] = parse_db_field(recipe.get("steps"))
            recipe["tags"] = parse_db_field(recipe.get("tags"))
            recipe["search_terms"] = parse_db_field(recipe.get("search_terms"))

        return jsonify({"recipes": recipes, "total": total})
    except mysql.connector.Error as e:
        return jsonify({"error": f"Database Error: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Server Error: {str(e)}"}), 500


@app.route("/api/recipes/match", methods=["GET"])
def match_recipes():
    try:
        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT ingredient_id, unit FROM pantry_items WHERE quantity > 0")
            pantry_units = {row["ingredient_id"]: row["unit"] for row in cursor.fetchall()}
            pantry_ids = list(pantry_units)
            if not pantry_ids:
                return jsonify({"pantry_empty": True, "recipes": []})

            recipes = rank_recipes(cursor, pantry_ids)
            recipes_by_id = {}
            complete_ingredients = {}
            for recipe in recipes:
                recipe["have"] = []
                recipe["missing"] = []
                recipes_by_id[recipe["id"]] = recipe
                if recipe["missing_count"] == 0:
                    complete_ingredients[recipe["id"]] = {}

            rows = recipe_ingredient_rows(cursor, list(recipes_by_id), pantry_ids)
            for row in rows:
                recipe = recipes_by_id[row["recipe_id"]]
                if row["pantry_id"] is None:
                    recipe["missing"].append(row["name"])
                else:
                    recipe["have"].append(row["name"])
                    if row["recipe_id"] in complete_ingredients:
                        complete_ingredients[row["recipe_id"]][row["name"]] = row["ingredient_id"]

            for row in recipe_measurement_rows(cursor, complete_ingredients):
                recipe_id = row["id"]
                recipes_by_id[recipe_id]["cook_block_reason"] = recipe_unit_issue(
                    parse_db_field(row["ingredients"]),
                    parse_db_field(row["ingredients_raw_str"]),
                    complete_ingredients[recipe_id],
                    pantry_units,
                )

            return jsonify({"pantry_empty": False, "recipes": recipes})
    except mysql.connector.Error:
        app.logger.exception("Could not match pantry ingredients to recipes")
        return jsonify({"error": "Could not load recipe matches"}), 500


# Fetch single recipe from database
@app.route("/api/recipes/<int:recipe_id>", methods=["GET"])
def get_recipe_by_id(recipe_id):
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Execute query to get all recipe fields
        cursor.execute("SELECT * FROM recipes WHERE id = %s", (recipe_id,))
        recipe = cursor.fetchone()

        # Display error if recipe id not in database
        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        # Clean data from MySQL
        recipe["ingredients"] = parse_db_field(recipe.get("ingredients"))
        recipe["ingredients_raw_str"] = parse_db_field(recipe.get("ingredients_raw_str"))
        recipe["steps"] = parse_db_field(recipe.get("steps"))
        recipe["tags"] = parse_db_field(recipe.get("tags"))
        recipe["search_terms"] = parse_db_field(recipe.get("search_terms"))
        
        return jsonify(recipe), 200
    except mysql.connector.Error as e:
        return jsonify({"error": f"Database Error: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Server Error: {str(e)}"}), 500
    # Close database connections
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.route("/api/ingredients", methods=["GET"])
def search_ingredients():
    search = request.args.get("search", "").strip().lower()
    if not search:
        return jsonify([])

    try:
        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute(
                "SELECT id, name FROM ingredients WHERE LOCATE(%s, name) > 0 "
                "ORDER BY name <> %s, name",
                (search, search),
            )
            return jsonify(cursor.fetchall())
    except mysql.connector.Error:
        app.logger.exception("Could not search ingredients")
        return jsonify({"error": "Could not search ingredients"}), 500


@app.route("/api/pantry", methods=["GET"])
def get_pantry():
    try:
        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute(
                "SELECT p.ingredient_id, i.name, p.quantity, p.unit, p.updated_at "
                "FROM pantry_items p JOIN ingredients i ON i.id = p.ingredient_id "
                "ORDER BY i.name"
            )
            return jsonify(cursor.fetchall()), 200
    except mysql.connector.Error:
        app.logger.exception("Could not load pantry stock")
        return jsonify({"error": "Could not load the pantry"}), 500


@app.route("/api/pantry", methods=["POST"])
def add_pantry_item():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object"}), 400

    change_type = data.get("change_type", "add")
    if change_type not in ("add", "correct"):
        return jsonify({"error": "change_type must be add or correct"}), 400

    try:
        item = read_pantry_item(data, change_type)
        with get_db_connection() as conn, conn.cursor() as cursor:
            try:
                save_pantry_stock(cursor, item, change_type)
                conn.commit()
            except Exception:
                conn.rollback()  # if one write fails, neither one counts
                raise
    except PantryError as error:
        return jsonify({"error": str(error)}), error.status
    except mysql.connector.Error:
        app.logger.exception("Could not save pantry stock")
        return jsonify({"error": "Could not save the pantry item"}), 500

    return jsonify({"message": "item saved"}), 201


@app.route("/api/scan", methods=["POST"])
def scan_photo():
    request.max_content_length = MAX_PHOTO_BYTES + 65536
    try:
        files = list(request.files.items(multi=True))
        if len(files) != 1 or files[0][0] != "photo":
            return jsonify({"error": "Upload exactly one photo"}), 400
        photo = read_photo(files[0][1])
    except RequestEntityTooLarge:
        return jsonify({"error": "Choose one photo up to 5 MB"}), 413
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    try:
        with get_db_connection() as conn, conn.cursor() as cursor:
            cursor.execute(
                "INSERT INTO scans (image_ref, image_data) VALUES (%s, %s)",
                (f"sha256:{sha256(photo).hexdigest()}", photo),
            )
            scan_id = cursor.lastrowid
            conn.commit()

        try:
            names = detect_ingredients(photo)
        except VisionUnavailable as error:
            app.logger.warning("Scan %s: %s", scan_id, error)
            return jsonify({"scan_id": scan_id, "error": str(error)}), 503

        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute("SELECT id, name FROM ingredients ORDER BY name")
            suggestions = catalog_suggestions(names, cursor.fetchall())
            cursor.execute("UPDATE scans SET detected_ingredients = %s WHERE id = %s", (json.dumps(names), scan_id))
            conn.commit()
    except mysql.connector.Error:
        app.logger.exception("Could not save a photo scan")
        return jsonify({"error": "Could not save the scan. You can still add ingredients manually."}), 500

    return jsonify({"scan_id": scan_id, "confirmed": False, "suggestions": suggestions}), 201


@app.route("/api/scan/<int:scan_id>/confirm", methods=["POST"])
def confirm_scan(scan_id):
    data = request.get_json(silent=True)
    items = data.get("items") if isinstance(data, dict) else None
    if not isinstance(items, list) or not 1 <= len(items) <= MAX_SUGGESTIONS:
        return jsonify({"error": "Confirm between 1 and 20 ingredients"}), 400

    try:
        # Take ingredient locks in the same order as the cooking endpoint.
        entries = [read_pantry_item(item, "add") for item in items]
        entries.sort(key=lambda entry: entry[0])
        with get_db_connection() as conn, conn.cursor() as cursor:
            try:
                cursor.execute(
                    "SELECT detected_ingredients, confirmed_at FROM scans WHERE id = %s FOR UPDATE",
                    (scan_id,),
                )
                scan = cursor.fetchone()
                if scan is None:
                    return jsonify({"error": "Scan not found"}), 404
                if scan[1] is not None:
                    return jsonify({"message": "Scan already confirmed", "confirmed": True})
                if not scan[0] or not json.loads(scan[0]):
                    return jsonify({"error": "This scan has no ingredients to confirm"}), 409

                for item in entries:
                    save_pantry_stock(cursor, item, "add", scan_id=scan_id)
                cursor.execute("UPDATE scans SET confirmed_at = CURRENT_TIMESTAMP WHERE id = %s", (scan_id,))
                conn.commit()
            except Exception:
                conn.rollback()
                raise
    except PantryError as error:
        return jsonify({"error": str(error)}), error.status
    except mysql.connector.Error:
        app.logger.exception("Could not confirm a photo scan")
        return jsonify({"error": "Could not confirm the scan"}), 500

    return jsonify({"message": "Scan confirmed", "confirmed": True}), 201


@app.route("/api/pantry/history", methods=["GET"])
def get_pantry_history():
    as_of = request.args.get("as_of", "")
    try:
        day = date.fromisoformat(as_of)
        offset = int(request.args.get("offset_minutes", "0"))
        if day.isoformat() != as_of or not -840 <= offset <= 840:
            raise ValueError
        # Use the following midnight as an exclusive cutoff, converted to UTC.
        cutoff = datetime.combine(day + timedelta(days=1), time.min)
        cutoff += timedelta(minutes=offset)
    except (ValueError, OverflowError):
        return jsonify({"error": "Send as_of as YYYY-MM-DD and a valid timezone offset"}), 400

    try:
        with get_db_connection() as conn, conn.cursor(dictionary=True) as cursor:
            cursor.execute("SET time_zone = '+00:00'")
            cursor.execute(
                "SELECT i.id AS ingredient_id, i.name, h.unit, SUM(h.quantity_delta) AS quantity "
                "FROM pantry_history h JOIN ingredients i ON i.id = h.ingredient_id "
                "WHERE h.created_at < %s "
                "GROUP BY i.id, i.name, h.unit HAVING SUM(h.quantity_delta) > 0 "
                "ORDER BY i.name, h.unit",
                (cutoff,),
            )
            return jsonify(cursor.fetchall())
    except mysql.connector.Error:
        app.logger.exception("Could not reconstruct pantry history")
        return jsonify({"error": "Could not load pantry history"}), 500


@app.route("/api/cook", methods=["POST"])
def cook_recipe():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object"}), 400

    recipe_id = data.get("recipe_id")
    servings = data.get("servings")
    if (type(recipe_id) is not int or not 1 <= recipe_id <= 2147483647
            or type(servings) is not int or not 1 <= servings <= 2147483647):
        return jsonify({"error": "recipe_id and servings must be positive integers"}), 400

    try:
        with get_db_connection() as conn, conn.cursor() as cursor:
            cursor.execute(
                "SELECT servings, ingredients, ingredients_raw_str FROM recipes WHERE id = %s",
                (recipe_id,),
            )
            recipe = cursor.fetchone()
            if recipe is None:
                return jsonify({"error": "Recipe not found"}), 404

            recipe_servings, stored_names, stored_quantities = recipe
            names = parse_db_field(stored_names)
            quantities = parse_db_field(stored_quantities)
            if not recipe_servings or recipe_servings < 0 or not names or len(names) != len(quantities):
                return jsonify({"error": "Recipe servings or quantities are incomplete"}), 422

            cursor.execute(
                "SELECT i.name, i.id FROM recipe_ingredients ri "
                "JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = %s",
                (recipe_id,),
            )
            ingredient_ids = dict(cursor.fetchall())
            try:
                ingredients = collect_recipe_measurements(names, quantities, ingredient_ids)
            except ValueError as error:
                return jsonify({"error": str(error)}), 422

            try:
                deductions = prepare_deductions(cursor, ingredients, servings, recipe_servings)
            except ValueError as error:
                return jsonify({"error": str(error)}), 409

            try:
                cursor.execute(
                    "INSERT INTO cooking_events (recipe_id, servings_made) VALUES (%s, %s)",
                    (recipe_id, servings),
                )
                event_id = cursor.lastrowid
                for ingredient_id, used, unit in deductions:
                    # prepare_deductions already locked and checked this stock row.
                    cursor.execute(
                        "SELECT quantity FROM pantry_items WHERE ingredient_id = %s",
                        (ingredient_id,),
                    )
                    remaining = cursor.fetchone()[0] - used
                    if remaining == 0:
                        cursor.execute(
                            "DELETE FROM pantry_items WHERE ingredient_id = %s",
                            (ingredient_id,),
                        )
                    else:
                        cursor.execute(
                            "UPDATE pantry_items SET quantity = quantity - %s WHERE ingredient_id = %s",
                            (used, ingredient_id),
                        )
                    cursor.execute(
                        "INSERT INTO pantry_history (ingredient_id, change_type, quantity_delta, unit, note) "
                        "VALUES (%s, 'cook_deduct', %s, %s, %s)",
                        (ingredient_id, -used, unit, f"Cooking event {event_id}"),
                    )
                conn.commit()
            except Exception:
                conn.rollback()
                raise
    except mysql.connector.Error:
        app.logger.exception("Could not record cooked recipe")
        return jsonify({"error": "Could not record the cooked recipe"}), 500

    return jsonify({"message": "Meal recorded", "cooking_event_id": event_id}), 201


# Run server on http://localhost:5000
if __name__ == "__main__":
    app.run(debug=True, port=5000)
