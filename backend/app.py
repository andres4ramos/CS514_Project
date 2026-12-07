from flask import Flask, jsonify, request
from flask_cors import CORS
from decimal import Decimal, InvalidOperation
import mysql.connector
from db import get_db_connection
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

# Fetch recipes from database with optional searching
@app.route("/api/recipes", methods=["GET"])
def get_recipes():
    connection = None
    cursor = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Get optional search query parameters from url (ex. /api/recipes?search=chicken)
        search_query = request.args.get("search", "").strip()
        # Search keywords are split by "+" inside url (/api/recipes?search=<search1>+<search2>+...)
        search_keywords = [kw.strip() for kw in search_query.split()]

        # Get optional tag query parameters for filtering from url (ex. /api/recipes?tags=vegetarian)
        tag_query = request.args.get("tags", "").strip()
        # Tags are split by "+" inside url (/api/recipes?tags=<tag1>+<tag2>+...)
        tag_keywords = [kw.strip() for kw in tag_query.split()]

        # Build dynamic SQL query
        sql_query = "SELECT * FROM recipes WHERE 1=1"
        params = []

        for kw in search_keywords:
            sql_query += " AND (name LIKE %s OR ingredients LIKE %s OR search_terms LIKE %s)"
            search_pattern = f"%{kw}%"
            params.append(search_pattern)
            params.append(search_pattern)
            params.append(search_pattern)

        for kw in tag_keywords:
            sql_query += " AND tags LIKE %s"
            tag_pattern = f"%{kw}%"
            params.append(tag_pattern)

        sql_query += " LIMIT 50"

        cursor.execute(sql_query, tuple(params))
        recipes = cursor.fetchall()

        # Clean data from MySQL
        for recipe in recipes:
            recipe["ingredients"] = parse_db_field(recipe.get("ingredients"))
            recipe["ingredients_raw_str"] = parse_db_field(recipe.get("ingredients_raw_str"))
            recipe["steps"] = parse_db_field(recipe.get("steps"))
            recipe["tags"] = parse_db_field(recipe.get("tags"))
            recipe["search_terms"] = parse_db_field(recipe.get("search_terms"))

        return jsonify(recipes), 200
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
                "ORDER BY name <> %s, name LIMIT 20",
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

    ingredient_id = data.get("ingredient_id")
    if type(ingredient_id) is not int or ingredient_id <= 0:
        return jsonify({"error": "ingredient_id must be a positive integer"}), 400

    unit = data.get("unit")
    if not isinstance(unit, str) or not 1 <= len(unit.strip()) <= 50:
        return jsonify({"error": "unit must contain 1 to 50 characters"}), 400
    unit = unit.strip()

    change_type = data.get("change_type", "add")
    if change_type not in ("add", "correct"):
        return jsonify({"error": "change_type must be add or correct"}), 400

    try:
        quantity = Decimal(str(data.get("quantity")))
    except InvalidOperation:
        return jsonify({"error": "quantity must be a number"}), 400

    max_quantity = Decimal("99999999.99")
    if (not quantity.is_finite() or quantity < 0 or quantity > max_quantity
            or quantity != quantity.quantize(Decimal("0.01"))):
        return jsonify({"error": "quantity must be nonnegative with up to two decimal places"}), 400
    if change_type == "add" and quantity == 0:
        return jsonify({"error": "quantity must be greater than zero for an add"}), 400

    try:
        with get_db_connection() as conn, conn.cursor() as cursor:
            try:
                # Lock the ingredient so two requests can safely add its first stock row.
                cursor.execute("SELECT id FROM ingredients WHERE id = %s FOR UPDATE", (ingredient_id,))
                if cursor.fetchone() is None:
                    return jsonify({"error": "Ingredient not found"}), 404

                cursor.execute(
                    "SELECT quantity, unit FROM pantry_items WHERE ingredient_id = %s FOR UPDATE",
                    (ingredient_id,),
                )
                current = cursor.fetchone()
                old_quantity = Decimal("0")
                old_unit = unit
                if current:
                    old_quantity = current[0] or Decimal("0")
                    old_unit = current[1]
                    if change_type == "add" and old_quantity and old_unit != unit:
                        return jsonify({"error": "Use the same unit as the current stock"}), 409

                new_quantity = quantity
                if change_type == "add":
                    new_quantity = old_quantity + quantity
                if new_quantity > max_quantity:
                    return jsonify({"error": "The resulting quantity is too large"}), 400

                cursor.execute(
                    "INSERT INTO pantry_items (ingredient_id, quantity, unit) VALUES (%s, %s, %s) "
                    "ON DUPLICATE KEY UPDATE quantity = %s, unit = %s",
                    (ingredient_id, new_quantity, unit, new_quantity, unit),
                )
                history = [(ingredient_id, change_type, new_quantity - old_quantity, unit)]
                if change_type == "correct" and old_unit != unit:
                    history = [(ingredient_id, change_type, new_quantity, unit)]
                    if old_quantity:
                        history.insert(0, (ingredient_id, change_type, -old_quantity, old_unit))

                cursor.executemany(
                    "INSERT INTO pantry_history (ingredient_id, change_type, quantity_delta, unit) "
                    "VALUES (%s, %s, %s, %s)",
                    history,
                )
                conn.commit()
            except Exception:
                conn.rollback()  # if one write fails, neither one counts
                raise
    except Exception:
        app.logger.exception("Could not save pantry stock")
        return jsonify({"error": "Could not save the pantry item"}), 500

    return jsonify({"message": "item saved"}), 201


# Run server on http://localhost:5000
if __name__ == "__main__":
    app.run(debug=True, port=5000)
