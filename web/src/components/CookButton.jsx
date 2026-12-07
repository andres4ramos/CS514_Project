import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recordCooking } from "../api/pantry";

export default function CookButton({ recipe }) {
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
		if (!cooking.isPending) cooking.mutate();
	}

	return (
		<div className="cook-controls">
			{confirming ? (
				<form onSubmit={confirmCooking} aria-label={`Confirm cooking ${recipe.name}`}>
					<label>Servings made {" "}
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
			) : (
				<button className="fluent-button" type="button" aria-label={`I cooked this: ${recipe.name}`} onClick={() => {
					cooking.reset();
					setConfirming(true);
				}}>I cooked this</button>
			)}
			{cooking.isError && <p role="alert">{cooking.error.message}</p>}
			{cooking.isSuccess && <p role="status">Meal recorded and pantry updated.</p>}
		</div>
	);
}
