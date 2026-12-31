import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="topbar">
            <Link className="brand" to="/">
                <span className="brand-mark" aria-hidden="true">h</span>
                <span className="brand-copy">
                    <span className="brand-name">help<span>nest</span></span>
                    <span className="brand-caption">SUPPORT CENTER</span>
                </span>
            </Link>

            {user ? (
                <>
                    <nav className="main-nav" aria-label="Main navigation">
                        <NavLink to="/" end>Home</NavLink>
                        <NavLink to="/tickets">My tickets</NavLink>
                        <NavLink to="/tickets/new">Get help</NavLink>
                    </nav>
                    <div className="account-menu">
                        <span className="avatar" aria-hidden="true">
                            {user.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                        <span className="account-name">{user.name || "Account"}</span>
                        <button className="button button-quiet" onClick={handleLogout}>
                            Log out
                        </button>
                    </div>
                </>
            ) : (
                <div className="guest-actions">
                    <Link to="/login" className="button button-quiet">Log in</Link>
                    <Link to="/register" className="button button-small">Create account</Link>
                </div>
            )}
        </header>
    );
}

export default Navbar;
