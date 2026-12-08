import re
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction


UNITS = {
    "cup": ("cup", "cups", "c"),
    "tablespoon": ("tablespoon", "tablespoons", "tbsp", "tbs"),
    "teaspoon": ("teaspoon", "teaspoons", "tsp"),
    "ounce": ("ounce", "ounces", "oz"),
    "pound": ("pound", "pounds", "lb", "lbs"),
    "gram": ("gram", "grams", "g"),
    "kilogram": ("kilogram", "kilograms", "kg"),
    "milliliter": ("milliliter", "milliliters", "ml"),
    "liter": ("liter", "liters", "l"),
    "pint": ("pint", "pints", "pt"),
    "quart": ("quart", "quarts", "qt"),
    "clove": ("clove", "cloves"),
    "each": ("each", "count", "piece", "pieces", "whole", "unit", "units"),
}

MEASUREMENT = re.compile(r"^(\d+\s+\d+/\d+|\d+/\d+|\d+(?:\.\d+)?|\.\d+)(\s+)(.+)$")


def standard_unit(unit):
    unit = unit.strip().lower().rstrip(".")
    for name, aliases in UNITS.items():
        if unit in aliases:
            return name
    return unit


def read_measurement(text, name):
    match = MEASUREMENT.match(text.strip()) if isinstance(text, str) else None
    if not match:
        raise ValueError(f"No usable quantity for {name}")

    amount, gap, description = match.groups()
    if re.match(r"(?:[-–—/\d(]|to\s+\d)", description, re.IGNORECASE):
        raise ValueError(f"Ambiguous quantity for {name}")

    try:
        quantity = sum(Fraction(part) for part in amount.split())
    except (ValueError, ZeroDivisionError):
        raise ValueError(f"No usable quantity for {name}") from None
    if quantity <= 0:
        raise ValueError(f"No positive quantity for {name}")

    # The exported recipe text usually separates the unit and name with spaces.
    parts = re.split(r"\s{2,}", description, maxsplit=1)
    if len(parts) == 2:
        return quantity, standard_unit(parts[0])

    first_word = standard_unit(description.split()[0])
    if first_word in UNITS:
        return quantity, first_word

    description = description.lower()
    if len(gap) >= 5 or re.match(rf"{re.escape(name)}s?\b", description):
        return quantity, "each"
    raise ValueError(f"No usable unit for {name}")


def collect_recipe_measurements(names, quantities, ingredient_ids):
    if not names or len(names) != len(quantities):
        raise ValueError("Recipe quantities are incomplete")

    ingredients = {}
    for raw_name, raw_quantity in zip(names, quantities):
        name = raw_name.strip().lower() if isinstance(raw_name, str) else ""
        if name not in ingredient_ids:
            raise ValueError("Recipe has an ingredient with no pantry match")

        ingredient_id = ingredient_ids[name]
        if ingredient_id not in ingredients:
            ingredients[ingredient_id] = (name, [])
        ingredients[ingredient_id][1].append(read_measurement(raw_quantity, name))
    return ingredients


def display_unit(unit):
    name = standard_unit(unit)
    return f"{name}s" if name in UNITS and name != "each" else name


def recipe_unit_issue(names, quantities, ingredient_ids, pantry_units):
    try:
        ingredients = collect_recipe_measurements(names, quantities, ingredient_ids)
    except ValueError as error:
        return f"Cannot check recipe units: {error}"

    for ingredient_id, (name, measurements) in ingredients.items():
        unit = pantry_units.get(ingredient_id)
        for _, recipe_unit in measurements:
            if not unit:
                return f"Unit mismatch: pantry has no unit for {name}, this recipe needs {display_unit(recipe_unit)}"
            if standard_unit(unit) != recipe_unit:
                return f"Unit mismatch: pantry has {display_unit(unit)}, this recipe needs {display_unit(recipe_unit)}"
    return None


def prepare_deductions(cursor, ingredients, servings, recipe_servings):
    deductions = []
    for ingredient_id in sorted(ingredients):
        name, measurements = ingredients[ingredient_id]
        # Use the same lock order as pantry edits before reading current stock.
        cursor.execute("SELECT id FROM ingredients WHERE id = %s FOR UPDATE", (ingredient_id,))
        if cursor.fetchone() is None:
            raise ValueError(f"Unknown ingredient: {name}")
        cursor.execute(
            "SELECT quantity, unit FROM pantry_items WHERE ingredient_id = %s FOR UPDATE",
            (ingredient_id,),
        )
        stock = cursor.fetchone()
        if not stock or not stock[0]:
            raise ValueError(f"Not enough {name} in the pantry")

        quantity, unit = stock
        needed = Fraction(0)
        for amount, recipe_unit in measurements:
            if not unit or standard_unit(unit) != recipe_unit:
                raise ValueError(f"Check the pantry unit for {name}: expected {recipe_unit}")
            needed += amount

        scaled = needed * servings / recipe_servings
        used = (Decimal(scaled.numerator) / Decimal(scaled.denominator)).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
        if used <= 0 or used > quantity:
            raise ValueError(f"Cannot deduct {used} {unit} of {name} from the pantry")
        deductions.append((ingredient_id, used, unit))

    return deductions
