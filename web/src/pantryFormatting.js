export function formatPantryQuantity(quantity) {
	if (quantity == null || quantity === "") return "—";
	return String(quantity).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}
