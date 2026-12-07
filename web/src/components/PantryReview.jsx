export default function PantryReview({ items, saving, onRemove, onConfirm }) {
	return (
		<section aria-labelledby="pantry-review-title">
			<h2 id="pantry-review-title">Review items</h2>
			{items.length === 0 ? <p>No items to review.</p> : (
				<>
					<ul className="pantry-review-list">
						{items.map((item, index) => (
							<li key={index}>
								<span>{item.name} · {item.quantity} {item.unit}</span>
								<button type="button" disabled={saving} onClick={() => onRemove(index)}>
									Remove {item.name}
								</button>
							</li>
						))}
					</ul>
					<button type="button" disabled={saving} onClick={onConfirm}>
						Confirm and save
					</button>
				</>
			)}
		</section>
	);
}
