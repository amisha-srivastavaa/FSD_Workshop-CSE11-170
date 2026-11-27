import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogIn, UserPlus, LogOut, Terminal } from "lucide-react";
import "./Navbar.css";

export default function Navbar({ currentUser, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === "/login" && (location.pathname === "/" || location.pathname === "/login")) return true;
    return location.pathname === path;
  };

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="brand-mark">
            <Terminal size={16} />
          </div>
          <span className="brand-text">Project-1</span>
        </Link>

        {/* Navigation Links */}
        <nav className="navbar-links" aria-label="Main navigation">
          <Link
            to="/login"
            className={`nav-link ${isActive("/login") ? "active" : ""}`}
          >
            <LogIn size={14} />
            <span>Login</span>
          </Link>

          <Link
            to="/signup"
            className={`nav-link ${isActive("/signup") ? "active" : ""}`}
          >
            <UserPlus size={14} />
            <span>Signup</span>
          </Link>

          <Link
            to="/dashboard"
            className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
          >
            <LayoutDashboard size={14} />
            <span>Dashboard</span>
          </Link>
        </nav>

        {/* Right Side - User Info + Logout */}
        <div className="navbar-right">
          {currentUser && (
            <div className="nav-user-chip">
              <span className="nav-user-dot"></span>
              <span className="nav-user-name">{currentUser.name || currentUser.email}</span>
            </div>
          )}

          {currentUser && (
            <button className="nav-logout-btn" onClick={handleLogoutClick}>
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
