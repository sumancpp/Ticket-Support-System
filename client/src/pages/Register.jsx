import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { getApiErrorMessage } from "../api/getApiErrorMessage";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../context/AuthContext";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", { name, email, password });
            navigate("/login");
        } catch (err) {
            setError(getApiErrorMessage(err, "Registration failed. Please try again."));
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
            <div className="auth-intro auth-intro-register">
                <span className="eyebrow">LET’S MAKE THINGS EASIER</span>
                <h1>A little help<br />starts here.</h1>
                <p>Create your free account to ask questions and keep track of the answers.</p>
                <div className="auth-promise">
                    <span className="promise-check">✓</span>
                    <span>Simple to use, even if you’re not tech-savvy.</span>
                </div>
                <div className="auth-decoration" aria-hidden="true"><span>h</span></div>
            </div>
            <div className="auth-card">
                <div className="auth-card-heading">
                    <span className="eyebrow">GET STARTED</span>
                    <h2>Create your account</h2>
                    <p>It only takes a minute.</p>
                </div>
                {error && <p className="form-error" role="alert">{error}</p>}
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label htmlFor="register-name">Your name</label>
                        <input
                            id="register-name"
                            type="text"
                            autoComplete="name"
                            placeholder="How should we call you?"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="register-email">Email address</label>
                        <input
                            id="register-email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor="register-password">Create a password</label>
                        <input
                            id="register-password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />
                        <span className="field-hint">Use at least 8 characters.</span>
                    </div>
                    <button className="button button-primary auth-submit" type="submit" disabled={loading}>
                        {loading ? "Creating account..." : "Create account"}
                        {!loading && <span aria-hidden="true">→</span>}
                    </button>
                </form>
                <GoogleSignInButton onCredential={handleGoogleCredential} disabled={loading} />
                <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
            </div>
        </section>
    );
}

export default Register;
