import { useState } from "react";
import "./RecipePhoto.css";

export default function RecipePhoto({ url, name, loading }) {
	const [failedUrl, setFailedUrl] = useState(null);
	const source = url?.trim();

	return (
		<div className="recipe-photo">
			{source && source !== failedUrl ? (
				<img
					src={source}
					alt={name}
					loading={loading}
					onError={() => setFailedUrl(source)}
				/>
			) : (
				<span className="text-xs font-normal">Photo unavailable</span>
			)}
		</div>
	);
}
