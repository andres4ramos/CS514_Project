import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { findIngredients } from "../api/pantry";
import IngredientSelect from "./IngredientSelect";
import PantryNotes from "./PantryNotes";

export default function ScanIngredient({ item, saving, onChange }) {
	const [search, setSearch] = useState(item.name);
	const term = search.trim();
	const results = useQuery({
		queryKey: ["ingredient-search", term],
		queryFn: ({ signal }) => findIngredients(term, signal),
		enabled: term.length > 0,
	});
	const options = new Map();
	for (const option of [...item.options, ...(results.data ?? [])]) options.set(option.id, option);
	if (item.selected) options.set(item.selected.id, item.selected);

	return (
		<fieldset className="pantry-review-fields" disabled={saving} aria-label={`Detected ${item.name}`}>
			<label className="pantry-field pantry-review-wide"><span>Search ingredient</span>
				<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
			</label>
			<label className="pantry-field pantry-review-wide"><span>Ingredient</span>
				<IngredientSelect items={[...options.values()]} disabled={saving}
					value={item.ingredient_id} onChange={(id) => {
						onChange({ selected: options.get(id), ingredient_id: id });
					}} />
			</label>
			<label className="pantry-field"><span>Quantity</span>
				<input type="number" min="0.01" max="99999999.99" step="0.01" required
					value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} />
			</label>
			<label className="pantry-field"><span>Unit</span>
				<input required maxLength={50} value={item.unit}
					onChange={(event) => onChange({ unit: event.target.value })} />
			</label>
			<PantryNotes note={item.note} />
			{results.isError && <p className="pantry-review-wide" role="alert">Could not search the ingredient catalog.</p>}
			{results.data?.length === 0 && <p className="pantry-help text-xs font-normal pantry-review-wide">No ingredients match that search.</p>}
		</fieldset>
	);
}
