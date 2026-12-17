import express from "express";
import Employee from "../models/employee.js";
import EmployeeExtra from "../models/employeeExtra.js";
import Leave from "../models/leave.js";
import Payroll from "../models/payroll.js";

const router = express.Router();

// Helper: merge Employee + EmployeeExtra into one clean object
async function getMergedEmployees() {
  const [employees, extras] = await Promise.all([
    Employee.find().sort({ _id: -1 }),
    EmployeeExtra.find(),
  ]);

  const extraMap = new Map(extras.map((ex) => [ex.employeeId, ex]));

  return employees.map((emp) => {
    const extra = extraMap.get(emp.employeeId);
    const basic = Number(emp.salary || 0);
    const allowances = Number(extra?.allowances ?? 5000);
    const deductions = Number(extra?.deductions ?? 2000);

    return {
      _id: emp._id,
      employeeId: emp.employeeId,
      name: emp.name,
      dept: emp.dept,
      dateOfJoining: emp.dateOfJoining,
      salary: basic,
      email: extra?.email || "",
      phone: extra?.phone || "",
      designation: extra?.designation || "Staff",
      status: extra?.status || "Active",
      attendanceToday: extra?.attendanceToday || "Present",
      leaveBalance: extra?.leaveBalance || { Casual: 10, Sick: 8, Earned: 12 },
      allowances,
      deductions,
      grossSalary: basic + allowances,
      netSalary: basic + allowances - deductions,
    };
  });
}

// ==========================================
// MODULE 2 — EMPLOYEE MANAGEMENT
// ==========================================

// GET /api/hrms/employees (supports ?search=, ?dept=, ?status=)
router.get("/employees", async (req, res) => {
  try {
    const { search = "", dept = "All", status = "All" } = req.query;
    const all = await getMergedEmployees();
    const term = search.trim().toLowerCase();

    const filtered = all.filter((emp) => {
      const matchesSearch =
        !term ||
        emp.name.toLowerCase().includes(term) ||
        emp.employeeId.toLowerCase().includes(term) ||
        emp.dept.toLowerCase().includes(term) ||
        emp.designation.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term);

      const matchesDept = dept === "All" || emp.dept === dept;
      const matchesStatus = status === "All" || emp.status === status;

      return matchesSearch && matchesDept && matchesStatus;
    });

    res.status(200).json({ data: filtered });
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

// GET /api/hrms/employees/:employeeId (view single profile)
router.get("/employees/:employeeId", async (req, res) => {
  try {
    const all = await getMergedEmployees();
    const found = all.find((e) => e.employeeId === req.params.employeeId);
    if (!found) {
      return res.status(404).json({ error: "Employee not found" });
    }
    res.status(200).json({ data: found });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch employee profile" });
  }
});

// POST /api/hrms/employees (add new employee)
router.post("/employees", async (req, res) => {
  try {
    const {
      employeeId,
      name,
      dept,
      designation,
      email,
      phone,
      salary,
      dateOfJoining,
      status,
    } = req.body;

    if (!employeeId || !name || !dept) {
      return res.status(400).json({
        error: "Employee ID, Name, and Department are required.",
      });
    }

    const cleanId = String(employeeId).trim();
    const existing = await Employee.findOne({ employeeId: cleanId });
    if (existing) {
      return res.status(409).json({ error: "An employee with this ID already exists." });
    }

    const basicSalary = Number(salary || 35000);

    await Employee.create({
      employeeId: cleanId,
      name: name.trim(),
      dept: dept.trim(),
      dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : new Date(),
      salary: basicSalary,
    });

    await EmployeeExtra.create({
      employeeId: cleanId,
      email: email ? email.trim() : "",
      phone: phone ? phone.trim() : "",
      designation: designation ? designation.trim() : "Staff",
      status: status === "Inactive" ? "Inactive" : "Active",
      attendanceToday: status === "Inactive" ? "Absent" : "Present",
    });

    const all = await getMergedEmployees();
    const created = all.find((e) => e.employeeId === cleanId);

    res.status(201).json({ msg: "Employee added successfully", data: created });
  } catch (error) {
    console.error("Error adding employee:", error);
    res.status(500).json({ error: "Failed to add employee" });
  }
});

// PUT /api/hrms/employees/:employeeId (update details, dept, designation, status, attendance)
router.put("/employees/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;
    const emp = await Employee.findOne({ employeeId });

    if (!emp) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const {
      name,
      dept,
      salary,
      dateOfJoining,
      email,
      phone,
      designation,
      status,
      attendanceToday,
    } = req.body;

    if (name !== undefined) emp.name = name.trim();
    if (dept !== undefined) emp.dept = dept.trim();
    if (salary !== undefined) emp.salary = Number(salary);
    if (dateOfJoining !== undefined) emp.dateOfJoining = new Date(dateOfJoining);
    await emp.save();

    const extraUpdate = {};
    if (email !== undefined) extraUpdate.email = email.trim();
    if (phone !== undefined) extraUpdate.phone = phone.trim();
    if (designation !== undefined) extraUpdate.designation = designation.trim();
    if (status !== undefined) extraUpdate.status = status;
    if (attendanceToday !== undefined) extraUpdate.attendanceToday = attendanceToday;

    await EmployeeExtra.findOneAndUpdate(
      { employeeId },
      { $set: extraUpdate },
      { upsert: true, new: true }
    );

    const all = await getMergedEmployees();
    const updated = all.find((e) => e.employeeId === employeeId);
    res.status(200).json({ msg: "Employee updated successfully", data: updated });
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(500).json({ error: "Failed to update employee" });
  }
});

