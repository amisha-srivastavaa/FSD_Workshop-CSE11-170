import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import "./ErrorModal.css";

export default function ErrorModal({ isOpen, message, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="error-modal-card"
        onClick={(e) => e.stopPropagation()}
        id="error-popup-window"
      >
        <button
          className="modal-close-icon-btn"
          onClick={onClose}
          aria-label="Close error window"
          id="btn-close-error-modal"
        >
          <X size={18} />
        </button>

        <div className="error-icon-wrapper">
          <AlertTriangle className="error-icon" size={32} />
        </div>

        <div className="error-modal-header">
          <h2 className="error-modal-title">Authentication Failed</h2>
          <div className="error-badge-pill">
            <span className="error-pulse-dot"></span>
            <span>Error Status: 401</span>
          </div>
        </div>

        <div className="error-modal-content">
          <p className="error-primary-message" id="error-message-text">
            {message || "Wrong credentials"}
          </p>
          <p className="error-detail-message">
            The email address or password entered does not match our authorized records. Please verify your credentials and try again.
          </p>
        </div>

        <div className="error-modal-actions">
          <button
            className="error-confirm-btn"
            onClick={onClose}
            id="btn-error-try-again"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
