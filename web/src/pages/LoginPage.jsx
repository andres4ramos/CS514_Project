import NavBar from "../components/NavBar";
import "./LoginPage.css";

export default function LoginPage() {
	return (
		<div className="login-page">
			<NavBar/>
			<div className="login-header">
				<h1>Spatula</h1>
				<h2>Sign in or Create an Account</h2>
				<form> 
					<label htmlFor="username">Username:</label><br/>
					<input type="text" id="username" name="username"/><br/>
					<label htmlFor="password">Password:</label><br/>
					<input type="text" id="password" name="password"/><br/>
					<input className="fluent-button" type="submit" value="login"/>
					<input className="fluent-button" type="submit" value="sign up"/>
				</form>
			</div>
		</div>
	)
}