// DELETE /api/hrms/employees/:employeeId
router.delete("/employees/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;
    const deleted = await Employee.findOneAndDelete({ employeeId });
    if (!deleted) {
      return res.status(404).json({ error: "Employee not found" });
    }
    await EmployeeExtra.findOneAndDelete({ employeeId });
    res.status(200).json({ msg: "Employee deleted successfully" });
  } catch (error) {
    console.error("Error deleting employee:", error);
    res.status(500).json({ error: "Failed to delete employee" });
  }
});

// ==========================================
// MODULE 5 — LEAVE MANAGEMENT
// ==========================================

// GET /api/hrms/leaves
router.get("/leaves", async (req, res) => {
  try {
    const [requests, employees] = await Promise.all([
      Leave.find().sort({ createdAt: -1 }),
      getMergedEmployees(),
    ]);

    const balances = employees.map((emp) => ({
      employeeId: emp.employeeId,
      employeeName: emp.name,
      dept: emp.dept,
      leaveBalance: emp.leaveBalance,
    }));

    res.status(200).json({ data: { requests, balances } });
  } catch (error) {
    console.error("Error fetching leaves:", error);
    res.status(500).json({ error: "Failed to fetch leave data" });
  }
});

// POST /api/hrms/leaves (apply for leave)
router.post("/leaves", async (req, res) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;

    if (!employeeId || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ error: "All leave fields are required." });
    }

    if (!["Casual", "Sick", "Earned"].includes(leaveType)) {
      return res.status(400).json({ error: "Invalid leave type." });
    }

    const emp = await Employee.findOne({ employeeId });
    if (!emp) {
      return res.status(404).json({ error: "Employee not found." });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (Number.isNaN(days) || days < 1) {
      return res.status(400).json({ error: "End date must be on or after start date." });
    }

    const extra = await EmployeeExtra.findOne({ employeeId });
    const balance = extra?.leaveBalance?.[leaveType] ?? (leaveType === "Casual" ? 10 : leaveType === "Sick" ? 8 : 12);

    if (days > balance) {
      return res.status(400).json({
        error: `Insufficient ${leaveType} leave balance (${balance} days remaining).`,
      });
    }

    const leave = await Leave.create({
      employeeId,
      employeeName: emp.name,
      leaveType,
      startDate,
      endDate,
      days,
      reason: reason.trim(),
      status: "Pending",
    });

    res.status(201).json({ msg: "Leave request submitted", data: leave });
  } catch (error) {
    console.error("Error applying for leave:", error);
    res.status(500).json({ error: "Failed to submit leave request" });
  }
});

