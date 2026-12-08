import { API_BASE_URL } from "./recipes";

async function pantryRequest(path, options) {
	const response = await fetch(`${API_BASE_URL}/api/${path}`, options);
	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(data?.error || "The pantry request failed.");
	}
	return data;
}

export function fetchPantry() {
	return pantryRequest("pantry", { cache: "no-store" });
}

export function fetchPantryHistory(date) {
	const nextMidnight = new Date(`${date}T00:00:00`);
	nextMidnight.setDate(nextMidnight.getDate() + 1);
	const params = new URLSearchParams({
		as_of: date,
		offset_minutes: nextMidnight.getTimezoneOffset(),
	});
	return pantryRequest(`pantry/history?${params}`);
}

export function recordCooking(recipeId, servings) {
	return pantryRequest("cook", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ recipe_id: recipeId, servings }),
	});
}

export function uploadPantryPhoto(photo) {
	const form = new FormData();
	form.append("photo", photo);
	return pantryRequest("scan", { method: "POST", body: form });
}

export function confirmPantryScan(scanId, items) {
	return pantryRequest(`scan/${scanId}/confirm`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ items: items.map((item) => ({
			ingredient_id: item.ingredient_id,
			quantity: item.quantity,
			unit: item.unit,
		})) }),
	});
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
