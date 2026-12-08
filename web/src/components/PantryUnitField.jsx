import { PANTRY_UNITS } from "../pantryFormatting";

export default function PantryUnitField({ selection, onChange, disabled, className }) {
	return (
		<div className={className}>
			<label className="pantry-field"><span>Unit</span>
				<select required disabled={disabled} value={selection.choice}
					onChange={(event) => onChange({ ...selection, choice: event.target.value })}>
					<option value="" disabled>Choose a unit</option>
					{PANTRY_UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
					<option value="other">Other</option>
				</select>
			</label>
			{selection.choice === "other" && (
				<label className="pantry-field"><span>Other unit</span>
					<input required maxLength={50} disabled={disabled} value={selection.other}
						onChange={(event) => onChange({ ...selection, other: event.target.value })} />
				</label>
			)}
		</div>
	);
}
