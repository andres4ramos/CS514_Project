import { useQuery } from "@tanstack/react-query";
import { useState } from 'react';
import { Pagination } from "antd";
import "./HomePage.css";
import { fetchRecipes } from "../api/recipes";
import NavBar from "../components/NavBar";
import RecipeCard from "../components/RecipeCard";
import SearchBar from "../components/SearchBar";
import TagFilters from "../components/TagFilters";

export default function HomePage() {
	const [currentPage, setCurrentPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");
	const [filters, setFilters] = useState({
		mealType: "",
		prepTime: "",
		dietary: "",
	});

	const pageSize = 6; //each page display up to six recipes

	const { data: recipes, isLoading, isError } = useQuery({
		queryKey: ["recipes", searchTerm, filters],
		queryFn: () => fetchRecipes(searchTerm, filters),
	});

	const handleSearch = (value) => {
		// if (!value.trim()) return;

		setCurrentPage(1);
		setSearchTerm(value);
	};

	const handleFilterChange = (name, value) => {
		setFilters((prev) => ({
			...prev,
			[name]: value || "",
		}));
		setCurrentPage(1);
	};

	return (

		<div className="home-page">
			<NavBar />
			<div className="home-header">
				<h1>Recipes</h1>
				<SearchBar onSearch={handleSearch} />
			</div>

			{isError && <p>Unable to load recipes.</p>}

			{isLoading ? (<p>Loading recipes...</p>) : (
				<>
					<div className="home-body">
						<div className="filter">
							<TagFilters
								filters={filters}
								onFilterChange={handleFilterChange}
							/>
						</div>
						<div>
							<p className="recipe-count">{recipes.length} recipes</p>
							<div className="recipe-grid">
								{recipes.slice(
									(currentPage - 1) * pageSize, currentPage * pageSize
								).map(recipe => (
									<RecipeCard key={recipe.id} recipe={recipe} />
								))}
							</div>

							<Pagination
								className="browse-pagination"
								classNames={{ item: "fluent-button" }}
								current={currentPage}
								total={recipes.length}
								pageSize={pageSize}
								onChange={(page) => setCurrentPage(page)}
							/>
						</div>
					</div>
				</>
			)}
		</div>
	);

}
