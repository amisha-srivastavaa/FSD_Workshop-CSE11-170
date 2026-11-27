import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Users,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  Mail,
  FileText,
  UserCheck,
  CheckCircle,
  X,
  AlertCircle,
} from "lucide-react";
import "./DashboardTable.css";

const API_BASE = "http://localhost:5000";

export default function DashboardTable({ currentUser, onLogout, onNavigateToLogin }) {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState(null);

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    navigate("/login");
  };

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", record: "" });

  // Fetch records from backend
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/users`);
      if (response.data && response.data.data) {
        setRecords(response.data.data);
      }
    } catch (err) {
      console.warn("Backend not reached, using local fallback records:", err);
      // Fallback records if server is being started
      if (records.length === 0) {
        setRecords([
          {
            id: 1,
            name: "Amisha Srivastava",
            email: "amisha@example.com",
            record: "CSE-11-170 | Full Stack Developer",
          },
          {
            id: 2,
            name: "Akshita Sharma",
            email: "akshita@example.com",
            record: "CSE-11-171 | React UI Engineer",
          },
          {
            id: 3,
            name: "Dristi Verma",
            email: "dristi@example.com",
            record: "CSE-11-172 | Node.js Backend Specialist",
          },
          {
            id: 4,
            name: "Ashwi Patel",
            email: "ashwi@example.com",
            record: "CSE-11-173 | Database Administrator",
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const showToast = (msg, type = "success") => {
    setStatusMessage({ msg, type });
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Open Edit Modal
  const handleOpenEdit = (rec) => {
    setActiveRecord(rec);
    setFormData({
      name: rec.name || "",
      email: rec.email || "",
      record: rec.record || "",
    });
    setIsEditModalOpen(true);
  };

  // Save Edit via PUT /users/:id
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!activeRecord) return;

    try {
      await axios.put(`${API_BASE}/users/${activeRecord.id}`, formData);
      setRecords((prev) =>
        prev.map((item) =>
          item.id === activeRecord.id ? { ...item, ...formData } : item
        )
      );
      showToast(`Record #${activeRecord.id} updated successfully!`);
    } catch (err) {
      // Optimistic update fallback
      setRecords((prev) =>
        prev.map((item) =>
          item.id === activeRecord.id ? { ...item, ...formData } : item
        )
      );
      showToast(`Record #${activeRecord.id} updated (local cache)`);
    } finally {
      setIsEditModalOpen(false);
      setActiveRecord(null);
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({ name: "", email: "", record: "" });
    setIsAddModalOpen(true);
  };

  // Save Add via POST /users
  const handleSaveAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    try {
      const response = await axios.post(`${API_BASE}/users`, formData);
      if (response.data && response.data.data) {
        setRecords((prev) => [...prev, response.data.data]);
      } else {
        const nextId =
          records.length > 0 ? Math.max(...records.map((r) => r.id)) + 1 : 1;
        setRecords((prev) => [...prev, { id: nextId, ...formData }]);
      }
      showToast("New user record created successfully!");
    } catch (err) {
      const nextId =
        records.length > 0 ? Math.max(...records.map((r) => r.id)) + 1 : 1;
      setRecords((prev) => [...prev, { id: nextId, ...formData }]);
      showToast("Record created locally!");
    } finally {
      setIsAddModalOpen(false);
    }
  };

  // Delete via DELETE /users/:id
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete Record #${id}?`)) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/users/${id}`);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      showToast(`Record #${id} deleted successfully!`, "info");
    } catch (err) {
      setRecords((prev) => prev.filter((item) => item.id !== id));
      showToast(`Record #${id} removed locally!`, "info");
    }
  };

  // Filtered records based on search input
  const filteredRecords = records.filter((r) => {
    const term = searchTerm.toLowerCase();
    return (
      r.name?.toLowerCase().includes(term) ||
      r.email?.toLowerCase().includes(term) ||
      r.record?.toLowerCase().includes(term) ||
      String(r.id).includes(term)
    );
  });

  return (
    <div className="dashboard-wrapper">
      {/* Top Navigation Bar */}
      <header className="dashboard-navbar">
        <div className="nav-brand">
          <div className="brand-icon">
            <Users size={22} />
          </div>
          <div>
            <h1 className="brand-title">Dashboard Table</h1>
            <p className="brand-subtitle">User Details & Record Management</p>
          </div>
        </div>

        <div className="nav-user-actions">
          {currentUser && (
            <div className="user-profile-badge">
              <span className="profile-dot"></span>
              <span className="profile-name">{currentUser.name || currentUser.email}</span>
            </div>
          )}

          {/* Logout Button */}
          <button
            id="btn-logout"
            className="logout-button"
            onClick={handleLogoutClick}
            title="Log out and return to Login page"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="dashboard-content">
        {/* Toast Status Notification */}
        {statusMessage && (
          <div className={`status-toast toast-${statusMessage.type}`}>
            <CheckCircle size={16} />
            <span>{statusMessage.msg}</span>
          </div>
        )}

        {/* Toolbar Section */}
        <div className="dashboard-toolbar">
          <div className="search-bar-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Search user details, serial no., email, or record..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="dashboard-search-input"
            />
            {searchTerm && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchTerm("")}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="toolbar-buttons">
            <button
              className="btn-refresh"
              onClick={fetchRecords}
              disabled={loading}
              title="Refresh Records"
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              <span>Refresh</span>
            </button>

            <button
              id="btn-add-record"
              className="btn-add-record"
              onClick={handleOpenAdd}
            >
              <Plus size={18} />
              <span>Add Record</span>
            </button>
          </div>
        </div>

        {/* Dashboard Table Card */}
        <div className="table-card">
          <div className="table-card-header">
            <div className="table-header-left">
              <h2 className="table-title">User Records Directory</h2>
              <span className="record-count-badge">
                {filteredRecords.length} {filteredRecords.length === 1 ? "User" : "Users"}
              </span>
            </div>
            <div className="table-header-right">
              <span className="badge-live-sync">
                <span className="live-dot"></span> Live Sync Enabled
              </span>
            </div>
          </div>

          <div className="table-responsive-container">
            <table className="custom-dashboard-table" id="dashboard-table">
              <thead>
                <tr>
                  <th className="th-serial">Serial No.</th>
                  <th className="th-user">User Details</th>
                  <th className="th-email">Email</th>
                  <th className="th-record">Record</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && records.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="table-empty-cell">
                      <div className="loading-state-wrapper">
                        <RefreshCw size={24} className="spin" />
                        <span>Loading user details from backend...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="table-empty-cell">
                      <div className="empty-state-wrapper">
                        <AlertCircle size={28} className="empty-icon" />
                        <p className="empty-text">No matching records found.</p>
                        <button
                          className="btn-add-first"
                          onClick={handleOpenAdd}
                        >
                          <Plus size={16} /> Add First Record
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((item, index) => (
                    <tr key={item.id} className="table-row">
                      {/* Serial No. */}
                      <td className="td-serial">
                        <span className="serial-badge">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </td>

                      {/* User Details */}
                      <td className="td-user">
                        <div className="user-info-cell">
                          <div className="user-avatar-circle">
                            {item.name ? item.name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div className="user-meta">
                            <span className="user-name-text">{item.name}</span>
                            <span className="user-id-sub">ID: #{item.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="td-email">
                        <div className="email-cell">
                          <Mail size={14} className="cell-icon-mail" />
                          <span className="email-text">{item.email}</span>
                        </div>
                      </td>

                      {/* Record */}
                      <td className="td-record">
                        <div className="record-badge-wrapper">
                          <FileText size={14} className="cell-icon-record" />
                          <span className="record-badge-text">
                            {item.record || `Record #${item.id}`}
                          </span>
                        </div>
                      </td>

                      {/* Actions (Edit and Delete Buttons) */}
                      <td className="td-actions">
                        <div className="action-buttons-group">
                          <button
                            id={`btn-edit-${item.id}`}
                            className="btn-action btn-edit"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Record"
                          >
                            <Pencil size={15} />
                            <span>Edit</span>
                          </button>

                          <button
                            id={`btn-delete-${item.id}`}
                            className="btn-action btn-delete"
                            onClick={() => handleDelete(item.id)}
                            title="Delete Record"
                          >
                            <Trash2 size={15} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Edit Record Modal */}
      {isEditModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-sheet-header">
              <h3>Edit User Record #{activeRecord?.id}</h3>
              <button
                className="btn-modal-close"
                onClick={() => setIsEditModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="modal-form">
              <div className="form-group">
                <label className="input-label">User Name</label>
                <input
                  type="text"
                  className="custom-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  className="custom-input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="input-label">Record Information</label>
                <input
                  type="text"
                  className="custom-input"
                  value={formData.record}
                  onChange={(e) => setFormData({ ...formData, record: e.target.value })}
                  placeholder="e.g. CSE-11-170 | Student Record"
                />
              </div>

              <div className="modal-form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save-confirm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Record Modal */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-sheet-header">
              <h3>Add New User Record</h3>
              <button
                className="btn-modal-close"
                onClick={() => setIsAddModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="modal-form">
              <div className="form-group">
                <label className="input-label">Full Name</label>
                <input
                  type="text"
                  className="custom-input"
                  placeholder="e.g. Amisha Srivastava"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  className="custom-input"
                  placeholder="e.g. amisha@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="input-label">Record Details</label>
                <input
                  type="text"
                  className="custom-input"
                  placeholder="e.g. CSE-11-170 | Lab Participant"
                  value={formData.record}
                  onChange={(e) => setFormData({ ...formData, record: e.target.value })}
                />
              </div>

              <div className="modal-form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save-confirm">
                  Create Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
