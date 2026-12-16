import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, trim: true },
    employeeName: { type: String, required: true, trim: true },
    dept: { type: String, default: "", trim: true },
    designation: { type: String, default: "Staff", trim: true },
    month: { type: String, required: true, trim: true },
    basic: { type: Number, required: true, min: 0 },
    allowances: { type: Number, required: true, min: 0 },
    deductions: { type: Number, required: true, min: 0 },
    grossSalary: { type: Number, required: true, min: 0 },
    netSalary: { type: Number, required: true },
    generatedOn: { type: String, required: true },
  },
  { timestamps: true }
);

const Payroll = mongoose.model("Payroll", payrollSchema);
export default Payroll;
