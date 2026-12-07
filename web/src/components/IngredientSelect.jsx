import { Select } from "antd";

export default function IngredientSelect({ items, value, onChange, disabled }) {
	return (
		<Select
			aria-label="Ingredient"
			className="ingredient-select"
			classNames={{ popup: { root: "pantry-ingredient-flyout" } }}
			placeholder="Choose an ingredient"
			value={value}
			onChange={onChange}
			disabled={disabled}
			options={items.map((item) => ({ value: item.id, label: item.name }))}
			popupMatchSelectWidth
			listHeight={240}
			listItemHeight={36}
		/>
	);
}
