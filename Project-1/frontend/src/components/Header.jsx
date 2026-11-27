import React from "react";
import "./Header.css";

export default function Header({ title, subtitle }) {
  return (
    <section className="page-header">
      <div className="header-inner">
        <h1 className="header-title">{title || "Project-1"}</h1>
        {subtitle && <p className="header-subtitle">{subtitle}</p>}
        <div className="header-rule"></div>
      </div>
    </section>
  );
}
