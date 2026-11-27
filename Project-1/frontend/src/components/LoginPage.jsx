import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Mail, Lock, Eye, EyeOff, LogIn, ShieldAlert, Sparkles, KeyRound } from "lucide-react";
import ErrorModal from "./ErrorModal";
import "./LoginPage.css";

const API_BASE = "http://localhost:5000";

export default function LoginPage({ onLoginSuccess, onDirectNavigateToDashboard }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Error pop up window modal state
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setErrorMessage("Wrong credentials");
      setIsErrorModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      // POST /login request to Express backend
      const response = await axios.post(`${API_BASE}/login`, {
        email: email.trim(),
        password: password,
      });

      if (response.data && response.data.success) {
        // Successful login -> navigate to dashboard-table
        const userData = response.data.user || { name: email.split("@")[0], email };
        if (onLoginSuccess) {
          onLoginSuccess(userData);
        }
        navigate("/dashboard");
      } else {
        // Unexpected format failure -> trigger error pop up window
        setErrorMessage("Wrong credentials");
        setIsErrorModalOpen(true);
      }
    } catch (err) {
      // Catch 401 or wrong credentials response -> show error pop up window saying "wrong credentials"
      const apiError =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Wrong credentials";
      setErrorMessage(apiError);
      setIsErrorModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to fill demo credentials
  const fillCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="login-container">
      {/* Main Login Card */}
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon-badge">
            <KeyRound size={20} className="login-badge-icon" />
          </div>
          <h1 className="login-title">Account Login</h1>
          <p className="login-subtitle">
            Sign in to access the Dashboard Table & Manage Records
          </p>
        </div>

        <form onSubmit={handleLogin} className="login-form" noValidate>
          {/* Email Input */}
          <div className="form-group">
            <label htmlFor="login-email" className="input-label">
              Email Address
            </label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={16} />
              <input
                id="login-email"
                type="email"
                className="custom-input"
                placeholder="amisha@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="login-password" className="input-label">
                Password
              </label>
              <button
                type="button"
                className="toggle-password-text"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={16} />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className="custom-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            id="btn-login-submit"
            type="submit"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-spinner"></span>
            ) : (
              <>
                <span>Login to Dashboard</span>
                <LogIn size={16} />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Section for Easy Testing */}
        <div className="demo-credentials-section">
          <div className="demo-header">
            <Sparkles size={12} className="sparkle-icon" />
            <span>Quick Test Credentials</span>
          </div>

          <div className="demo-chips-grid">
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillCredentials("amisha@example.com", "password123")}
              title="Click to auto-fill valid credentials"
            >
              <span className="chip-dot"></span>
              <span className="chip-name">Amisha (Valid)</span>
              <span className="chip-code">password123</span>
            </button>

            <button
              type="button"
              className="demo-chip"
              onClick={() => fillCredentials("admin@example.com", "admin123")}
              title="Click to auto-fill admin credentials"
            >
              <span className="chip-dot"></span>
              <span className="chip-name">Admin (Valid)</span>
              <span className="chip-code">admin123</span>
            </button>

            <button
              type="button"
              className="demo-chip"
              onClick={() => fillCredentials("wrong@user.com", "wrongpass")}
              title="Click to auto-fill wrong credentials and test pop-up modal"
            >
              <span className="chip-dot"></span>
              <span className="chip-name">Wrong User (Test Pop-up)</span>
              <span className="chip-code">wrongpass</span>
            </button>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="login-footer-nav" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <p className="footer-switch-text" style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Don't have an account?{" "}
            <Link to="/signup" className="footer-switch-link" style={{ color: "var(--text-primary)", fontWeight: 600, textDecoration: "underline", marginLeft: "0.35rem" }}>
              Sign Up
            </Link>
          </p>
          <p style={{ marginTop: "0.25rem" }}>
            <Link to="/dashboard" className="direct-dashboard-link">
              Preview Dashboard Table →
            </Link>
          </p>
        </div>
      </div>

      {/* Error Pop-up Window Modal */}
      <ErrorModal
        isOpen={isErrorModalOpen}
        message={errorMessage}
        onClose={() => setIsErrorModalOpen(false)}
      />
    </div>
  );
}
