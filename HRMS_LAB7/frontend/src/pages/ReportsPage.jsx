import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/hrms";

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/reports`);
      setReport(res.data.data);
    } catch (err) {
      setError("Failed to load dashboard reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  if (loading && !report) {
    return (
      <div className="page">
        <div className="card">Loading dashboard reports...</div>
      </div>
    );
  }

  const maxDept = report?.departmentCounts?.length
    ? Math.max(...report.departmentCounts.map((d) => d.count))
    : 1;
  const totalEmp = report?.totalEmployees || 1;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard &amp; Reports</h1>
          <p>Employee statistics, attendance charts, pending leaves, and monthly payroll summary</p>
        </div>
        <button className="btn btn-secondary" onClick={loadReport}>
          Refresh
        </button>
      </div>

      {error && <div className="notice error">{error}</div>}

      {report && (
        <>
          {/* Summary Stats */}
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{report.totalEmployees}</div>
              <div className="stat-sub">
                {report.activeEmployees} Active · {report.inactiveEmployees} Inactive
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Departments</div>
              <div className="stat-value">{report.departmentCounts.length}</div>
              <div className="stat-sub">Department-wise groups</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Present / Absent Today</div>
              <div className="stat-value">
                {report.attendance.present} / {report.attendance.absent}
              </div>
              <div className="stat-sub">Live daily attendance</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Pending Leave Requests</div>
              <div className="stat-value">{report.leaves.pending}</div>
              <div className="stat-sub">
                {report.leaves.approved} Approved · {report.leaves.rejected} Rejected
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Monthly Payroll Summary</div>
              <div className="stat-value">
                ₹{report.payrollSummary.totalNetPayroll.toLocaleString()}
              </div>
              <div className="stat-sub">
                {report.payrollSummary.month} ({report.payrollSummary.slipsCount} slips)
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="charts-grid">
            <div className="card">
              <h2 className="card-title">Department-wise Employee Count</h2>
              {report.departmentCounts.length === 0 ? (
                <p className="muted">No employees added yet.</p>
              ) : (
                <div className="bar-list">
                  {report.departmentCounts.map((d) => (
                    <div key={d.department}>
                      <div className="bar-label">
                        <span>{d.department}</span>
                        <strong>{d.count}</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${Math.round((d.count / maxDept) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 className="card-title">Weekly Attendance Statistics</h2>
              <div className="weekly-chart">
                {report.attendance.weekly.map((day) => {
                  const pHeight = Math.round((day.present / totalEmp) * 110);
                  const aHeight = Math.round((day.absent / totalEmp) * 110);
                  return (
                    <div key={day.day} className="weekly-col">
                      <div className="weekly-bars">
                        <div
                          className="bar-present"
                          style={{ height: `${Math.max(4, pHeight)}px` }}
                          title={`Present: ${day.present}`}
                        />
                        <div
                          className="bar-absent"
                          style={{ height: `${Math.max(4, aHeight)}px` }}
                          title={`Absent: ${day.absent}`}
                        />
                      </div>
                      <span className="muted">{day.day}</span>
                    </div>
                  );
                })}
              </div>
              <p className="muted" style={{ marginTop: "0.65rem" }}>
                Green = Present ({report.attendance.present} today) · Red = Absent ({report.attendance.absent} today)
              </p>
            </div>
          </div>

          {/* Monthly Payroll Breakdown + Present/Absent List */}
          <div className="charts-grid">
            <div className="card">
              <h2 className="card-title">
                Monthly Payroll Summary ({report.payrollSummary.month})
              </h2>
              <div className="slip-row">
                <span>Total Basic Salary</span>
                <span>₹{report.payrollSummary.totalBasic.toLocaleString()}</span>
              </div>
              <div className="slip-row">
                <span>Total Allowances</span>
                <span>+ ₹{report.payrollSummary.totalAllowances.toLocaleString()}</span>
              </div>
              <div className="slip-row">
                <span>Total Deductions</span>
                <span>- ₹{report.payrollSummary.totalDeductions.toLocaleString()}</span>
              </div>
              <div className="slip-row total">
                <span>Total Net Payroll</span>
                <span>₹{report.payrollSummary.totalNetPayroll.toLocaleString()}</span>
              </div>
            </div>

            <div className="card">
              <h2 className="card-title">Present &amp; Absent Employees</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.employeesSnapshot.length === 0 ? (
                      <tr>
                        <td colSpan="3">No employees yet.</td>
                      </tr>
                    ) : (
                      report.employeesSnapshot.map((emp) => (
                        <tr key={emp.employeeId}>
                          <td>{emp.name}</td>
                          <td>{emp.dept}</td>
                          <td>
                            <span
                              className={`badge ${
                                emp.attendanceToday === "Present" ? "green" : "red"
                              }`}
                            >
                              {emp.attendanceToday}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
