import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchPantryHistory } from "../api/pantry";
import NavBar from "../components/NavBar";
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
			<NavBar />
			<main className="pantry-page">
				<Link to="/pantry">Back to pantry</Link>
				<h1>Pantry history</h1>
				<label>Stock at the end of {" "}
					<input type="date" max={today} value={date}
						onInput={(event) => setDate(event.currentTarget.value)} />
				</label>
				{!validDate && <p>Choose today or an earlier date.</p>}
				{validDate && history.isPending && <p>Loading pantry history…</p>}
				{history.isError && <p role="alert">{history.error.message}</p>}
				{history.data?.length === 0 && <p>No pantry stock on that date.</p>}
				{history.data?.length > 0 && (
					<div className="pantry-table-wrap">
						<table>
							<thead><tr><th>Ingredient</th><th>Quantity</th><th>Unit</th></tr></thead>
							<tbody>
								{history.data.map((item) => (
									<tr key={JSON.stringify([item.ingredient_id, item.unit])}>
										<th scope="row">{item.name}</th>
										<td>{item.quantity}</td>
										<td>{item.unit}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</main>
		</>
	);
}
