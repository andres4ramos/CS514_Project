import { Link } from "react-router-dom";
import "./SiteFooter.css";

export default function SiteFooter() {
	return (
		<footer className="site-footer">
			<div className="footer-content">
				<nav className="footer-columns" aria-label="Footer navigation">
					<div>
						<h2>Project</h2>
						<ul>
							<li><Link to="/overview">Overview</Link></li>
							<li><Link to="/about">About</Link></li>
							<li><Link to="/blog">Blog</Link></li>
						</ul>
					</div>
					<div>
						<h2>App</h2>
						<ul>
							<li><Link to="/">Browse</Link></li>
							<li><Link to="/pantry">Pantry</Link></li>
							<li><Link to="/matches">Recipe Matches</Link></li>
							<li><Link to="/pantry/scan">Scan a Photo</Link></li>
						</ul>
					</div>
					<div>
						<h2>Course</h2>
						<ul>
							<li><Link to="/sourceCode">Source Code &amp; Documents</Link></li>
							<li><a href="https://github.com/andres4ramos/CS514_Project" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
						</ul>
					</div>
				</nav>
				<div className="footer-small-print">
					<strong>Spatula</strong>
					<p>CS 514 · San Diego State University · Fall 2026</p>
				</div>
			</div>
		</footer>
	);
}