// PUT /api/hrms/leaves/:id/status (approve or reject leave request)
router.put("/leaves/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be Approved or Rejected." });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ error: "Leave request not found." });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({ error: "Leave request already processed." });
    }

    leave.status = status;
    await leave.save();

    if (status === "Approved") {
      let extra = await EmployeeExtra.findOne({ employeeId: leave.employeeId });
      if (!extra) {
        extra = await EmployeeExtra.create({ employeeId: leave.employeeId });
      }
      const currentBal = extra.leaveBalance[leave.leaveType] ?? 0;
      extra.leaveBalance[leave.leaveType] = Math.max(0, currentBal - leave.days);
      extra.markModified("leaveBalance");
      await extra.save();
    }

    res.status(200).json({ msg: `Leave ${status.toLowerCase()}`, data: leave });
  } catch (error) {
    console.error("Error updating leave status:", error);
    res.status(500).json({ error: "Failed to update leave status" });
  }
});

// ==========================================
// MODULE 6 — PAYROLL MANAGEMENT
// ==========================================

// GET /api/hrms/payroll
router.get("/payroll", async (req, res) => {
  try {
    const [employees, history] = await Promise.all([
      getMergedEmployees(),
      Payroll.find().sort({ createdAt: -1 }),
    ]);

    const salaries = employees.map((emp) => ({
      employeeId: emp.employeeId,
      employeeName: emp.name,
      dept: emp.dept,
      designation: emp.designation,
      status: emp.status,
      basic: emp.salary,
      allowances: emp.allowances,
      deductions: emp.deductions,
      grossSalary: emp.grossSalary,
      netSalary: emp.netSalary,
    }));

    res.status(200).json({ data: { salaries, history } });
  } catch (error) {
    console.error("Error fetching payroll:", error);
    res.status(500).json({ error: "Failed to fetch payroll data" });
  }
});

// PUT /api/hrms/payroll/salary/:employeeId (define/update employee salary)
router.put("/payroll/salary/:employeeId", async (req, res) => {
  try {
    const { employeeId } = req.params;
    const basic = Number(req.body.basic);
    const allowances = Number(req.body.allowances);
    const deductions = Number(req.body.deductions);

    if ([basic, allowances, deductions].some((n) => Number.isNaN(n) || n < 0)) {
      return res.status(400).json({ error: "Salary values must be valid non-negative numbers." });
    }

    const emp = await Employee.findOne({ employeeId });
    if (!emp) {
      return res.status(404).json({ error: "Employee not found." });
    }

    emp.salary = basic;
    await emp.save();

    await EmployeeExtra.findOneAndUpdate(
      { employeeId },
      { $set: { allowances, deductions } },
      { upsert: true, new: true }
    );

    res.status(200).json({ msg: `Salary updated for ${emp.name}` });
  } catch (error) {
    console.error("Error updating salary:", error);
    res.status(500).json({ error: "Failed to update salary" });
  }
});

// POST /api/hrms/payroll/generate (generate monthly salary slips)
router.post("/payroll/generate", async (req, res) => {
  try {
    const { employeeId, month } = req.body;
    const targetMonth = (month || "").trim() || "December 2026";
    const allEmployees = await getMergedEmployees();

    const targets =
      employeeId === "all"
        ? allEmployees.filter((e) => e.status === "Active")
        : allEmployees.filter((e) => e.employeeId === employeeId);

    if (targets.length === 0) {
      return res.status(404).json({ error: "No matching active employee found." });
    }

    const today = new Date().toISOString().split("T")[0];
    const slipsToInsert = targets.map((emp) => ({
      employeeId: emp.employeeId,
      employeeName: emp.name,
      dept: emp.dept,
      designation: emp.designation,
      month: targetMonth,
      basic: emp.salary,
      allowances: emp.allowances,
      deductions: emp.deductions,
      grossSalary: emp.grossSalary,
      netSalary: emp.netSalary,
      generatedOn: today,
    }));

    const created = await Payroll.insertMany(slipsToInsert);
    res.status(201).json({
      msg: `Generated ${created.length} salary slip(s) for ${targetMonth}`,
      data: created,
    });
  } catch (error) {
    console.error("Error generating salary slips:", error);
    res.status(500).json({ error: "Failed to generate salary slips" });
  }
});

