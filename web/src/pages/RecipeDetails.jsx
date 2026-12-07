import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchRecipeById } from "../api/recipes";
import RecipePhoto from "../components/RecipePhoto";
import CookButton from "../components/CookButton";
import NavBar from "../components/NavBar";
import "./RecipeDetails.css";

export default function RecipeDetails() {
	const { id } = useParams();

	const { data: recipe, isLoading, isError } = useQuery({
		queryKey: ["recipe", id],
		queryFn: () => fetchRecipeById(id),
	});

	let content;
	if (isLoading) {
		content = <p role="status">Loading recipe...</p>;
	} else if (isError) {
		content = <p role="alert">Unable to load recipe</p>;
	} else if (!recipe) {
		content = <p>Recipe not found</p>;
	} else {
		content = <RecipeContent recipe={recipe} />;
	}

	return (
		<div className="recipe-details">
			<NavBar />
			<main className="recipe-detail-content">
				<Link to="/" className="fluent-button secondary">&#8592; Back to recipes</Link>
				{content}
			</main>
		</div>
	);
}

function RecipeContent({ recipe }) {
	const ingredients = recipe.ingredients_raw_str?.length
		? recipe.ingredients_raw_str
		: recipe.ingredients;
	const description = recipe.description?.trim();

	return (
		<>
			<header>
				<h1>{recipe.name}</h1>
				{recipe.servings != null && <p className="recipe-servings">Servings: {recipe.servings}</p>}
			</header>
			<RecipePhoto url={recipe.image_url} name={recipe.name} />
			{description && description !== "Delhi, India" && <p>{description}</p>}
			<CookButton key={recipe.id} recipe={recipe} />

			<section className="recipe-section">
				<h2>Ingredients</h2>
				<ul className="recipe-ingredients">
					{ingredients.map((ingredient, index) => (
						<li key={index}>{ingredient}</li>
					))}
				</ul>
			</section>

			<section className="recipe-section">
				<h2>Steps</h2>
				<ol className="recipe-steps">
					{recipe.steps.map((step, index) => (
						<li key={index}>{step}</li>
					))}
				</ol>
			</section>
		</>
	);
}
