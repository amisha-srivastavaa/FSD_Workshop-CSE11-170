import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/hrms";
const DEPTS = ["Engineering", "Design", "HR", "QA", "Operations", "Sales"];

export default function EmployeesPage({ user }) {
  const isAdmin = user?.role === "Admin";

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [notice, setNotice] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [profileEmp, setProfileEmp] = useState(null);

  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    dept: "Engineering",
    designation: "",
    salary: 40000,
    status: "Active",
  });

  const showMsg = (text, error = false) => {
    setNotice({ text, error });
    setTimeout(() => setNotice(null), 3000);
  };

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/employees`);
      setEmployees(res.data.data || []);
    } catch (err) {
      showMsg("Failed to load employees from server.", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      employeeId: "",
      name: "",
      email: "",
      phone: "",
      dept: "Engineering",
      designation: "",
      salary: 40000,
      status: "Active",
    });
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.employeeId);
    setForm({
      employeeId: emp.employeeId,
      name: emp.name,
      email: emp.email || "",
      phone: emp.phone || "",
      dept: emp.dept,
      designation: emp.designation || "Staff",
      salary: emp.salary || 0,
      status: emp.status || "Active",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API}/employees/${encodeURIComponent(editingId)}`, form);
        showMsg("Employee updated.");
      } else {
        await axios.post(`${API}/employees`, form);
        showMsg("Employee added.");
      }
      setShowModal(false);
      loadEmployees();
    } catch (err) {
      showMsg(err.response?.data?.error || "Could not save employee.", true);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee ${emp.name}?`)) return;
    try {
      await axios.delete(`${API}/employees/${encodeURIComponent(emp.employeeId)}`);
      showMsg("Employee deleted.");
      loadEmployees();
    } catch (err) {
      showMsg("Could not delete employee.", true);
    }
  };

  const toggleStatus = async (emp) => {
    const nextStatus = emp.status === "Active" ? "Inactive" : "Active";
    try {
      await axios.put(`${API}/employees/${encodeURIComponent(emp.employeeId)}`, {
        status: nextStatus,
      });
      showMsg(`${emp.name} is now ${nextStatus}.`);
      loadEmployees();
    } catch (err) {
      showMsg("Failed to change status.", true);
    }
  };

  const toggleAttendance = async (emp) => {
    const nextAtt = emp.attendanceToday === "Present" ? "Absent" : "Present";
    try {
      await axios.put(`${API}/employees/${encodeURIComponent(emp.employeeId)}`, {
        attendanceToday: nextAtt,
      });
      showMsg(`${emp.name} marked ${nextAtt} today.`);
      loadEmployees();
    } catch (err) {
      showMsg("Failed to update attendance.", true);
    }
  };

  // Live filter employees by search, department, and status
  const filteredEmployees = employees.filter((emp) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      emp.name.toLowerCase().includes(term) ||
      emp.employeeId.toLowerCase().includes(term) ||
      emp.dept.toLowerCase().includes(term) ||
      (emp.designation || "").toLowerCase().includes(term) ||
      (emp.email || "").toLowerCase().includes(term);

    const matchesDept = deptFilter === "All" || emp.dept === deptFilter;
    const matchesStatus = statusFilter === "All" || emp.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  // Unique departments from existing data + preset list
  const deptOptions = Array.from(new Set([...DEPTS, ...employees.map((e) => e.dept)]));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Employee Management</h1>
          <p>Search, filter, view profiles, assign department &amp; designation, and manage status</p>
        </div>

        {isAdmin && (
          <button className="btn" onClick={openAdd}>
            + Add Employee
          </button>
        )}
      </div>

      {notice && (
        <div className={`notice ${notice.error ? "error" : ""}`}>{notice.text}</div>
      )}

      {/* Search & Filter */}
      <div className="toolbar">
        <input
          type="text"
          className="input"
          placeholder="Search name, ID, dept, or designation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn btn-secondary" onClick={loadEmployees}>
          Refresh
        </button>

        <select
          className="select"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="All">All Departments</option>
          {deptOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Employees Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID &amp; Name</th>
                <th>Department &amp; Designation</th>
                <th>Status</th>
                <th>Today</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading employees...</td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="5">No employees found.</td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.employeeId}>
                    <td>
                      <strong>{emp.name}</strong>
                      <span className="muted">
                        ID: {emp.employeeId} {emp.email ? `· ${emp.email}` : ""}
                      </span>
                    </td>
                    <td>
                      <strong>{emp.dept}</strong>
                      <span className="muted">{emp.designation}</span>
                    </td>
                    <td>
                      <button
                        className={`badge ${emp.status === "Active" ? "green" : "red"}`}
                        onClick={() => isAdmin && toggleStatus(emp)}
                        title={isAdmin ? "Click to toggle Active/Inactive" : ""}
                      >
                        {emp.status}
                      </button>
                    </td>
                    <td>
                      <button
                        className={`badge ${emp.attendanceToday === "Present" ? "green" : "red"}`}
                        onClick={() => isAdmin && toggleAttendance(emp)}
                        title={isAdmin ? "Click to toggle Present/Absent" : ""}
                      >
                        {emp.attendanceToday}
                      </button>
                    </td>
                    <td>
                      <div className="btn-row">
                        <button className="btn-sm" onClick={() => setProfileEmp(emp)}>
                          Profile
                        </button>
                        {isAdmin && (
                          <>
                            <button className="btn-sm" onClick={() => openEdit(emp)}>
                              Edit
                            </button>
                            <button className="btn-sm red" onClick={() => handleDelete(emp)}>
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{editingId ? "Edit Employee" : "Add Employee"}</h3>
              <button className="btn-sm" onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    className="input"
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    disabled={Boolean(editingId)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    className="input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <select
                    className="select"
                    value={form.dept}
                    onChange={(e) => setForm({ ...form, dept: e.target.value })}
                  >
                    {DEPTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Designation</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Software Engineer"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Basic Salary (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    className="select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="btn-row" style={{ justifyContent: "flex-end", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn">
                  {editingId ? "Save Changes" : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Profile Modal */}
      {profileEmp && (
        <div className="modal-backdrop" onClick={() => setProfileEmp(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Employee Profile</h3>
              <button className="btn-sm" onClick={() => setProfileEmp(null)}>
                Close
              </button>
            </div>

            <div className="slip-row">
              <span>Employee ID</span>
              <strong>{profileEmp.employeeId}</strong>
            </div>
            <div className="slip-row">
              <span>Name</span>
              <strong>{profileEmp.name}</strong>
            </div>
            <div className="slip-row">
              <span>Department &amp; Designation</span>
              <strong>
                {profileEmp.dept} · {profileEmp.designation}
              </strong>
            </div>
            <div className="slip-row">
              <span>Email / Phone</span>
              <span>
                {profileEmp.email || "—"} / {profileEmp.phone || "—"}
              </span>
            </div>
            <div className="slip-row">
              <span>Status</span>
              <strong>{profileEmp.status}</strong>
            </div>
            <div className="slip-row">
              <span>Joined On</span>
              <span>
                {profileEmp.dateOfJoining
                  ? new Date(profileEmp.dateOfJoining).toLocaleDateString()
                  : "—"}
              </span>
            </div>
            <div className="slip-row">
              <span>Leave Balance (C / S / E)</span>
              <strong>
                {profileEmp.leaveBalance?.Casual ?? 10} /{" "}
                {profileEmp.leaveBalance?.Sick ?? 8} /{" "}
                {profileEmp.leaveBalance?.Earned ?? 12}
              </strong>
            </div>
            <div className="slip-row total">
              <span>Net Monthly Salary</span>
              <span>₹{profileEmp.netSalary.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
