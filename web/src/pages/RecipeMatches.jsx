import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchRecipeMatches } from "../api/recipes";
import RecipePhoto from "../components/RecipePhoto";
import CookButton from "../components/CookButton";
import "./RecipeMatches.css";

function MatchCard({ recipe }) {
	const complete = recipe.missing.length === 0;
	const extra = recipe.missing.length - 3;
	const fullSummary = complete
		? recipe.cook_block_reason || "You have everything"
		: `Missing: ${recipe.missing.join(", ")}`;
	let summary = fullSummary;
	if (extra > 0) {
		summary = `Missing: ${recipe.missing.slice(0, 3).join(", ")} (+${extra} more)`;
	}

	return (
		<article className="recipe-match group">
			<Link className="match-card fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg hover:border-white/60 group-hover:border-white/60" to={`/recipes/${recipe.id}`}>
				<RecipePhoto url={recipe.image_url} name={recipe.name} loading="lazy" />
				<div className="match-card-text">
					<p className="match-lead">
						<strong className="text-xl font-semibold">{recipe.coverage_percent}%</strong>
						{complete && <span className="match-check" aria-hidden="true">✓</span>}
						<span className="match-count">· {recipe.matched_ingredients} of {recipe.total_ingredients} ingredients</span>
					</p>
					<h2 className="match-title text-xl font-semibold">{recipe.name}</h2>
					<p className="match-missing" title={fullSummary}>{summary}</p>
				</div>
			</Link>
			<CookButton recipe={recipe} iconOnly disabled={!complete || Boolean(recipe.cook_block_reason)}
				disabledReason={recipe.cook_block_reason} />
		</article>
	);
}

export default function RecipeMatches() {
	const matches = useQuery({
		queryKey: ["recipe-matches"],
		queryFn: fetchRecipeMatches,
		refetchOnMount: "always",
	});
	const loadingMatches = matches.isPending || (matches.isFetching && !matches.isFetchedAfterMount);
	const recipes = loadingMatches || matches.isError ? undefined : matches.data?.recipes;

	return (
		<>
			<main className="home-page recipe-matches">
				<h1 className="text-3xl font-semibold">Recipe matches</h1>
				{loadingMatches && <p className="matches-message" role="status">Finding matches...</p>}
				{matches.isError && <p role="alert">Could not load recipe matches.</p>}
				{recipes?.length === 0 && (
					<p className="matches-message"><Link to="/pantry">Add ingredients to your pantry to see matches.</Link></p>
				)}
				{recipes?.length > 0 && (
					<div className="match-grid gap-4">
						{recipes.map((recipe) => <MatchCard key={recipe.id} recipe={recipe} />)}
					</div>
				)}
			</main>
		</>
	);
}
