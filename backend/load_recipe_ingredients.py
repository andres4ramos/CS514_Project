from app import parse_db_field
from db import get_db_connection

BATCH_SIZE = 1000


def collect_ingredients(cursor):
    cursor.execute(
        """SELECT CHARACTER_MAXIMUM_LENGTH FROM information_schema.COLUMNS
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'recipe_ingredients'
               AND COLUMN_NAME = 'quantity_text'"""
    )
    quantity_limit = cursor.fetchone()[0]
    cursor.execute("SELECT id, ingredients, ingredients_raw_str FROM recipes ORDER BY id")
    ingredient_names = set()
    recipe_links = []

    for recipe_id, stored_names, stored_quantities in cursor.fetchall():
        names = parse_db_field(stored_names)
        quantities = parse_db_field(stored_quantities)
        links = {}
        for index, raw_name in enumerate(names):
            if not isinstance(raw_name, str):
                raise ValueError(f"Recipe {recipe_id} has a non-text ingredient name")
            name = raw_name.strip().lower()
            if not name:
                continue
            quantity = quantities[index] if index < len(quantities) else None
            # The primary key allows one link per recipe and ingredient.
            links.setdefault(name, quantity)

        if not links:
            raise ValueError(f"Recipe {recipe_id} has no named ingredients")
        for name, quantity in links.items():
            if quantity is not None and (
                not isinstance(quantity, str) or len(quantity) > quantity_limit
            ):
                raise ValueError(
                    f"Recipe {recipe_id}: quantity for {name!r} does not fit "
                    f"quantity_text (maximum {quantity_limit} characters)"
                )
            recipe_links.append((recipe_id, name, quantity))
        ingredient_names.update(links)

    return sorted(ingredient_names), recipe_links


def insert_batches(cursor, statement, rows):
    for start in range(0, len(rows), BATCH_SIZE):
        cursor.executemany(statement, rows[start : start + BATCH_SIZE])


def load_recipe_ingredients():
    with get_db_connection() as connection, connection.cursor() as cursor:
        cursor.execute("SELECT DATABASE()")
        if cursor.fetchone()[0] != "recipe_finder":
            raise RuntimeError("Expected the recipe_finder database")

        cursor.execute(
            "SELECT (SELECT COUNT(*) FROM ingredients), "
            "(SELECT COUNT(*) FROM recipe_ingredients)"
        )
        if cursor.fetchone() != (0, 0):
            raise RuntimeError("Reset both target tables before rerunning this load")

        names, recipe_links = collect_ingredients(cursor)
        insert_batches(cursor, "INSERT INTO ingredients (name) VALUES (%s)", [(name,) for name in names])

        cursor.execute("SELECT name, id FROM ingredients")
        ingredient_ids = dict(cursor.fetchall())
        links = [(recipe_id, ingredient_ids[name], quantity) for recipe_id, name, quantity in recipe_links]
        insert_batches(
            cursor,
            "INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity_text) "
            "VALUES (%s, %s, %s)",
            links,
        )

        cursor.execute(
            """SELECT COUNT(*) FROM recipes AS r
               WHERE NOT EXISTS (
                   SELECT 1 FROM recipe_ingredients AS ri WHERE ri.recipe_id = r.id
               )"""
        )
        if cursor.fetchone()[0]:
            raise RuntimeError("Some recipes have no ingredient links")

        connection.commit()
        print(f"Loaded {len(names):,} ingredients and {len(links):,} recipe links")


if __name__ == "__main__":
    load_recipe_ingredients()
