export default function PantryNotes({ note }) {
	return (
		<label className="pantry-field">
			<span>Notes</span>
			<input type="text" value={note ?? ""} placeholder="No notes recorded" readOnly />
		</label>
	);
}
