export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV
	? "http://127.0.0.1:5000"
	: "https://backend-fork-pc2z.onrender.com");

export async function fetchRecipeMatches() {
	const response = await fetch(`${API_BASE_URL}/api/recipes/match`, { cache: "no-store" });
	if (!response.ok) {
		throw new Error("Could not load recipe matches.");
	}
	return response.json();
}

export async function fetchRecipes(searchTerm, filters, limit, offset, signal) {
	const params = new URLSearchParams({ limit, offset });

	if (searchTerm) {
		params.set("q", searchTerm);
	}

	for (const tag of Object.values(filters)) {
		if (tag) {
			params.append("tag", tag);
		}
	}

	const response = await fetch(
		`${API_BASE_URL}/api/recipes?${params}`,
		{ signal }
	);

	if (!response.ok) {
		throw new Error("Failed to fetch recipes");
	}

	return response.json();
}

export async function fetchRecipeById(id) {
	const response = await fetch(
		`${API_BASE_URL}/api/recipes/${id}`
	);

	if (!response.ok) {
		throw new Error("Failed to fetch recipe");
	}

	return response.json();
}
