from decimal import Decimal, InvalidOperation


MAX_QUANTITY = Decimal("99999999.99")


class PantryError(ValueError):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def read_pantry_item(data, change_type):
    if not isinstance(data, dict):
        raise PantryError("Send a JSON object for each pantry item")

    ingredient_id = data.get("ingredient_id")
    if type(ingredient_id) is not int or not 1 <= ingredient_id <= 2147483647:
        raise PantryError("Choose a valid ingredient")

    unit = data.get("unit")
    if not isinstance(unit, str) or not 1 <= len(unit.strip()) <= 50:
        raise PantryError("unit must contain 1 to 50 characters")

    try:
        quantity = Decimal(str(data.get("quantity")))
    except InvalidOperation:
        raise PantryError("quantity must be a number") from None

    if (not quantity.is_finite() or quantity < 0 or quantity > MAX_QUANTITY
            or quantity != quantity.quantize(Decimal("0.01"))):
        raise PantryError("quantity must be nonnegative with up to two decimal places")
    if change_type == "add" and quantity == 0:
        raise PantryError("quantity must be greater than zero for an add")

    return ingredient_id, quantity, unit.strip()


def save_pantry_stock(cursor, item, change_type, scan_id=None):
    ingredient_id, quantity, unit = item
    # Lock the ingredient before the stock row, even when stock does not exist yet.
    cursor.execute("SELECT id FROM ingredients WHERE id = %s FOR UPDATE", (ingredient_id,))
    if cursor.fetchone() is None:
        raise PantryError("Ingredient not found", 404)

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
            raise PantryError("Use the same unit as the current stock", 409)

    new_quantity = quantity
    if change_type == "add":
        new_quantity = old_quantity + quantity
    if new_quantity > MAX_QUANTITY:
        raise PantryError("The resulting quantity is too large")

    cursor.execute(
        "INSERT INTO pantry_items (ingredient_id, quantity, unit) VALUES (%s, %s, %s) "
        "ON DUPLICATE KEY UPDATE quantity = %s, unit = %s",
        (ingredient_id, new_quantity, unit, new_quantity, unit),
    )
    if scan_id is not None:
        cursor.execute(
            "INSERT INTO pantry_history (ingredient_id, change_type, quantity_delta, unit, note, scan_id) "
            "VALUES (%s, 'add', %s, %s, 'from scan', %s)",
            (ingredient_id, quantity, unit, scan_id),
        )
        return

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
