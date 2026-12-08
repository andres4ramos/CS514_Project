import { Select, Space } from "antd";

export default function TagFilters({ filters, onFilterChange }) {
	return (
		<Space wrap size={16}>
			<Select
				classNames={{ popup: { root: "fluent-surface bg-white/70 backdrop-blur-xl shadow-xl rounded-xl" } }}
				listItemHeight={44}
				placeholder="Meal Type"
				aria-label="Meal Type"
				allowClear
				value={filters.mealType || undefined}
				onChange={(value) => onFilterChange("mealType", value)}
				options={[
					{ value: "breakfast", label: "Breakfast" },
					{ value: "lunch", label: "Lunch" },
					{ value: "dinner", label: "Dinner" },
					{ value: "desserts", label: "Dessert" },
				]}
			/>

			<Select
				classNames={{ popup: { root: "fluent-surface bg-white/70 backdrop-blur-xl shadow-xl rounded-xl" } }}
				listItemHeight={44}
				placeholder="Preparation Time"
				aria-label="Preparation Time"
				allowClear
				value={filters.prepTime || undefined}
				onChange={(value) => onFilterChange("prepTime", value)}
				options={[
					{ value: "15-minutes-or-less", label: "Under 15 minutes" },
					{ value: "30-minutes-or-less", label: "Under 30 minutes" },
					{ value: "60-minutes-or-less", label: "Under 60 minutes" },
				]}
			/>

			<Select
				classNames={{ popup: { root: "fluent-surface bg-white/70 backdrop-blur-xl shadow-xl rounded-xl" } }}
				listItemHeight={44}
				placeholder="Dietary Preference"
				aria-label="Dietary Preference"
				allowClear
				value={filters.dietary || undefined}
				onChange={(value) => onFilterChange("dietary", value)}
				options={[
					{ value: "vegetarian", label: "Vegetarian" },
					{ value: "healthy", label: "Healthy" },
					{ value: "low-carb", label: "Low Carb" },
					{ value: "low-sodium", label: "Low Sodium" },
					{ value: "low-cholesterol", label: "Low Cholesterol" },
					{ value: "low-calorie", label: "Low Calorie" },
				]}
			/>
		</Space>
	);
}