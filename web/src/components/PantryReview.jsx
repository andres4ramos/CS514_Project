import { useEffect, useRef } from "react";
import { formatPantryQuantity } from "../pantryFormatting";
import PantryNotes from "./PantryNotes";

export default function PantryReview({ items, saving, onRemove, onConfirm, renderItem, canConfirm = true }) {
	const reviewCard = useRef(null);
	const previousCount = useRef(0);

	useEffect(() => {
		if (items.length > previousCount.current) {
			const card = reviewCard.current;
			const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
			card.animate({ outlineColor: ["var(--color-fluent-blue)", "var(--color-fluent-blue)"] }, 200);
		}
		previousCount.current = items.length;
	}, [items.length]);

	return (
		<section className="pantry-card pantry-review-card fluent-surface bg-white/70 backdrop-blur-xl shadow-md rounded-lg p-6" aria-labelledby="pantry-review-title" ref={reviewCard}>
			<h2 className="text-xl font-semibold" id="pantry-review-title">Review items</h2>
			<p className="pantry-help text-xs font-normal">Check the items before saving them to your pantry.</p>
			{items.length === 0 ? <p className="pantry-help text-xs font-normal">No items to review.</p> : (
				<form onSubmit={(event) => {
					event.preventDefault();
					if (!saving && canConfirm) onConfirm();
				}}>
					<ul className="pantry-review-list">
						{items.map((item, index) => (
							<li className="pantry-review-row" key={item.reviewId ?? index}>
								<div className="pantry-row-title">
									<h3 className="text-xl font-semibold">{item.name}</h3>
									<button className="pantry-remove" type="button" disabled={saving}
										aria-label={`Remove ${item.name}`} onClick={() => onRemove(index)}>Remove</button>
								</div>
								{renderItem ? renderItem(item, index) : (
									<div className="pantry-review-fields">
										<label className="pantry-field"><span>Quantity</span>
											<input type="text" value={formatPantryQuantity(item.quantity)} readOnly />
										</label>
										<label className="pantry-field"><span>Unit</span>
											<input type="text" value={item.unit} readOnly />
										</label>
										<PantryNotes note={item.note} />
									</div>
								)}
							</li>
						))}
					</ul>
					<button className="fluent-button" type="submit" disabled={saving || !canConfirm}>
						Confirm and save
					</button>
				</form>
			)}
		</section>
	);
}
