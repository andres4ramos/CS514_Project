import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchRecipeMatches } from "../api/recipes";
import NavBar from "../components/NavBar";
import RecipeCard from "../components/RecipeCard";
import CookButton from "../components/CookButton";
import "./RecipeMatches.css";

export default function RecipeMatches() {
	const { data, isPending, isError } = useQuery({
		queryKey: ["recipe-matches"],
		queryFn: fetchRecipeMatches,
	});

	return (
		<>
			<NavBar />
			<main className="home-page recipe-matches">
				<h1>Recipe matches</h1>
				{isPending && <p>Loading matches…</p>}
				{isError && <p role="alert">Could not load recipe matches.</p>}
				{data?.pantry_empty && (
					<p><Link to="/pantry">Add some ingredients to your pantry to see matches.</Link></p>
				)}
				{data && !data.pantry_empty && data.recipes.length === 0 && (
					<p>No recipes match your pantry ingredients.</p>
				)}
				{data?.recipes.length > 0 && (
					<div className="match-grid">
						{data.recipes.map((recipe) => (
							<article className="recipe-match" key={recipe.id}>
								<RecipeCard recipe={recipe}>
									<p><strong>{recipe.coverage_percent}% match</strong></p>
									<p>You have: {recipe.have.join(", ")}</p>
									<p>Missing: {recipe.missing.join(", ") || "None"}</p>
								</RecipeCard>
								<CookButton recipe={recipe} />
							</article>
						))}
					</div>
				)}
			</main>
		</>
	);
}
