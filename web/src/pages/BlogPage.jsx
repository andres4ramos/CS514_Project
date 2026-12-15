export default function BlogPage() {

	return (
		<div className="blog-page document-page">
			<h1 className="text-3xl font-semibold">Blog</h1>
			<div className="paragraph1 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">Chau Pham</h2>
				<div className="gap-4 text-base font-normal" style={{ display: "grid" }}>
					<p>Our product is a recipe planning application that aims to help users save time and make better use of the ingredients they already have at home. Users can find recipes simply by inputting ingredients they have available. Spatula will display recipes that best match their search. The application supports filtering recipes based on meal type, preparation time, and dietary preferences. In addition, Spatula uses the user’s pantry that keeps track of available ingredients and the quantities, to output the matching recipes based on the proportion of required ingredients.</p>
					<p>The main purpose of Spatula is to make meal planning more convenient. Rather than spending a long time thinking about what to cook or how to use up the ingredients left at home, users can easily find the many options available by searching on Spatula. Users can also avoid unnecessary grocery trips and potentially reduce food waste. Additionally, our application encourages users to try new dishes they might not have considered before.</p>
					<p>The project is unique because instead of requiring users to start with a specific dish in mind, we start with the ingredients they have. Unlike the traditional recipe finding process where users need to have a particular recipe in mind before searching using that dish or recipe name, Spatula starts with what users see in front of them. This provides a more flexible and simpler approach to meal planning.</p>
				</div>
			</div>
			<div className="paragraph2 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">Aaron Delgado</h2>
				<p className="text-base font-normal">Our project helps people turn the food they already have into a meal. We designed it so that anyone can use it, whether
					they cook every day or have never cooked before. The pages are clean and easy to read, and nothing gets in your way. It
					is unique because it puts the person first, not the recipe.</p>
			</div>
			<div className="paragraph3 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">Andres Ramos</h2>
				<div className="gap-4 text-base font-normal" style={{ display: "grid" }}>
					<p>During Phase 2 of Spatula, I worked on several parts of the project, with most of my focus on the backend, database tables, and recipe matching. I helped build the database structure that connects recipes, ingredients, and pantry inventory. I also handled deployment and hosting so the website could run online and our team could test the live version. My role was flexible, and I helped wherever we needed support to bring everything together.</p>
					<p>One of the biggest challenges I worked through was normalizing our dataset of 6,310 recipes into seven connected tables. Our original setup stored ingredients as text, so we had to organize that information into a structure that could support pantry tracking and recipe matching. I helped separate the data into tables and connect recipes to their ingredients so the backend could compare them against a user's pantry. We also had to work through design changes as we figured out what information to display and how the features should work together.</p>
					<p>The biggest change from Phase 1 to Phase 2 was building on our basic recipe finder and turning it into a more complete application. We added features that made the project more useful, including pantry tracking, ingredient matching, and cooking history. One honest thing I learned is that building an application feels like putting together a large puzzle, where every piece has to fit with the others. A change or issue in one part can affect several other parts, so getting everything connected and working reliably was just as important as adding new features.</p>
				</div>
			</div>
			<div className="paragraph4 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">William Gray</h2>
				<div className="gap-4 text-base font-normal" style={{ display: "grid" }}>
					<p>Our recipe finder application provides an easy way for people to find recipes that use ingredients they already have in their kitchen. Users can just enter the ingredients currently available to them, and our recipe finder gives them meal suggestions based on those ingredients. If they already have a specific dish in mind, it is easy to search for that directly. This helps users make better use of their groceries by giving them new and familiar meal ideas to consider.</p>
					<p>For additional recipe searching, our application also provides the ability to filter recipes based on meal type (breakfast, lunch, dinner, dessert), preparation time, and dietary preference. This gives more freedom to the user, allowing them to spend less time narrowing down their initial searches and filtering out unwanted recipes. Users can quickly find meals that best fit their needs without wasting time.</p>
					<p>This application guides users in the right direction based on their ingredients and personal preferences. It allows users to find new recipes from their available ingredients, or they can come prepared with a certain dish in mind. This gives users the flexibility to either stick with what they are comfortable with or try something new. Our goal is to make meal planning more convenient while saving time and reducing food waste.</p>
				</div>
			</div>
			<div className="paragraph5 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">Dhruv Ramgiri</h2>
				<div className="gap-4 text-base font-normal" style={{ display: "grid" }}>
					<p>Spatula began with a simple frustration: you open the pantry, see a few random ingredients, and have no idea what to cook. Our team set out to fix that by building a web app where you list what you have and Spatula shows recipes you can actually make, ranked by how much of each recipe you already own. In Phase 1 it was just a searchable recipe list, but in Phase 2 we rebuilt it so the pantry and the recipes could talk to each other.</p>
					<p>The biggest change was underneath the interface. Instead of storing each recipe's ingredients as one block of text, we normalized the data so every ingredient lives once in its own table and recipes link to it, which is how the database now holds 6,310 recipes, 4,534 unique ingredients, and 55,594 recipe-ingredient links. That structure lets matching run as a database query, and cooking a recipe runs as a single transaction that deducts pantry quantities, logs the change, and rolls everything back if one ingredient fails.</p>
					<p>My part of the project focused on testing and analyzing the data. I checked that the live app returned the numbers we expected, such as the full library loading and the matching results for different pantries, and I worked on analytics queries to understand how ingredients are used across recipes. Working this way made me appreciate how much of building a reliable application is verifying it against real data, and how much easier that is when the database is designed well from the start.</p>
				</div>
			</div>
			<div className="paragraph6 fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h2 className="text-xl font-semibold">Itali Pizarro Valentin</h2>
				<div className="gap-4 text-base font-normal" style={{ display: "grid" }}>
					<p>Spatula team aims to reach out to users looking for a way to keep track of their pantry, and cook new recipes. Our product encourages users to use every ingredient they have available at their home, help them reduce food waste, and try new recipes. By using our product users will be able to find new recipes that meet their needs, while also keeping track of ingredients they may have forgotten they have at home.</p>
					<p>Users of our product sometimes may not have an idea of what to cook or prepare with the ingredients they already have but by using our product they will be able to see how many ingredients they have and if they have all the ingredients for a new recipe they may want to try or if they need to buy new ingredients for the recipe they want to prepare. Sometimes people end up throwing away ingredients they didn’t even remember they had, but by using Spatula’s product, users will be able to keep track of the ingredients they have in their pantry and even find out if they have sufficient ingredients to create a new recipe. We are able to help our users reduce food waste and save money on food by letting them know if they have enough ingredients to prepare a meal.</p>
					<p>Users could see that this project is unique in that it allows them to filter recipes through ingredients, meal types, preparation time, and dietary preference, as well as, showing them the percentage of the ingredient they have to be able to prepare a recipe. Users have access to a variety of recipes, and can update their pantry tracker whenever they buy new ingredients, use them on their own recipes, or use ingredients from a recipe in the recipe database we have shared with them with a simple button click.</p>
				</div>
			</div>
		</div>
	)
}
