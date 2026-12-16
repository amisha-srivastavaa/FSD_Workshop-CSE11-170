import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  dateOfJoining: { type: Date, required: true },
  dept: { type: String, required: true, trim: true },
  salary: { type: Number, required: true, min: 0 },
});

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;