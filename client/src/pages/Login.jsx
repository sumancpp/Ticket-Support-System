import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { getApiErrorMessage } from "../api/getApiErrorMessage";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../context/AuthContext";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", { email, password });
            const { token, user } = response.data.data;
            login(token, user);
            navigate("/");
        } catch (err) {
            setError(getApiErrorMessage(err, "Login failed. Please try again."));
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleCredential = async (credential) => {
        setError("");
        setLoading(true);

        try {
            await loginWithGoogle(credential);
            navigate("/tickets");
        } catch (err) {
            setError(getApiErrorMessage(err, "Google sign-in failed. Please try again."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-intro">
                <span className="eyebrow">A FRIENDLIER WAY TO GET HELP</span>
                <h1>Good to see<br />you again.</h1>
                <p>Sign in to pick up where you left off and see your support requests.</p>
                <div className="auth-promise">
                    <span className="promise-check">✓</span>
                    <span>Your questions and updates, all in one place.</span>
                </div>
                <div className="auth-decoration" aria-hidden="true"><span>h</span></div>
            </div>
            <div className="auth-card">
                <div className="auth-card-heading">
                    <span className="eyebrow">WELCOME BACK</span>
                    <h2>Log in to HelpNest</h2>
                    <p>Enter your details below to continue.</p>
                </div>
                {error && <p className="form-error" role="alert">{error}</p>}
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label htmlFor="login-email">Email address</label>
                        <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button className="button button-primary auth-submit" type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Log in"}
                        {!loading && <span aria-hidden="true">→</span>}
                    </button>
                </form>
                <GoogleSignInButton onCredential={handleGoogleCredential} disabled={loading} />
                <p className="auth-switch">New to HelpNest? <Link to="/register">Create an account</Link></p>
            </div>
        </section>
    );
}

export default Login;
