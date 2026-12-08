import "./OverviewPage.css";

export default function OverviewPage() {
	return (
		<main className="overview-page document-page">
			<header className="overview-header fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h1 className="text-3xl font-semibold">Overview &amp; Instructions</h1>
				<p className="text-base font-normal">This space is to inform our users the resources available on Spatula's recipe website</p>
				<p className="text-base font-normal">To learn more about how the website was developed and designed go to <a href="https://github.com/andres4ramos/CS514_Project" target="_blank" rel="noopener noreferrer">Github Repository</a></p>
			</header>
			<section className="fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-3xl font-semibold">Browse</h2>
				<p className="text-base font-normal">The Browse page shows the user recipes available and it gives them the option of using filters for meal type, preparation time, and dietary preference, to help the user find the right recipe. The Browse page encourages the user to use the search bar to search the recipes through ingredients, or recipe name.</p>
			</section>
			<section className="fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-3xl font-semibold">Pantry</h2>
				<p className="text-base font-normal">The Pantry page shows a pantry tracker. In this page the user can keep track of what they have in the pantry. History button takes user to another page where a past pantry is saved, making it easier for the user to know check what was previously on their pantry. The user is also able to edit the quantity of the food they currently have by clicking edit quantity and then choosing the ingredient they want to change its quantity. The user is able to add more ingredients to their pantry by searching ingredient, choosing ingredient, setting the quantity they have and the units of that quantity.</p>
			</section>
			<section className="fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-3xl font-semibold">Recipe Matches</h2>
				<p className="text-base font-normal">The Recipe Matches page shows recipes that have a match with the ingredient you currently have listed in your pantry. The recipes are given a percentage showing the percentage of ingredient the user currently has in their pantry that matches the ones needed to prepare the recipe. The user is even told what ingredients are missing to be able to prepare that recipe.</p>
			</section>
		</main>
	);
}
