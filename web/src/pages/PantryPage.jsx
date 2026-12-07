import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPantry, findIngredients, savePantryItem } from "../api/pantry";
import IngredientSelect from "../components/IngredientSelect";
import PantryReview from "../components/PantryReview";
import PantryNotes from "../components/PantryNotes";
import { formatPantryQuantity } from "../pantryFormatting";
import "./PantryPage.css";

export default function PantryPage() {
	const queryClient = useQueryClient();
	const pantry = useQuery({ queryKey: ["pantry"], queryFn: fetchPantry });
	const [search, setSearch] = useState("");
	const [ingredientId, setIngredientId] = useState("");
	const [quantity, setQuantity] = useState("");
	const [unit, setUnit] = useState("");
	const [reviewItems, setReviewItems] = useState([]);
	const [editOpen, setEditOpen] = useState(false);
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

	function pickEditItem(event) {
		const item = pantry.data?.find((item) => String(item.ingredient_id) === event.target.value);
		setEdit(item ? {
			...item,
			quantity: item.quantity ?? "",
			unit: item.unit ?? "",
		} : null);
	}

	function closeEdit() {
		setEditOpen(false);
		setEdit(null);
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
			closeEdit();
			setMessage("Inventory updated.");
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
			<main className="pantry-page">
				<h1>Pantry</h1>
				{error && <p role="alert">{error}</p>}
				{message && <p role="status">{message}</p>}
				<section className="pantry-card" aria-labelledby="inventory-title">
					<div className="pantry-card-header">
						<div>
							<h2 id="inventory-title">Current inventory</h2>
							<p className="pantry-help">See what you have on hand.</p>
						</div>
						<div className="pantry-actions">
							<Link className="fluent-button secondary" to="/pantry/history">History</Link>
							<button className="fluent-button secondary" type="button"
								disabled={!pantry.data?.length || editOpen || saving}
								aria-expanded={editOpen} aria-controls={editOpen ? "pantry-edit" : undefined}
								onClick={() => setEditOpen(true)}>Edit quantity</button>
						</div>
					</div>
					{pantry.isPending && <p>Loading inventory…</p>}
					{pantry.isError && <p role="alert">Could not load the pantry.</p>}
					{pantry.data?.length === 0 && <p className="pantry-help">Your pantry is empty — add something below.</p>}
					{pantry.data?.length > 0 && (
						<ul className="pantry-inventory">
							{pantry.data.map((item) => {
								const quantityText = formatPantryQuantity(item.quantity);
								const empty = quantityText === "0";
								return (
									<li key={item.ingredient_id} className={empty ? "pantry-stock-empty" : undefined}>
										<span className="pantry-item-name">{item.name}</span>
										<span className="pantry-stock-quantity">
											{quantityText}{item.unit && ` ${item.unit}`}
											{empty && <small>0 left</small>}
										</span>
									</li>
								);
							})}
						</ul>
					)}
				</section>

				{editOpen && (
					<section className="pantry-card" id="pantry-edit" aria-labelledby="edit-title">
						<h2 id="edit-title">Edit quantity</h2>
						<p className="pantry-help">Choose an item to correct its quantity or unit.</p>
						<form className="pantry-edit-form" onSubmit={saveCorrection}>
							<label className="pantry-field"><span>Item</span>
								<select required disabled={saving} value={edit?.ingredient_id ?? ""} onChange={pickEditItem}>
									<option value="">Choose an item</option>
									{pantry.data?.map((item) => (
											<option key={item.ingredient_id} value={item.ingredient_id}>
												{item.name.charAt(0).toUpperCase() + item.name.slice(1)} — {formatPantryQuantity(item.quantity)}{item.unit && ` ${item.unit}`}
											</option>
									))}
								</select>
							</label>
							{edit && (
								<div className="pantry-edit-fields">
									<label className="pantry-field pantry-edit-quantity"><span>Quantity</span>
										<input type="number" required min="0" max="99999999.99" step="0.01"
											disabled={saving} value={edit.quantity}
											onChange={(event) => setEdit({ ...edit, quantity: event.target.value })} />
									</label>
									<label className="pantry-field pantry-edit-unit"><span>Unit</span>
										<input required maxLength={50} disabled={saving} value={edit.unit}
											onChange={(event) => setEdit({ ...edit, unit: event.target.value })} />
									</label>
									<PantryNotes note={edit.note} />
								</div>
							)}
							<div className="pantry-actions">
								{edit && <button className="fluent-button" type="submit" disabled={saving}>Save</button>}
								<button className="fluent-button secondary" type="button" disabled={saving} onClick={closeEdit}>Cancel</button>
							</div>
						</form>
					</section>
				)}

				<section className="pantry-card" aria-labelledby="manual-entry-title">
					<h2 id="manual-entry-title">Add to your pantry</h2>
					<p className="pantry-help">Find an ingredient, enter the amount, and review it before saving.</p>
					<form onSubmit={addToReview}>
						<fieldset className="pantry-entry" disabled={saving}>
							<label className="pantry-field pantry-entry-wide"><span>Search ingredient</span>
								<input type="search" value={search} onChange={(event) => {
									setSearch(event.target.value);
								setIngredientId("");
								}} />
							</label>
							<label className="pantry-field pantry-entry-wide"><span>Ingredient</span>
								<IngredientSelect items={ingredients.data ?? []} disabled={saving}
									value={ingredientId ? Number(ingredientId) : undefined}
									onChange={(id) => setIngredientId(String(id))} />
							</label>
							<label className="pantry-field"><span>Quantity</span>
								<input type="number" required min="0.01" max="99999999.99" step="0.01"
									value={quantity} onChange={(event) => setQuantity(event.target.value)} />
							</label>
							<label className="pantry-field"><span>Unit</span>
								<input required maxLength={50} value={unit} onChange={(event) => setUnit(event.target.value)} />
							</label>
							<div className="pantry-actions pantry-entry-wide">
								<button className="fluent-button">Review item</button>
								<Link className="fluent-button secondary" to="/pantry/scan">Upload photo</Link>
							</div>
						</fieldset>
					</form>
					{ingredients.isError && <p role="alert">Could not search ingredients.</p>}
					{ingredients.data?.length === 0 && <p className="pantry-help">No matching ingredients.</p>}
				</section>

				<PantryReview items={reviewItems} saving={saving} onConfirm={confirmItems}
					onRemove={(index) => setReviewItems(reviewItems.filter((_, position) => position !== index))} />
			</main>
		</>
	);
}
