import { Card } from "antd";
import { Link } from "react-router-dom";
import RecipePhoto from "./RecipePhoto";
import "./RecipeCard.css";

export default function RecipeCard({ recipe, children }) {
	return (
		<Link to={`/recipes/${recipe.id}`} className="recipe-card-link group">
			<Card
				className="recipe-card fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg hover:border-white/60 group-hover:border-white/60"
				title={<h2 className="text-xl font-semibold">{recipe.name}</h2>}
				cover={<RecipePhoto url={recipe.image_url} name={recipe.name} loading="lazy" />}
			>
				{children ?? (
					<>
						<h3 className="text-xs font-normal">Ingredients</h3>

						<ul>
							{/* Display first 4 ingredients only */}
							{recipe.ingredients.slice(0, 4).map((ingredient) => (
								<li key={ingredient}>{ingredient}</li>
							))}
						</ul>

						{recipe.ingredients.length > 4 && (
							<p>+ {recipe.ingredients.length - 4} more ingredients</p>
						)}
					</>
				)}
			</Card>
		</Link>
	);
}
