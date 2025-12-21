import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    function onStorage(e) {
      if (e.key === "token") setLoggedIn(!!e.newValue);
    }
    function onAuthChange() {
      setLoggedIn(!!localStorage.getItem("token"));
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("auth-change", onAuthChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth-change", onAuthChange);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    try { window.dispatchEvent(new Event("auth-change")); } catch (e) {}
    setShowMenu(false);
    navigate("/login");
  }

  return (
    <div className="navbar">
      <Link to="/" className="logo">JobFit</Link>

      <div className="nav-links">
        <Link to="/dashboard" className="nav-link">Dashboard</Link>
      </div>

      <div className="auth-buttons">
        {!loggedIn ? (
          <>
            <Link to="/login" className="auth-btn">Login</Link>
            <Link to="/signup" className="signup auth-btn">Sign Up</Link>
          </>
        ) : (
          <div className="account">
            <button
              className="account-btn"
              aria-haspopup="true"
              aria-expanded={showMenu}
              onClick={() => setShowMenu((s) => !s)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5z" fill="#111" opacity="0.9" />
                <path d="M3 21c0-3.866 3.582-7 9-7s9 3.134 9 7v1H3v-1z" fill="#111" opacity="0.9" />
              </svg>
            </button>

            {showMenu && (
              <div className="account-menu" role="menu">
                <button className="account-menu-item" onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
