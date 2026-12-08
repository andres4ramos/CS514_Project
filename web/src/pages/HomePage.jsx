import { useQuery } from "@tanstack/react-query";
import { useState } from 'react';
import { Pagination } from "antd";
import "./HomePage.css";
import { fetchRecipes } from "../api/recipes";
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

	const pageSize = 6;
	const offset = (currentPage - 1) * pageSize;

	const { data, isPending, isError } = useQuery({
		queryKey: ["recipes", searchTerm, filters, currentPage],
		queryFn: ({ signal }) => fetchRecipes(searchTerm, filters, pageSize, offset, signal),
	});

	const handleSearch = (value) => {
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
			<div className="home-header">
				<h1 className="text-3xl font-semibold">Recipes</h1>
				<SearchBar onSearch={handleSearch} />
			</div>

			<div className="home-body gap-8">
				<div className="filter">
					<TagFilters filters={filters} onFilterChange={handleFilterChange} />
				</div>
				<div>
					{isPending && <p role="status">Loading recipes...</p>}
					{isError && <p role="alert">Unable to load recipes.</p>}
					{data && !isError && (
						<>
							<p className="recipe-count text-xs font-normal">{data.total} recipes</p>
							<div className="recipe-grid gap-4">
								{data.recipes.map(recipe => (
									<RecipeCard key={recipe.id} recipe={recipe} />
								))}
							</div>
							<Pagination
								className="browse-pagination"
								classNames={{ item: "fluent-button" }}
								current={currentPage}
								total={data.total}
								pageSize={pageSize}
								showSizeChanger={false}
								hideOnSinglePage
								onChange={setCurrentPage}
							/>
						</>
					)}
				</div>
			</div>
		</div>
	);
}
