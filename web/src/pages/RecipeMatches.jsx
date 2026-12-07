import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchRecipeMatches } from "../api/recipes";
import NavBar from "../components/NavBar";
import RecipePhoto from "../components/RecipePhoto";
import CookButton from "../components/CookButton";
import "./RecipeMatches.css";

function MatchCard({ recipe }) {
	const complete = recipe.missing.length === 0;
	const extra = recipe.missing.length - 3;
	const fullSummary = complete ? "You have everything" : `Missing: ${recipe.missing.join(", ")}`;
	let summary = fullSummary;
	if (extra > 0) {
		summary = `Missing: ${recipe.missing.slice(0, 3).join(", ")} (+${extra} more)`;
	}

	return (
		<article className="recipe-match">
			<Link className="match-card" to={`/recipes/${recipe.id}`}>
				<RecipePhoto url={recipe.image_url} name={recipe.name} loading="lazy" />
				<div className="match-card-text">
					<p className="match-lead">
						<strong>{recipe.coverage_percent}%</strong>
						{complete && <span className="match-check" aria-hidden="true">✓</span>}
						<span className="match-count">· {recipe.matched_ingredients} of {recipe.total_ingredients} ingredients</span>
					</p>
					<h2 className="match-title">{recipe.name}</h2>
					<p className="match-missing" title={fullSummary}>{summary}</p>
				</div>
			</Link>
			<CookButton recipe={recipe} iconOnly disabled={!complete} />
		</article>
	);
}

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
				{isPending && <p className="matches-message" role="status">Finding matches...</p>}
				{isError && <p role="alert">Could not load recipe matches.</p>}
				{data?.recipes.length === 0 && (
					<p className="matches-message"><Link to="/pantry">Add ingredients to your pantry to see matches.</Link></p>
				)}
				{data?.recipes.length > 0 && (
					<div className="match-grid">
						{data.recipes.map((recipe) => <MatchCard key={recipe.id} recipe={recipe} />)}
					</div>
				)}
			</main>
		</>
	);
}
