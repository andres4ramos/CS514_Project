export default function PantryReview({ items, saving, onRemove, onConfirm, renderItem, canConfirm = true }) {
	return (
		<section aria-labelledby="pantry-review-title">
			<h2 id="pantry-review-title">Review items</h2>
			{items.length === 0 ? <p>No items to review.</p> : (
				<form onSubmit={(event) => {
					event.preventDefault();
					if (!saving && canConfirm) onConfirm();
				}}>
					<ul className="pantry-review-list">
						{items.map((item, index) => (
							<li key={item.reviewId ?? index}>
								{renderItem ? renderItem(item, index) : <span>{item.name} · {item.quantity} {item.unit}</span>}
								<button className="fluent-button secondary" type="button" disabled={saving} onClick={() => onRemove(index)}>
									Remove {item.name}
								</button>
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
