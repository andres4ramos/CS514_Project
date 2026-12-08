import "./LoginPage.css";

export default function LoginPage() {
	return (
		<div className="login-page document-page">
			<div className="login-header fluent-surface bg-white/70 backdrop-blur-xl shadow-sm rounded-lg p-6">
				<h1 className="text-5xl font-light">Spatula</h1>
				<h2 className="text-xl font-semibold">Sign in or Create an Account</h2>
				<form> 
					<label className="text-xs font-normal" htmlFor="username">Username:</label><br/>
					<input type="text" id="username" name="username"/><br/>
					<label className="text-xs font-normal" htmlFor="password">Password:</label><br/>
					<input type="text" id="password" name="password"/><br/>
					<input className="fluent-button" type="submit" value="login"/>
					<input className="fluent-button" type="submit" value="sign up"/>
				</form>
			</div>
		</div>
	)
}
