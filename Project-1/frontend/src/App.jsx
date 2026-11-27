import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import DashboardTable from "./components/DashboardTable";
import Navbar from "./components/Navbar";
import Header from "./components/Header";
import Footer from "./components/Footer";

function AppContent() {
  const [currentUser, setCurrentUser] = useState(() => {
    // Check saved user session
    const saved = localStorage.getItem("project1_user");
    return saved ? JSON.parse(saved) : null;
  });

  const navigate = useNavigate();
  const location = useLocation();

  // Called upon successful authentication
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem("project1_user", JSON.stringify(user));
    navigate("/dashboard");
  };

  // Called upon successful sign up
  const handleSignupSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem("project1_user", JSON.stringify(user));
    navigate("/dashboard");
  };

  // Called upon clicking Logout button
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("project1_user");
    navigate("/login");
  };

  const getHeaderInfo = () => {
    if (location.pathname === "/dashboard") {
      return { title: "Dashboard", subtitle: "Manage your users and data" };
    }
    if (location.pathname === "/signup") {
      return { title: "Create Account", subtitle: "Sign up to join our platform" };
    }
    return { title: "Welcome Back", subtitle: "Sign in to access your account" };
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="app-root" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar currentUser={currentUser} onLogout={handleLogout} />
      
      <Header title={headerInfo.title} subtitle={headerInfo.subtitle} />

      <main style={{ flex: 1 }}>
        {/* 4 Routes defined using react-router Routes and Route */}
        <Routes>
          {/* Route 1: Default / Home route */}
          <Route
            path="/"
            element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
          />

          {/* Route 2: Login route */}
          <Route
            path="/login"
            element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
          />

          {/* Route 3: Signup route */}
          <Route
            path="/signup"
            element={<SignupPage onSignupSuccess={handleSignupSuccess} />}
          />

          {/* Route 4: Dashboard route */}
          <Route
            path="/dashboard"
            element={
              <DashboardTable
                currentUser={
                  currentUser || {
                    name: "Amisha Srivastava",
                    email: "amisha@example.com",
                  }
                }
                onLogout={handleLogout}
              />
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
