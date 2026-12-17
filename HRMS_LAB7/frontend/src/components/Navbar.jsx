import React from "react";
import { NavLink } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <NavLink to="/" className="nav-brand">
        HRMS Lab 7
      </NavLink>

      {user ? (
        <>
          <nav className="nav-links">
            <NavLink to="/reports" className="nav-link">
              Dashboard & Reports
            </NavLink>
            <NavLink to="/employees" className="nav-link">
              Employees
            </NavLink>
            <NavLink to="/leaves" className="nav-link">
              Leaves
            </NavLink>
            <NavLink to="/payroll" className="nav-link">
              Payroll
            </NavLink>
          </nav>

          <div className="nav-user">
            <span>{user.name}</span>
            <span className="role-pill">{user.role}</span>
            <button className="btn-sm" onClick={onLogout}>
              Logout
            </button>
          </div>
        </>
      ) : (
        <nav className="nav-links">
          <NavLink to="/auth" className="nav-link">
            Login / Register
          </NavLink>
        </nav>
      )}
    </header>
  );
}
