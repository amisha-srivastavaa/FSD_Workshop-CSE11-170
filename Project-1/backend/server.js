import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Registered login credentials
const registeredAccounts = [
  {
    email: "amisha@example.com",
    password: "password123",
    name: "Amisha Srivastava",
  },
  {
    email: "admin@example.com",
    password: "admin123",
    name: "Administrator",
  },
  {
    email: "akshita@example.com",
    password: "password123",
    name: "Akshita Sharma",
  },
  {
    email: "dristi@example.com",
    password: "password123",
    name: "Dristi Verma",
  },
];

// Dashboard records
let userRecords = [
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
  {
    id: 5,
    name: "Rohan Gupta",
    email: "rohan@example.com",
    record: "CSE-11-174 | Quality Assurance Analyst",
  },
];

// Health check endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Project 1 Express Server Running Successfully",
    endpoints: ["POST /login", "GET /users", "POST /users", "PUT /users/:id", "DELETE /users/:id"],
  });
});

/**
 * POST /login
 * Authenticates user credentials.
 * If credentials match -> 200 OK
 * If credentials fail -> 401 Unauthorized with "Wrong credentials"
 */
app.post("/login", (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(401).json({
        success: false,
        error: "Wrong credentials",
        details: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check against registered accounts or user records (with default password123)
    const account = registeredAccounts.find(
      (acc) =>
        acc.email.toLowerCase() === cleanEmail && acc.password === password
    );

    const recordMatch = userRecords.find(
      (u) => u.email.toLowerCase() === cleanEmail && password === "password123"
    );

    if (account) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          name: account.name,
          email: account.email,
        },
      });
    }

    if (recordMatch) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          name: recordMatch.name,
          email: recordMatch.email,
        },
      });
    }

    // Authentication failure -> 401 Wrong credentials
    return res.status(401).json({
      success: false,
      error: "Wrong credentials",
      message: "Wrong credentials",
    });
  } catch (error) {
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
});

/**
 * POST /signup (and /register)
 * Registers a new user account and creates their record
 */
const handleSignup = (req, res) => {
  try {
    const { name, email, password, record } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
        message: "Name, email, and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if account already exists
    if (registeredAccounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({
        success: false,
        error: "User already exists",
        message: "An account with this email already exists.",
      });
    }

    // Add to registered accounts
    const newAccount = {
      name: name.trim(),
      email: cleanEmail,
      password: password,
    };
    registeredAccounts.push(newAccount);

    // Also add to dashboard userRecords
    const nextId =
      userRecords.length > 0
        ? Math.max(...userRecords.map((u) => u.id)) + 1
        : 1;

    const newRecord = {
      id: nextId,
      name: name.trim(),
      email: cleanEmail,
      record: record ? record.trim() : `CSE Member - Record #${nextId}`,
    };
    userRecords.push(newRecord);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        name: newAccount.name,
        email: newAccount.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
};
app.post("/signup", handleSignup);
app.post("/register", handleSignup);


/**
 * GET /users (and /user)
 * Returns all dashboard user records
 */
const getAllUsers = (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: userRecords,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users", details: error.message });
  }
};
app.get("/users", getAllUsers);
app.get("/user", getAllUsers);

/**
 * POST /users (and /create)
 * Creates a new user record
 */
const createUser = (req, res) => {
  try {
    const { name, email, record } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        error: "Name and email are required.",
      });
    }

    const nextId =
      userRecords.length > 0
        ? Math.max(...userRecords.map((u) => u.id)) + 1
        : 1;

    const newRecord = {
      id: nextId,
      name: name.trim(),
      email: email.trim(),
      record: record ? record.trim() : `Record #${nextId}`,
    };

    userRecords.push(newRecord);

    res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: newRecord,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to create record", details: error.message });
  }
};
app.post("/users", createUser);
app.post("/create", createUser);

/**
 * PUT /users/:id (and /user/:id)
 * Updates an existing user record
 */
const updateUser = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userIndex = userRecords.findIndex((u) => u.id === id);

    if (userIndex === -1) {
      return res.status(404).json({ error: "Record not found" });
    }

    const { name, email, record } = req.body;

    if (name !== undefined) userRecords[userIndex].name = name.trim();
    if (email !== undefined) userRecords[userIndex].email = email.trim();
    if (record !== undefined) userRecords[userIndex].record = record.trim();

    res.status(200).json({
      success: true,
      message: "Record updated successfully",
      data: userRecords[userIndex],
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update record", details: error.message });
  }
};
app.put("/users/:id", updateUser);
app.put("/user/:id", updateUser);

/**
 * DELETE /users/:id (and /user/:id)
 * Deletes a user record
 */
const deleteUser = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const exists = userRecords.some((u) => u.id === id);

    if (!exists) {
      return res.status(404).json({ error: "Record not found" });
    }

    userRecords = userRecords.filter((u) => u.id !== id);

    res.status(200).json({
      success: true,
      message: `Record #${id} deleted successfully`,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete record", details: error.message });
  }
};
app.delete("/users/:id", deleteUser);
app.delete("/user/:id", deleteUser);

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
