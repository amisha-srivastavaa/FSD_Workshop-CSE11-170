import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import EmployeesPage from "./pages/EmployeesPage";
import LeavesPage from "./pages/LeavesPage";
import PayrollPage from "./pages/PayrollPage";
import ReportsPage from "./pages/ReportsPage";

function AppRoutes() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("hrms_user");
    return saved ? JSON.parse(saved) : null;
  });

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem("hrms_user", JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("hrms_user");
  };

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route
          path="/auth"
          element={
            user ? (
              <Navigate to="/reports" replace />
            ) : (
              <AuthPage onAuthSuccess={handleAuthSuccess} />
            )
          }
        />

        <Route
          path="/reports"
          element={user ? <ReportsPage /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/employees"
          element={user ? <EmployeesPage user={user} /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/leaves"
          element={user ? <LeavesPage user={user} /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/payroll"
          element={user ? <PayrollPage user={user} /> : <Navigate to="/auth" replace />}
        />

        <Route
          path="*"
          element={<Navigate to={user ? "/reports" : "/auth"} replace />}
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
