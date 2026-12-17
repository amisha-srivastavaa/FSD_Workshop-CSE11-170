import React from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/reports" className="nav-brand">
        HRMS Lab 7
      </NavLink>

      <nav className="nav-links">
        <NavLink to="/reports" className="nav-link">
          Dashboard &amp; Reports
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
    </header>
  );
}
