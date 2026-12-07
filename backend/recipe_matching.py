CREATE_INGREDIENT_COUNTS_VIEW = """
CREATE OR REPLACE VIEW recipe_ingredient_counts AS
SELECT recipe_id, COUNT(*) AS total_ingredients
FROM recipe_ingredients
GROUP BY recipe_id
"""


def pantry_query(ingredient_ids):
    ids = tuple(dict.fromkeys(ingredient_ids))
    if not ids:
        return "SELECT NULL AS ingredient_id WHERE FALSE", ids

    # Each ID is passed as a SQL parameter, including when there is only one.
    query = "SELECT %s AS ingredient_id" + " UNION ALL SELECT %s" * (len(ids) - 1)
    return query, ids


def rank_recipes(cursor, ingredient_ids):
    pantry, ids = pantry_query(ingredient_ids)
    cursor.execute(
        f"""
        WITH pantry AS ({pantry}),
        matches AS (
            SELECT ri.recipe_id, COUNT(*) AS matched_ingredients
            FROM recipe_ingredients AS ri
            JOIN pantry AS p ON p.ingredient_id = ri.ingredient_id
            GROUP BY ri.recipe_id
        )
        SELECT r.id AS recipe_id, r.name,
               m.matched_ingredients, c.total_ingredients,
               m.matched_ingredients / c.total_ingredients AS coverage,
               c.total_ingredients - m.matched_ingredients AS missing_ingredients
        FROM matches AS m
        JOIN recipe_ingredient_counts AS c ON c.recipe_id = m.recipe_id
        JOIN recipes AS r ON r.id = m.recipe_id
        ORDER BY coverage DESC, missing_ingredients ASC, recipe_id ASC
        LIMIT 50
        """,
        ids,
    )
    return cursor.fetchall()


def missing_ingredients(cursor, recipe_id, ingredient_ids):
    pantry, ids = pantry_query(ingredient_ids)
    cursor.execute(
        f"""
        WITH pantry AS ({pantry})
        SELECT i.id AS ingredient_id, i.name
        FROM recipe_ingredients AS ri
        JOIN ingredients AS i ON i.id = ri.ingredient_id
        LEFT JOIN pantry AS p ON p.ingredient_id = ri.ingredient_id
        WHERE ri.recipe_id = %s AND p.ingredient_id IS NULL
        ORDER BY i.name
        """,
        (*ids, recipe_id),
    )
    return cursor.fetchall()
