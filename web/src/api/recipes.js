export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV
	? "http://127.0.0.1:5000"
	: "https://backend-fork-pc2z.onrender.com");

export async function fetchRecipeMatches() {
	const response = await fetch(`${API_BASE_URL}/api/recipes/match`);
	if (!response.ok) {
		throw new Error("Could not load recipe matches.");
	}
	return response.json();
}

export async function fetchRecipes(searchTerm, filters) {
	const params = new URLSearchParams();

	if (searchTerm) {
		params.set("search", searchTerm);
	}

	if (filters) {
		const tags = Object.values(filters).filter(Boolean).join("+");
		if (tags.length > 0) {
			params.set("tags", tags);
		}
	}

	const query = params.toString().replace(/%2B/g, "+");
	console.log(query);

	const response = await fetch(
		`${API_BASE_URL}/api/recipes?${query}`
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
