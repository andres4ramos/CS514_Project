import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPantry, findIngredients, savePantryItem } from "../api/pantry";
import NavBar from "../components/NavBar";
import IngredientSelect from "../components/IngredientSelect";
import PantryReview from "../components/PantryReview";
import "./PantryPage.css";

export default function PantryPage() {
	const queryClient = useQueryClient();
	const pantry = useQuery({ queryKey: ["pantry"], queryFn: fetchPantry });
	const [search, setSearch] = useState("");
	const [ingredientId, setIngredientId] = useState("");
	const [quantity, setQuantity] = useState("");
	const [unit, setUnit] = useState("");
	const [reviewItems, setReviewItems] = useState([]);
	const [edit, setEdit] = useState(null);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");

	const ingredientSearch = search.trim();
	const ingredients = useQuery({
		queryKey: ["ingredient-search", ingredientSearch],
		queryFn: ({ signal }) => findIngredients(ingredientSearch, signal),
		enabled: ingredientSearch.length > 0,
	});

	function addToReview(event) {
		event.preventDefault();
		setError("");
		setMessage("");
		const ingredient = ingredients.data?.find((item) => String(item.id) === ingredientId);
		if (!ingredient || !unit.trim()) {
			setError("Choose an ingredient and enter a unit.");
			return;
		}

		setReviewItems([...reviewItems, {
			ingredient_id: ingredient.id,
			name: ingredient.name,
			quantity,
			unit: unit.trim(),
		}]);
		setSearch("");
		setIngredientId("");
		setQuantity("");
		setUnit("");
	}

	async function confirmItems() {
		setSaving(true);
		setError("");
		setMessage("");
		try {
			for (const item of reviewItems) {
				await savePantryItem(item, "add");
				// Keep unsaved items in review if a later request fails.
				setReviewItems((items) => items.slice(1));
			}
			setMessage("Reviewed items saved.");
		} catch (err) {
			setError(err.message);
		} finally {
			await queryClient.invalidateQueries({ queryKey: ["pantry"] });
			await queryClient.invalidateQueries({ queryKey: ["recipe-matches"] });
			await queryClient.invalidateQueries({ queryKey: ["pantry-history"] });
			setSaving(false);
		}
	}

	async function saveCorrection(event) {
		event.preventDefault();
		setSaving(true);
		setError("");
		setMessage("");
		try {
			await savePantryItem(edit, "correct");
			await queryClient.invalidateQueries({ queryKey: ["pantry"] });
			await queryClient.invalidateQueries({ queryKey: ["recipe-matches"] });
			await queryClient.invalidateQueries({ queryKey: ["pantry-history"] });
			setEdit(null);
			setMessage("Inventory updated.");
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
			<NavBar />
			<main className="pantry-page">
				<h1>Pantry</h1>
				<Link to="/pantry/history">View pantry history</Link>
				{error && <p role="alert">{error}</p>}
				{message && <p role="status">{message}</p>}
				<section aria-labelledby="inventory-title">
					<h2 id="inventory-title">Current inventory</h2>
					{pantry.isPending && <p>Loading inventory…</p>}
					{pantry.isError && <p role="alert">Could not load the pantry.</p>}
					{pantry.data?.length === 0 && <p>Your pantry is empty.</p>}
					{pantry.data?.length > 0 && (
						<div className="pantry-table-wrap">
							<table>
								<thead><tr><th>Ingredient</th><th>Quantity</th><th>Unit</th><th>Actions</th></tr></thead>
								<tbody>
									{pantry.data.map((item) => {
											const editing = edit?.ingredient_id === item.ingredient_id;
											return (
												<tr key={item.ingredient_id}>
													<th scope="row">{item.name}</th>
													<td>{editing ? (
														<input aria-label={`${item.name} quantity`} form="pantry-edit" type="number"
															required min="0" max="99999999.99" step="0.01" disabled={saving}
															value={edit.quantity} onChange={(event) => setEdit({ ...edit, quantity: event.target.value })} />
													) : item.quantity}</td>
													<td>{editing ? (
														<input aria-label={`${item.name} unit`} form="pantry-edit" required maxLength={50}
															disabled={saving} value={edit.unit} onChange={(event) => setEdit({ ...edit, unit: event.target.value })} />
													) : item.unit}</td>
													<td>{editing ? (
														<form id="pantry-edit" className="pantry-actions" onSubmit={saveCorrection}>
													<button className="fluent-button" disabled={saving}>Save</button>
													<button className="fluent-button secondary" type="button" disabled={saving} onClick={() => setEdit(null)}>Cancel</button>
														</form>
													) : (
												<button className="fluent-button secondary" type="button" disabled={saving || edit !== null} onClick={() => setEdit({
															...item, quantity: item.quantity ?? "", unit: item.unit ?? "",
														})}>Edit {item.name}</button>
													)}</td>
												</tr>
											);
									})}
								</tbody>
							</table>
						</div>
					)}
				</section>

				<section aria-labelledby="manual-entry-title">
					<h2 id="manual-entry-title">Manual entry</h2>
					<form onSubmit={addToReview}>
						<fieldset className="pantry-entry" disabled={saving}>
							<label>Search ingredients
								<input type="search" value={search} onChange={(event) => {
									setSearch(event.target.value);
								setIngredientId("");
								}} />
							</label>
							<label>Ingredient
								<IngredientSelect items={ingredients.data ?? []} disabled={saving}
									value={ingredientId ? Number(ingredientId) : undefined}
									onChange={(id) => setIngredientId(String(id))} />
							</label>
							<label>Quantity
								<input type="number" required min="0.01" max="99999999.99" step="0.01"
									value={quantity} onChange={(event) => setQuantity(event.target.value)} />
							</label>
							<label>Unit
								<input required maxLength={50} value={unit} onChange={(event) => setUnit(event.target.value)} />
							</label>
							<button className="fluent-button">Add to review</button>
						</fieldset>
					</form>
					{ingredients.isError && <p role="alert">Could not search ingredients.</p>}
					{ingredients.data?.length === 0 && <p>No matching ingredients.</p>}
				</section>

				<PantryReview items={reviewItems} saving={saving} onConfirm={confirmItems}
					onRemove={(index) => setReviewItems(reviewItems.filter((_, position) => position !== index))} />

				<div className="pantry-upload">
					<Link className="fluent-button secondary" to="/pantry/scan">Upload photo</Link>
				</div>
			</main>
		</>
	);
}
