import { API_BASE_URL } from "./recipes";

async function pantryRequest(path, options) {
	const response = await fetch(`${API_BASE_URL}/api/${path}`, options);
	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.error || "The pantry request failed.");
	}
	return data;
}

export function fetchPantry() {
	return pantryRequest("pantry");
}

export function findIngredients(search, signal) {
	const params = new URLSearchParams({ search });
	return pantryRequest(`ingredients?${params}`, { signal });
}

export function savePantryItem(item, changeType) {
	return pantryRequest("pantry", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			ingredient_id: item.ingredient_id,
			quantity: item.quantity,
			unit: item.unit,
			change_type: changeType,
		}),
	});
}
