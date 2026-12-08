export default function AboutUsPage() {

	return (
		<div className="about-page document-page">
			<h1 className="text-3xl font-semibold">About Us</h1>
			<div className="mission fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h3 className="text-3xl font-semibold">Our Mission</h3>
				<p className="text-base font-normal">Our Spatula team initialized this website as a project to give people a site where they could easily find a recipe of a nice meal to prepare at home with the ingredients they already have available.</p>
			</div>
			<div className="project-stages fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h3 className="text-3xl font-semibold">Project Stages</h3>
				<h4 className="text-xl font-semibold">Identifying Problem</h4>
				<p className="text-base font-normal">People often have leftover or unused ingredients in everyday life. Many people tend to struggle to think of a way to prepare those leftover ingredients, leading them to unnecessary grocery purchases and food waste.</p>
				<h4 className="text-xl font-semibold">Product Value</h4>
				<p className="text-base font-normal">Users are able to input ingredients they have on their pantry, easily keep track of them, and pick the recipes that match those ingredients. The app is a convenient tool for meal planning while potentially helping reduce food waste and save time.</p>
				<h4 className="text-xl font-semibold">Future Plan</h4>
				<p className="text-base font-normal">Our future plan is to develop a way to allow users to save recipes to their account, and be able to notify them before the ingredient expires.</p>
			</div>
			<div className="presenting-team fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h3 className="text-3xl font-semibold">Meet Our Team</h3>
				<p className="text-base font-normal">Chau Pham - Front-End Developer</p>
				<p className="text-base font-normal">Aaron Delgado - Front End Developer</p>
				<p className="text-base font-normal">Andres Ramos - Fullstack Developer</p>
				<p className="text-base font-normal">William Gray - Back-End Developer</p>
				<p className="text-base font-normal">Dhruv Ramgiri - Front-End Developer</p>
				<p className="text-base font-normal">Itali Pizarro Valentin - Front-End Developer</p>
			</div>
		</div>
	)
}
