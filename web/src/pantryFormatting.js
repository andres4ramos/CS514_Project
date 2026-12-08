export function formatPantryQuantity(quantity) {
	if (quantity == null || quantity === "") return "—";
	return String(quantity).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

export const PANTRY_UNITS = [
	"each", "cup", "tablespoon", "teaspoon", "pound", "ounce", "gram", "can", "package", "whole",
];

export function unitSelection(unit = "") {
	if (!unit || PANTRY_UNITS.includes(unit)) return { choice: unit, other: "" };
	return { choice: "other", other: unit };
}

export function selectedUnit(selection) {
	return selection.choice === "other" ? selection.other.trim() : selection.choice;
}
