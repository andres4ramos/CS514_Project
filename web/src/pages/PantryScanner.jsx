import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { confirmPantryScan, uploadPantryPhoto } from "../api/pantry";
import PantryReview from "../components/PantryReview";
import ScanIngredient from "../components/ScanIngredient";
import "./PantryPage.css";

function PhotoPreview({ photo }) {
	const image = useRef(null);
	useEffect(() => {
		const url = URL.createObjectURL(photo);
		image.current.src = url;
		return () => URL.revokeObjectURL(url);
	}, [photo]);

	return <img className="pantry-photo-preview" ref={image} alt="Preview of the selected pantry photo" />;
}

function ScanError({ message }) {
	return <div className="pantry-error fluent-surface bg-white/70 backdrop-blur-xl shadow-md rounded-lg" role="alert"><strong className="text-base font-normal">Error</strong> {message}</div>;
}

export default function PantryScanner() {
	const queryClient = useQueryClient();
	const [photo, setPhoto] = useState(null);
	const [scanId, setScanId] = useState(null);
	const [items, setItems] = useState([]);
	const upload = useMutation({
		mutationFn: uploadPantryPhoto,
		onSuccess: (result) => {
			setScanId(result.scan_id);
			setItems(result.suggestions.map((suggestion, index) => ({
				reviewId: `${result.scan_id}-${index}`,
				name: suggestion.detected_name,
				selected: suggestion.selected,
				ingredient_id: suggestion.selected?.id,
				options: suggestion.options,
				quantity: "",
				unit: "",
			})));
		},
	});
	const confirm = useMutation({
		mutationFn: () => confirmPantryScan(scanId, items),
		onSuccess: () => {
			setItems([]);
			queryClient.invalidateQueries({ queryKey: ["pantry"] });
			queryClient.invalidateQueries({ queryKey: ["recipe-matches"] });
			queryClient.invalidateQueries({ queryKey: ["pantry-history"] });
		},
	});
	const busy = upload.isPending || confirm.isPending;

	function scanPhoto(event) {
		event.preventDefault();
		if (!photo || busy) return;
		confirm.reset();
		setItems([]);
		setScanId(null);
		upload.mutate(photo);
	}

	function editItem(index, changes) {
		setItems((current) => current.map((item, position) =>
			position === index ? { ...item, ...changes } : item));
	}

	return (
		<>
			<main className="pantry-page gap-8">
				<Link className="fluent-button secondary pantry-back" to="/pantry">Back to pantry and manual entry</Link>
				<section className="pantry-card fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6" aria-labelledby="scan-title">
					<h1 className="text-3xl font-semibold" id="scan-title">Scan a pantry photo</h1>
					<p className="pantry-help text-xs font-normal">Detections are suggestions — you confirm everything before it is saved.</p>
					<form className="pantry-scan-form" onSubmit={scanPhoto}>
						<div className="pantry-field">
							<label id="pantry-photo-label" htmlFor="pantry-photo">Pantry or grocery photo</label>
							<div className="pantry-photo-picker">
								<input id="pantry-photo" className="pantry-photo-input" type="file" accept="image/jpeg,image/png,image/webp"
									required disabled={busy} aria-labelledby="pantry-photo-label"
									onChange={(event) => setPhoto(event.target.files[0] ?? null)} />
								<label className="fluent-button secondary" htmlFor="pantry-photo">Choose photo</label>
								<span className="pantry-filename text-sm font-normal">{photo?.name ?? "No photo chosen"}</span>
							</div>
						</div>
						<p className="pantry-help text-xs font-normal">JPEG, PNG, or WebP up to 5 MB. The photo is sent to OpenRouter to identify ingredients.</p>
						{photo && <PhotoPreview photo={photo} />}
						<button className="fluent-button" type="submit" disabled={busy || !photo}>
							{upload.isPending ? "Scanning..." : "Scan photo"}
						</button>
					</form>
					{upload.isError && <ScanError message={upload.error.message} />}
					{upload.isSuccess && upload.data.suggestions.length === 0 && <p className="pantry-help text-xs font-normal">No ingredients detected. Try manual entry.</p>}
					{confirm.isError && <ScanError message={confirm.error.message} />}
					{confirm.isSuccess && <p role="status">Scan confirmed and pantry updated. <Link to="/pantry">View pantry</Link></p>}
				</section>
				{scanId && !confirm.isSuccess && items.length > 0 && (
					<PantryReview items={items} saving={busy} onConfirm={() => confirm.mutate()}
						canConfirm={items.every((item) => item.ingredient_id != null)}
						onRemove={(index) => setItems((current) => current.filter((_, position) => position !== index))}
						renderItem={(item, index) => <ScanIngredient item={item} saving={busy}
							onChange={(changes) => editItem(index, changes)} />} />
				)}
			</main>
		</>
	);
}
