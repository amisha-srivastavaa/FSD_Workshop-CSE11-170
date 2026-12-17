import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/hrms";

export default function LeavesPage({ user }) {
  const isAdmin = user?.role === "Admin";

  const [requests, setRequests] = useState([]);
  const [balances, setBalances] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [form, setForm] = useState({
    employeeId: "",
    leaveType: "Casual",
    startDate: "2026-12-20",
    endDate: "2026-12-21",
    reason: "",
  });

  const showMsg = (text, error = false) => {
    setNotice({ text, error });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/leaves`);
      const data = res.data.data || { requests: [], balances: [] };
      setRequests(data.requests);
      setBalances(data.balances);
      if (!form.employeeId && data.balances.length > 0) {
        setForm((prev) => ({ ...prev, employeeId: data.balances[0].employeeId }));
      }
    } catch (err) {
      showMsg("Failed to load leave data.", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const selectedBalance = balances.find((b) => b.employeeId === form.employeeId);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/leaves`, form);
      setForm((prev) => ({ ...prev, reason: "" }));
      showMsg("Leave request submitted.");
      loadLeaves();
    } catch (err) {
      showMsg(err.response?.data?.error || "Could not submit leave request.", true);
    }
  };

  const handleDecision = async (id, status) => {
    try {
      await axios.put(`${API}/leaves/${id}/status`, { status });
      showMsg(`Leave request ${status.toLowerCase()}.`);
      loadLeaves();
    } catch (err) {
      showMsg(err.response?.data?.error || "Could not update leave request.", true);
    }
  };

  const filteredRequests = requests.filter(
    (r) => statusFilter === "All" || r.status === statusFilter
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Leave Management</h1>
          <p>Apply for Casual, Sick, or Earned leave, view balance, and track/approve requests</p>
        </div>
      </div>

      {notice && (
        <div className={`notice ${notice.error ? "error" : ""}`}>{notice.text}</div>
      )}

      {/* Selected Employee Leave Balance */}
      {selectedBalance && (
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-label">Casual Leave ({selectedBalance.employeeName})</div>
            <div className="stat-value">{selectedBalance.leaveBalance.Casual} days</div>
            <div className="stat-sub">Available balance</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Sick Leave ({selectedBalance.employeeName})</div>
            <div className="stat-value">{selectedBalance.leaveBalance.Sick} days</div>
            <div className="stat-sub">Available balance</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Earned Leave ({selectedBalance.employeeName})</div>
            <div className="stat-value">{selectedBalance.leaveBalance.Earned} days</div>
            <div className="stat-sub">Available balance</div>
          </div>
        </div>
      )}

      <div className="two-col">
        {/* Apply Form */}
        <div className="card">
          <h2 className="card-title">Apply for Leave</h2>
          {balances.length === 0 ? (
            <p className="muted">Add an employee first in the Employees tab before applying for leave.</p>
          ) : (
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label>Employee</label>
                <select
                  className="select"
                  value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                  required
                >
                  {balances.map((b) => (
                    <option key={b.employeeId} value={b.employeeId}>
                      {b.employeeName} ({b.dept})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Leave Type</label>
                <select
                  className="select"
                  value={form.leaveType}
                  onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Earned">Earned Leave</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    className="input"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    className="input"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Reason</label>
                <textarea
                  rows="3"
                  className="textarea"
                  placeholder="Enter reason for leave..."
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn">
                Submit Leave Request
              </button>
            </form>
          )}
        </div>

        {/* Leave History & Status */}
        <div className="card">
          <div className="page-header" style={{ marginBottom: "0.75rem" }}>
            <h2 className="card-title" style={{ marginBottom: 0 }}>
              Leave History &amp; Requests
            </h2>
            <select
              className="select"
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type &amp; Dates</th>
                  <th>Status</th>
                  {isAdmin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={isAdmin ? 4 : 3}>Loading leave requests...</td>
                  </tr>
                ) : filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 4 : 3}>No leave requests found.</td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => (
                    <tr key={req._id}>
                      <td>
                        <strong>{req.employeeName}</strong>
                        <span className="muted">{req.reason}</span>
                      </td>
                      <td>
                        <strong>
                          {req.leaveType} ({req.days} day{req.days > 1 ? "s" : ""})
                        </strong>
                        <span className="muted">
                          {req.startDate} to {req.endDate}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            req.status === "Approved"
                              ? "green"
                              : req.status === "Rejected"
                              ? "red"
                              : "yellow"
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          {req.status === "Pending" ? (
                            <div className="btn-row">
                              <button
                                className="btn-sm green"
                                onClick={() => handleDecision(req._id, "Approved")}
                              >
                                Approve
                              </button>
                              <button
                                className="btn-sm red"
                                onClick={() => handleDecision(req._id, "Rejected")}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="muted">Done</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
