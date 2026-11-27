import React from "react";
import { Github, Heart } from "lucide-react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-left">
          <span className="footer-copy">
            © {new Date().getFullYear()} Project-1
          </span>
          <span className="footer-separator">·</span>
          <span className="footer-meta">FSD Workshop · CSE-11-170</span>
        </div>

        <div className="footer-center">
          <span className="footer-tagline">
            Built with <Heart size={12} className="footer-heart" /> using React + Express
          </span>
        </div>

        <div className="footer-right">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <Github size={14} />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
