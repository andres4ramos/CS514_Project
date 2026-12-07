import { NavLink } from 'react-router-dom';
import "./NavBar.css"

export default function NavBar() {
	return (
		<header className="navbar">
			<nav aria-label="Main navigation">
				<NavLink to="/" end>Home</NavLink>
				<NavLink to="/pantry">Pantry</NavLink>
				<NavLink to="/matches">Matches</NavLink>
				<NavLink to="/about">About</NavLink>
				<NavLink to="/overview">Overview</NavLink>
				<NavLink to="/blog">Blog</NavLink>
				<NavLink to="/login">Log in</NavLink>
				<NavLink to="/sourceCode">Source Code & Document</NavLink>
				<NavLink to="/userPage">User Page</NavLink>
			</nav>
		</header>
	);
}
