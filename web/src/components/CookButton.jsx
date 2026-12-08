import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recordCooking } from "../api/pantry";

export default function CookButton({ recipe, iconOnly = false, disabled = false, disabledReason }) {
	const [confirming, setConfirming] = useState(false);
	const [servings, setServings] = useState(recipe.servings > 0 ? recipe.servings : 1);
	const queryClient = useQueryClient();
	const cooking = useMutation({
		mutationFn: () => recordCooking(recipe.id, Number(servings)),
		onSuccess: () => {
			setConfirming(false);
			queryClient.invalidateQueries({ queryKey: ["pantry"] });
			queryClient.invalidateQueries({ queryKey: ["recipe-matches"] });
			queryClient.invalidateQueries({ queryKey: ["pantry-history"] });
		},
	});

	function confirmCooking(event) {
		event.preventDefault();
		if (!disabled && !cooking.isPending) cooking.mutate();
	}

	function startCooking() {
		cooking.reset();
		setConfirming(true);
	}

	return (
		<div className={iconOnly ? "cook-controls cook-controls-overlay" : "cook-controls"}>
			{confirming && !disabled ? (
				<form className="cook-confirm fluent-surface bg-white/70 backdrop-blur-xl shadow-xl rounded-xl p-6" onSubmit={confirmCooking} aria-label={`Confirm cooking ${recipe.name}`}>
					<label className="text-xs font-normal">Servings made {" "}
						<input type="number" min="1" max="2147483647" step="1" required
							value={servings} disabled={cooking.isPending}
							onChange={(event) => setServings(event.target.value)} />
					</label>{" "}
					<button className="fluent-button" type="submit" disabled={cooking.isPending}>
						{cooking.isPending ? "Recording…" : "Confirm cooking"}
					</button>{" "}
					<button className="fluent-button secondary" type="button" disabled={cooking.isPending} onClick={() => {
						cooking.reset();
						setConfirming(false);
					}}>Cancel</button>
				</form>
			) : iconOnly ? (
				<button className="cook-icon shadow-lg" type="button" disabled={disabled} aria-label="I cooked this"
					title={disabled ? disabledReason || "Add the missing ingredients to cook this" : "I cooked this"} onClick={startCooking}>
					<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
						<path d="M7.2 13.6A4.2 4.2 0 1 1 8.9 5.4a5.2 5.2 0 0 1 6.2 0a4.2 4.2 0 1 1 1.7 8.2" />
						<path d="M6.2 13.6h11.6v3.9a1.5 1.5 0 0 1-1.5 1.5H7.7a1.5 1.5 0 0 1-1.5-1.5v-3.9Z" />
						<path d="M6.2 16.4h11.6" />
					</svg>
				</button>
			) : (
				<button className="fluent-button" type="button" aria-label={`I cooked this: ${recipe.name}`} onClick={startCooking}>I cooked this</button>
			)}
			{cooking.isError && <p role="alert">{cooking.error.message}</p>}
			{cooking.isSuccess && <p role="status">Meal recorded and pantry updated.</p>}
		</div>
	);
}
