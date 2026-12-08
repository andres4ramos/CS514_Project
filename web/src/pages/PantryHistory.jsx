import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchPantryHistory } from "../api/pantry";
import { formatPantryQuantity } from "../pantryFormatting";
import "./PantryPage.css";

function todayDate() {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${now.getFullYear()}-${month}-${day}`;
}

export default function PantryHistory() {
	const today = todayDate();
	const [date, setDate] = useState(today);
	const validDate = Boolean(date) && date <= today;
	const history = useQuery({
		queryKey: ["pantry-history", date],
		queryFn: () => fetchPantryHistory(date),
		enabled: validDate,
	});

	return (
		<>
			<main className="pantry-page gap-8">
				<Link className="fluent-button secondary pantry-back" to="/pantry">Back to pantry</Link>
				<h1 className="text-3xl font-semibold">Pantry history</h1>
				<section className="pantry-card fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6" aria-labelledby="stock-title">
					<h2 className="text-xl font-semibold" id="stock-title">Pantry stock</h2>
					<p className="pantry-help text-xs font-normal">See what was in your pantry at the end of the selected date.</p>
					<label className="pantry-field pantry-date"><span>Pantry as of</span>
						<input type="date" max={today} value={date}
							onInput={(event) => setDate(event.currentTarget.value)} />
					</label>
					{!validDate && <p className="pantry-help text-xs font-normal">Choose today or an earlier date.</p>}
					{validDate && history.isPending && <p>Loading pantry history…</p>}
					{history.isError && <p role="alert">{history.error.message}</p>}
					{history.data?.length === 0 && <p className="pantry-help text-xs font-normal">No pantry stock on that date.</p>}
					{history.data?.length > 0 && (
						<table className="pantry-history-table">
							<thead><tr><th className="text-xs font-normal" scope="col">Ingredient</th><th className="text-xs font-normal" scope="col">Quantity</th></tr></thead>
							<tbody>
								{history.data.map((item) => (
									<tr key={JSON.stringify([item.ingredient_id, item.unit])}>
										<th className="text-sm font-normal" scope="row">{item.name}</th>
										<td>{formatPantryQuantity(item.quantity)}{item.unit && ` ${item.unit}`}</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</section>
			</main>
		</>
	);
}