// ==========================================
// MODULE 7 — DASHBOARD AND REPORTS
// ==========================================

// GET /api/hrms/reports
router.get("/reports", async (req, res) => {
  try {
    const [employees, leaves, payrolls] = await Promise.all([
      getMergedEmployees(),
      Leave.find(),
      Payroll.find().sort({ createdAt: -1 }),
    ]);

    const totalEmployees = employees.length;
    const activeEmployees = employees.filter((e) => e.status === "Active").length;
    const inactiveEmployees = totalEmployees - activeEmployees;

    // Department-wise count
    const deptMap = {};
    for (const emp of employees) {
      const deptName = emp.dept || "General";
      deptMap[deptName] = (deptMap[deptName] || 0) + 1;
    }
    const departmentCounts = Object.entries(deptMap).map(([department, count]) => ({
      department,
      count,
    }));

    // Present and absent employees today
    const present = employees.filter((e) => e.attendanceToday === "Present").length;
    const absent = totalEmployees - present;

    // Leave request counts
    const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;
    const approvedLeaves = leaves.filter((l) => l.status === "Approved").length;
    const rejectedLeaves = leaves.filter((l) => l.status === "Rejected").length;

    // Monthly payroll summary (latest month in history, or current estimated if no slips yet)
    const latestMonth = payrolls[0]?.month || "Current Estimate";
    const latestSlips = payrolls.length > 0 ? payrolls.filter((p) => p.month === latestMonth) : [];

    const totalBasic =
      latestSlips.length > 0
        ? latestSlips.reduce((s, p) => s + p.basic, 0)
        : employees.reduce((s, e) => s + e.salary, 0);
    const totalAllowances =
      latestSlips.length > 0
        ? latestSlips.reduce((s, p) => s + p.allowances, 0)
        : employees.reduce((s, e) => s + e.allowances, 0);
    const totalDeductions =
      latestSlips.length > 0
        ? latestSlips.reduce((s, p) => s + p.deductions, 0)
        : employees.reduce((s, e) => s + e.deductions, 0);
    const totalNetPayroll = totalBasic + totalAllowances - totalDeductions;

    // Weekly chart data synced with live total/today count
    const weeklyAttendance = [
      { day: "Mon", present: Math.max(0, totalEmployees - 1), absent: Math.min(totalEmployees, 1) },
      { day: "Tue", present: totalEmployees, absent: 0 },
      { day: "Wed", present: Math.max(0, totalEmployees - 1), absent: Math.min(totalEmployees, 1) },
      { day: "Thu", present: Math.max(0, totalEmployees - 2), absent: Math.min(totalEmployees, 2) },
      { day: "Today", present, absent },
    ];

    res.status(200).json({
      data: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        departmentCounts,
        attendance: {
          present,
          absent,
          weekly: weeklyAttendance,
        },
        leaves: {
          pending: pendingLeaves,
          approved: approvedLeaves,
          rejected: rejectedLeaves,
        },
        payrollSummary: {
          month: latestMonth,
          slipsCount: latestSlips.length,
          totalBasic,
          totalAllowances,
          totalDeductions,
          totalNetPayroll,
        },
        employeesSnapshot: employees.map((e) => ({
          employeeId: e.employeeId,
          name: e.name,
          dept: e.dept,
          attendanceToday: e.attendanceToday,
        })),
      },
    });
  } catch (error) {
    console.error("Error generating reports:", error);
    res.status(500).json({ error: "Failed to load reports" });
  }
});

export default router;
