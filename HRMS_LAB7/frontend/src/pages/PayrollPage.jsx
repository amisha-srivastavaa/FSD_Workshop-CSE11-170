import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/hrms";

export default function PayrollPage({ user }) {
  const isAdmin = user?.role === "Admin";

  const [salaries, setSalaries] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [editingSal, setEditingSal] = useState(null);
  const [salForm, setSalForm] = useState({ basic: 0, allowances: 0, deductions: 0 });

  const [month, setMonth] = useState("December 2026");
  const [empChoice, setEmpChoice] = useState("all");
  const [activeSlip, setActiveSlip] = useState(null);

  const showMsg = (text, error = false) => {
    setNotice({ text, error });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadPayroll = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/payroll`);
      const data = res.data.data || { salaries: [], history: [] };
      setSalaries(data.salaries);
      setHistory(data.history);
    } catch (err) {
      showMsg("Failed to load payroll data.", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, []);

  const openEditSalary = (item) => {
    setEditingSal(item);
    setSalForm({
      basic: item.basic,
      allowances: item.allowances,
      deductions: item.deductions,
    });
  };

  const handleSaveSalary = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `${API}/payroll/salary/${encodeURIComponent(editingSal.employeeId)}`,
        salForm
      );
      showMsg(`Salary updated for ${editingSal.employeeName}.`);
      setEditingSal(null);
      loadPayroll();
    } catch (err) {
      showMsg(err.response?.data?.error || "Failed to update salary.", true);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/payroll/generate`, {
        employeeId: empChoice,
        month,
      });
      showMsg(res.data.msg || "Salary slips generated.");
      loadPayroll();
    } catch (err) {
      showMsg(err.response?.data?.error || "Failed to generate salary slips.", true);
    }
  };

  const previewGross = Number(salForm.basic || 0) + Number(salForm.allowances || 0);
  const previewNet = previewGross - Number(salForm.deductions || 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Payroll Management</h1>
          <p>Define employee salary, calculate basic/allowances/deductions, generate slips, and view history</p>
        </div>
      </div>

      {notice && (
        <div className={`notice ${notice.error ? "error" : ""}`}>{notice.text}</div>
      )}

      {/* Generate Monthly Salary Slip (Admin only) */}
      {isAdmin && (
        <div className="card">
          <h2 className="card-title">Generate Monthly Salary Slips</h2>
          <form className="toolbar" style={{ marginBottom: 0 }} onSubmit={handleGenerate}>
            <select
              className="select"
              value={empChoice}
              onChange={(e) => setEmpChoice(e.target.value)}
            >
              <option value="all">All Active Employees</option>
              {salaries.map((s) => (
                <option key={s.employeeId} value={s.employeeId}>
                  {s.employeeName} ({s.employeeId})
                </option>
              ))}
            </select>

            <input
              type="text"
              className="input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              placeholder="e.g. December 2026"
              required
            />

            <button type="submit" className="btn">
              Generate Slip(s)
            </button>
          </form>
        </div>
      )}

      {/* Salary Breakdown Table */}
      <div className="card">
        <h2 className="card-title">Employee Salary Structure</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>Loading salaries...</td>
                </tr>
              ) : salaries.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>No employees found.</td>
                </tr>
              ) : (
                salaries.map((item) => (
                  <tr key={item.employeeId}>
                    <td>
                      <strong>{item.employeeName}</strong>
                      <span className="muted">
                        {item.dept} · {item.designation}
                      </span>
                    </td>
                    <td>₹{item.basic.toLocaleString()}</td>
                    <td>+ ₹{item.allowances.toLocaleString()}</td>
                    <td>- ₹{item.deductions.toLocaleString()}</td>
                    <td>
                      <strong>₹{item.netSalary.toLocaleString()}</strong>
                    </td>
                    {isAdmin && (
                      <td>
                        <button className="btn-sm" onClick={() => openEditSalary(item)}>
                          Define Salary
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payroll History */}
      <div className="card">
        <h2 className="card-title">Payroll History ({history.length} Slips)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Employee</th>
                <th>Gross Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Salary Slip</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="6">No salary slips generated yet.</td>
                </tr>
              ) : (
                history.map((slip) => (
                  <tr key={slip._id}>
                    <td>
                      <strong>{slip.month}</strong>
                      <span className="muted">Generated {slip.generatedOn}</span>
                    </td>
                    <td>
                      <strong>{slip.employeeName}</strong>
                      <span className="muted">{slip.dept}</span>
                    </td>
                    <td>₹{slip.grossSalary.toLocaleString()}</td>
                    <td>₹{slip.deductions.toLocaleString()}</td>
                    <td>
                      <strong>₹{slip.netSalary.toLocaleString()}</strong>
                    </td>
                    <td>
                      <button className="btn-sm" onClick={() => setActiveSlip(slip)}>
                        View Slip
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Define Salary Modal */}
      {editingSal && (
        <div className="modal-backdrop" onClick={() => setEditingSal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Define Salary — {editingSal.employeeName}</h3>
              <button className="btn-sm" onClick={() => setEditingSal(null)}>
                Close
              </button>
            </div>

            <form onSubmit={handleSaveSalary}>
              <div className="form-group">
                <label>Basic Salary (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="input"
                  value={salForm.basic}
                  onChange={(e) => setSalForm({ ...salForm, basic: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Allowances (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={salForm.allowances}
                    onChange={(e) => setSalForm({ ...salForm, allowances: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Deductions (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={salForm.deductions}
                    onChange={(e) => setSalForm({ ...salForm, deductions: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="slip-row total">
                <span>Preview (Gross: ₹{previewGross.toLocaleString()})</span>
                <span>Net: ₹{previewNet.toLocaleString()}</span>
              </div>

              <div className="btn-row" style={{ justifyContent: "flex-end", marginTop: "1rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingSal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save Salary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Monthly Salary Slip Modal */}
      {activeSlip && (
        <div className="modal-backdrop" onClick={() => setActiveSlip(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Salary Slip — {activeSlip.month}</h3>
              <button className="btn-sm" onClick={() => setActiveSlip(null)}>
                Close
              </button>
            </div>

            <p style={{ marginBottom: "0.75rem" }}>
              <strong>{activeSlip.employeeName}</strong>{" "}
              <span className="muted">
                {activeSlip.designation} · {activeSlip.dept} · Generated {activeSlip.generatedOn}
              </span>
            </p>

            <div className="slip-row">
              <span>Basic Salary</span>
              <span>₹{activeSlip.basic.toLocaleString()}</span>
            </div>
            <div className="slip-row">
              <span>Allowances</span>
              <span>+ ₹{activeSlip.allowances.toLocaleString()}</span>
            </div>
            <div className="slip-row">
              <span>Gross Salary</span>
              <span>₹{activeSlip.grossSalary.toLocaleString()}</span>
            </div>
            <div className="slip-row">
              <span>Deductions</span>
              <span>- ₹{activeSlip.deductions.toLocaleString()}</span>
            </div>
            <div className="slip-row total">
              <span>Net Payable Salary</span>
              <span>₹{activeSlip.netSalary.toLocaleString()}</span>
            </div>

            <div className="btn-row" style={{ justifyContent: "flex-end", marginTop: "1rem" }}>
              <button className="btn btn-secondary" onClick={() => window.print()}>
                Print Slip
              </button>
              <button className="btn" onClick={() => setActiveSlip(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
