import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, ArrowLeft } from "lucide-react";
import ErrorModal from "./ErrorModal";
import "./SignupPage.css";

const API_BASE = "http://localhost:5000";

export default function SignupPage({ onSignupSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [record, setRecord] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Error pop up window modal state
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      setErrorMessage("Please fill in all required fields.");
      setIsErrorModalOpen(true);
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/signup`, {
        name: name.trim(),
        email: email.trim(),
        password: password,
        record: record.trim() || undefined,
      });

      if (response.data && response.data.success) {
        if (onSignupSuccess) {
          onSignupSuccess(response.data.user);
        }
        // Navigate directly to dashboard on successful signup
        navigate("/dashboard");
      } else {
        setErrorMessage(response.data.message || "Failed to create account.");
        setIsErrorModalOpen(true);
      }
    } catch (err) {
      const apiError =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed. Please try again.";
      setErrorMessage(apiError);
      setIsErrorModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-header">
          <div className="signup-icon-badge">
            <UserPlus size={20} className="signup-badge-icon" />
          </div>
          <h1 className="signup-title">Create Account</h1>
          <p className="signup-subtitle">
            Sign up to access the User Dashboard Directory
          </p>
        </div>

        <form onSubmit={handleSignup} className="signup-form" noValidate>
          {/* Full Name Input */}
          <div className="form-group">
            <label htmlFor="signup-name" className="input-label">
              Full Name
            </label>
            <div className="input-wrapper">
              <User className="input-icon" size={16} />
              <input
                id="signup-name"
                type="text"
                className="custom-input"
                placeholder="Amisha Srivastava"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
          </div>

          {/* Email Address Input */}
          <div className="form-group">
            <label htmlFor="signup-email" className="input-label">
              Email Address
            </label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={16} />
              <input
                id="signup-email"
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
              <label htmlFor="signup-password" className="input-label">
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
                id="signup-password"
                type={showPassword ? "text" : "password"}
                className="custom-input"
                placeholder="Choose a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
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

          {/* Record / Role (Optional) */}
          <div className="form-group">
            <label htmlFor="signup-record" className="input-label">
              Record / Role (Optional)
            </label>
            <div className="input-wrapper">
              <input
                id="signup-record"
                type="text"
                className="custom-input"
                style={{ paddingLeft: "1rem" }}
                placeholder="e.g. CSE-11-170 | Student Record"
                value={record}
                onChange={(e) => setRecord(e.target.value)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="btn-signup-submit"
            type="submit"
            className="signup-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-spinner"></span>
            ) : (
              <>
                <span>Sign Up & Open Dashboard</span>
                <UserPlus size={16} />
              </>
            )}
          </button>
        </form>

        <div className="signup-footer-nav">
          <p className="footer-switch-text">
            Already have an account?{" "}
            <Link to="/login" className="footer-switch-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <ErrorModal
        isOpen={isErrorModalOpen}
        message={errorMessage}
        onClose={() => setIsErrorModalOpen(false)}
      />
    </div>
  );
}
