import { NavLink } from 'react-router-dom';
import "./NavBar.css"

export default function NavBar() {
	return (
		<header className="navbar">
			<nav aria-label="Main navigation">
				<NavLink to="/" end>Browse</NavLink>
				<NavLink to="/pantry">Pantry</NavLink>
				<NavLink to="/matches">Recipe Matches</NavLink>
			</nav>
		</header>
	);
}
