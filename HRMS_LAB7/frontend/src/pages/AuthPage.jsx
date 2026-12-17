import React, { useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/auth";

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register" | "reset"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Employee");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await axios.post(`${API}/login`, { email, password });
        onAuthSuccess(res.data.user);
      } else if (mode === "register") {
        const res = await axios.post(`${API}/register`, {
          name,
          email,
          password,
          role,
        });
        onAuthSuccess(res.data.user);
      } else {
        const res = await axios.post(`${API}/reset-password`, {
          email,
          newPassword: password,
        });
        setNotice({ text: res.data.msg, error: false });
        setMode("login");
        setPassword("");
      }
    } catch (err) {
      setNotice({
        text: err.response?.data?.error || "Something went wrong.",
        error: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card">
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setNotice(null);
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setNotice(null);
            }}
          >
            Register
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "reset" ? "active" : ""}`}
            onClick={() => {
              setMode("reset");
              setNotice(null);
            }}
          >
            Reset Password
          </button>
        </div>

        {notice && (
          <div className={`notice ${notice.error ? "error" : ""}`}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Amisha Srivastava"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>{mode === "reset" ? "New Password" : "Password"}</label>
            <input
              type="password"
              className="input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === "register" && (
            <div className="form-group">
              <label>Role (Access Control)</label>
              <select
                className="select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Employee">Employee</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn" style={{ width: "100%" }} disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : mode === "register"
              ? "Create Account"
              : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
