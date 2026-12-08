import "./AboutUsPage.css";

export default function AboutUsPage() {

	return (
		<div className="about-page">
			<h1>About Us</h1>
			<div className ="mission">
				<h3>Our Mission</h3>
				<p>Our Spatula team initialized this website as a project to give people a site where they could easily find a recipe of a nice meal to prepare at home with the ingredients they already have available.</p>
			</div>
			<div className="project-stages">
				<h3>Project Stages</h3>
				<h4>Identifying Problem</h4>
				<p>People often have leftover or unused ingredients in everyday life. Many people tend to struggle to think of a way to prepare those leftover ingredients, leading them to unnecessary grocery purchases and food waste.</p>
				<h4>Product Value</h4>
				<p>Users are able to input ingredients they have on their pantry, easily keep track of them, and pick the recipes that match those ingredients. The app is a convenient tool for meal planning while potentially helping reduce food waste and save time.</p>
				<h4>Future Plan</h4>
				<p>Our future plan is to develop a way to allow users to save recipes to their account, and be able to notify them before the ingredient expires.</p>
			</div>
			<div className="presenting-team">
				<h3>Meet Our Team</h3>
				<p>Chau Pham - Front-End Developer</p>
				<p>Aaron Delgado - Front End Developer</p>
				<p>Andres Ramos - Fullstack Developer</p>
				<p>William Gray - Back-End Developer</p>
				<p>Dhruv Ramgiri - Front-End Developer</p>
				<p>Itali Pizarro Valentin - Front-End Developer</p>
			</div>
		</div>
	)
}
