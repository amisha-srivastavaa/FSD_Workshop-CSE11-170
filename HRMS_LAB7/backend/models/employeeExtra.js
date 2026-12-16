import mongoose from "mongoose";

// Extra HRMS fields linked by employeeId so the original Employee model stays unchanged
const employeeExtraSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    designation: { type: String, default: "Staff", trim: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    attendanceToday: { type: String, enum: ["Present", "Absent"], default: "Present" },
    leaveBalance: {
      Casual: { type: Number, default: 10 },
      Sick: { type: Number, default: 8 },
      Earned: { type: Number, default: 12 },
    },
    allowances: { type: Number, default: 5000, min: 0 },
    deductions: { type: Number, default: 2000, min: 0 },
  },
  { timestamps: true }
);

const EmployeeExtra = mongoose.model("EmployeeExtra", employeeExtraSchema);
export default EmployeeExtra;
