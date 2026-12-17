import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import dns from "dns";
import { fileURLToPath } from "url";

// Fix Windows Node.js SRV DNS lookup issue for mongodb+srv://
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import connectDB from "./db.js";
import Student from "./models/student.js";
import Employee from "./models/employee.js";
import authRoutes from "./routes/authRoutes.js";
import hrmsRoutes from "./routes/hrmsRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
throw new Error("PORT must be an integer between 1 and 65535");
}

const app = express();

app.use(cors());
app.use(express.json());

const distDir = path.join(__dirname, "../frontend/dist");
const hasBuiltFrontend = fs.existsSync(path.join(distDir, "index.html"));

app.get("/", (req, res) => {
if (req.accepts("html")) {
    return res.sendFile(
      hasBuiltFrontend
        ? path.join(distDir, "index.html")
        : path.join(__dirname, "../frontend/index.html")
    );
}
return res.status(200).json({ msg: "Welcome to HRMS Express Server" });
});

app.get("/api", (req, res) => {
  res.status(200).json({ msg: "Welcome to HRMS Express Server API" });
});

const getAllEmployees = async (req, res) => {
try {
    const employees = await Employee.find();
    return res.status(200).json({
    msg: "Employees retrieved successfully",
    count: employees.length,
    data: employees,
    });
  } catch (error) {
    console.error("Failed to retrieve employees:", error);
    return res.status(500).json({ error: "Failed to retrieve employees" });
  }
};

app.get("/employees", getAllEmployees);
app.get("/employee", getAllEmployees);

const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = [{ employeeId: id }];
    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.push({ _id: id });
    }

    const employee = await Employee.findOne({ $or: query });
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    return res.status(200).json({
      msg: "Employee retrieved successfully",
      data: employee,
    });
  } catch (error) {
    console.error("Failed to retrieve employee:", error);
    return res.status(500).json({ error: "Failed to retrieve employee" });
  }
};

app.get("/employees/:id", getEmployeeById);
app.get("/employee/:id", getEmployeeById);

const createEmployee = async (req, res) => {
  const body = req.body ?? {};
  const rawEmployeeId = body.employeeId ?? body.id ?? body.employee_id;
  const rawName = body.name;
  const rawDept = body.dept ?? body.department;
  const rawSalary = body.salary;
  const rawDateOfJoining =
    body.dateOfJoining ?? body.doj ?? body.date_of_joining ?? new Date();

  const validEmployeeId =
    (typeof rawEmployeeId === "string" && rawEmployeeId.trim() !== "") ||
    (typeof rawEmployeeId === "number" && Number.isFinite(rawEmployeeId));
  const validSalary =
    (typeof rawSalary === "number" ||
      (typeof rawSalary === "string" && rawSalary.trim() !== "")) &&
    Number.isFinite(Number(rawSalary));
  const employeeId =
    rawEmployeeId === undefined || rawEmployeeId === null
      ? ""
      : String(rawEmployeeId).trim();
  const name = typeof rawName === "string" ? rawName.trim() : "";
  const dept = typeof rawDept === "string" ? rawDept.trim() : "";
  const salary =
    typeof rawSalary === "string" && rawSalary.trim() === ""
      ? Number.NaN
      : Number(rawSalary);
  const dateOfJoining = new Date(rawDateOfJoining);

  if (
    !validEmployeeId ||
    !employeeId ||
    !name ||
    !dept ||
    !validSalary ||
    !Number.isFinite(salary) ||
    salary < 0 ||
    rawDateOfJoining === null ||
    Number.isNaN(dateOfJoining.getTime())
  ) {
    return res.status(400).json({
      error: "Invalid or missing employee fields",
      required: ["employeeId (or id)", "name", "dept (or department)", "salary"],
      optional: ["dateOfJoining (or doj)"],
    });
  }

  try {
    const existingEmployee = await Employee.findOne({ employeeId });
    if (existingEmployee) {
      return res.status(409).json({
        error: "An employee with this ID already exists",
        employeeId,
      });
    }

    const employee = await Employee.create({
      employeeId,
      name,
      dateOfJoining,
      dept,
      salary,
    });

    return res.status(201).json({
      msg: "Employee added successfully",
      data: employee,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "An employee with this ID already exists",
        employeeId,
      });
    }

    console.error("Failed to create employee:", error);
    return res.status(500).json({ error: "Failed to create employee" });
  }
};

app.post("/employees", createEmployee);
app.post("/employee", createEmployee);

app.use(express.static(hasBuiltFrontend ? distDir : path.join(__dirname, "../frontend")));

app.post("/test-db", async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { email: "ra12@gmail.com" },
      { $set: { name: "Rahul", course: "MERN Stack" } },
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(200).json({
      msg: "Student added successfully",
      data: student,
    });
  } catch (error) {
    console.error("Failed to save test student:", error);
    return res.status(500).json({ error: "Failed to save test student" });
  }
});

app.get("/test-db", async (req, res) => {
  try {
    const students = await Student.find();
    return res.status(200).json(students);
  } catch (error) {
    console.error("Failed to retrieve test students:", error);
    return res.status(500).json({ error: "Failed to retrieve students" });
  }
});

// Mount Auth & HRMS module routes (Leave out JWT, easy & modular)
app.use("/api/auth", authRoutes);
app.use("/api/hrms", hrmsRoutes);

// React SPA fallback when built frontend exists
if (hasBuiltFrontend) {
  app.use((req, res, next) => {
    if (req.method === "GET" && req.accepts("html") && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(distDir, "index.html"));
    }
    next();
  });
}

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500;
  console.error("Request failed:", error);
  return res.status(status).json({
    error: status === 400 ? "Invalid request body" : "Request failed",
  });
});

const startServer = async () => {
  try {
    await connectDB();
    await new Promise((resolve, reject) => {
      const server = app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
        resolve(server);
      });
      server.once("error", reject);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    try {
await mongoose.disconnect();
    } catch (disconnectError) {
    console.error("Failed to close MongoDB connection:", disconnectError);
    }
    process.exitCode = 1;
}
};

startServer();
