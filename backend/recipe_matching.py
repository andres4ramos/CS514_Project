CREATE_INGREDIENT_COUNTS_VIEW = """
CREATE OR REPLACE VIEW recipe_ingredient_counts AS
SELECT recipe_id, COUNT(*) AS total_ingredients
FROM recipe_ingredients
GROUP BY recipe_id
"""


def rank_recipes(cursor, ingredient_ids):
    if not ingredient_ids:
        return []

    placeholders = ", ".join(["%s"] * len(ingredient_ids))
    cursor.execute(
        f"""
        SELECT r.id AS id, r.name, r.image_url, r.servings,
               COUNT(*) AS matched_ingredients, c.total_ingredients,
               ROUND(100.0 * COUNT(*) / c.total_ingredients) AS coverage_percent,
               c.total_ingredients - COUNT(*) AS missing_count
        FROM recipe_ingredients AS ri
        JOIN recipe_ingredient_counts AS c ON c.recipe_id = ri.recipe_id
        JOIN recipes AS r ON r.id = ri.recipe_id
        WHERE ri.ingredient_id IN ({placeholders})
        GROUP BY r.id, r.name, r.image_url, r.servings, c.total_ingredients
        ORDER BY 100.0 * COUNT(*) / c.total_ingredients DESC, missing_count, r.id
        LIMIT 50
        """,
        tuple(ingredient_ids),
    )
    return cursor.fetchall()


def recipe_ingredient_rows(cursor, recipe_ids, ingredient_ids):
    if not recipe_ids:
        return []

    recipe_slots = ", ".join(["%s"] * len(recipe_ids))
    pantry_ids = tuple(ingredient_ids) or (None,)
    pantry_slots = ", ".join(["%s"] * len(pantry_ids))
    cursor.execute(
        f"""
        SELECT ri.recipe_id, i.id AS ingredient_id, i.name, p.id AS pantry_id
        FROM recipe_ingredients AS ri
        JOIN ingredients AS i ON i.id = ri.ingredient_id
        LEFT JOIN ingredients AS p ON p.id = i.id AND p.id IN ({pantry_slots})
        WHERE ri.recipe_id IN ({recipe_slots})
        ORDER BY ri.recipe_id, i.name
        """,
        (*pantry_ids, *recipe_ids),
    )
    return cursor.fetchall()


def recipe_measurement_rows(cursor, recipe_ids):
    if not recipe_ids:
        return []

    placeholders = ", ".join(["%s"] * len(recipe_ids))
    cursor.execute(
        f"SELECT id, ingredients, ingredients_raw_str FROM recipes WHERE id IN ({placeholders})",
        tuple(recipe_ids),
    )
    return cursor.fetchall()
