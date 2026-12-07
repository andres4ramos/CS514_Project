import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { findIngredients } from "../api/pantry";
import IngredientSelect from "./IngredientSelect";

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
		<fieldset className="scan-ingredient" disabled={saving}>
			<legend>Detected: {item.name}</legend>
			<label>Search catalog
				<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
			</label>
			<label>Ingredient
				<IngredientSelect items={[...options.values()]} disabled={saving}
					value={item.ingredient_id} onChange={(id) => {
						onChange({ selected: options.get(id), ingredient_id: id });
					}} />
			</label>
			<label>Quantity
				<input type="number" min="0.01" max="99999999.99" step="0.01" required
					value={item.quantity} onChange={(event) => onChange({ quantity: event.target.value })} />
			</label>
			<label>Unit
				<input required maxLength={50} value={item.unit}
					onChange={(event) => onChange({ unit: event.target.value })} />
			</label>
			{results.isError && <p role="alert">Could not search the ingredient catalog.</p>}
			{results.data?.length === 0 && <p>No ingredients match that search.</p>}
		</fieldset>
	);
}
