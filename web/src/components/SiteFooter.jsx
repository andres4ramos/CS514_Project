import { Link } from "react-router-dom";
import "./SiteFooter.css";

export default function SiteFooter() {
	return (
		<footer className="site-footer fluent-surface bg-white/70 backdrop-blur-xl shadow-sm">
			<div className="footer-content">
				<nav className="footer-columns" aria-label="Footer navigation">
					<div>
						<h2 className="text-xs font-normal">Project</h2>
						<ul>
							<li><Link to="/overview">Overview</Link></li>
							<li><Link to="/about">About</Link></li>
							<li><Link to="/blog">Blog</Link></li>
						</ul>
					</div>
					<div>
						<h2 className="text-xs font-normal">App</h2>
						<ul>
							<li><Link to="/">Browse</Link></li>
							<li><Link to="/pantry">Pantry</Link></li>
							<li><Link to="/matches">Recipe Matches</Link></li>
							<li><Link to="/pantry/scan">Scan a Photo</Link></li>
						</ul>
					</div>
					<div>
						<h2 className="text-xs font-normal">Course</h2>
						<ul>
							<li><a href="https://github.com/andres4ramos/CS514_Project" target="_blank" rel="noopener noreferrer">GitHub Repository</a></li>
						</ul>
					</div>
				</nav>
				<div className="footer-small-print">
					<strong className="text-base font-normal">Spatula</strong>
				</div>
			</div>
		</footer>
	);
}
