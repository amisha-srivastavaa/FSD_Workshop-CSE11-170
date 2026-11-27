
import express from "express";
import os from "os";
import dotenv from "dotenv";
import cors from "cors";
import connection from "./db.js";
import Student from "./Models/student.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
connection();

// POST /test-db - Create a student
app.post("/test-db", async (req, res) => {
    try {
        const newStudent = await Student.create({
            name: "Amisha",
            email: "amishaa@gmail.com",
            course: "CSE",
        });

        res.status(201).json({
            message: "Student created successfully",
            data: newStudent,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// GET /test-db - Retrieve all students
app.get("/test-db", async (req, res) => {
    try {
        const students = await Student.find();

        res.status(200).json({
            message: "Students retrieved successfully",
            data: students,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

let userData = [
    { id: 1, name: "Amisha", email: "amishaa@gmail.com", record: "Student CSE - Sem 3" },
    { id: 2, name: "Akshita", email: "akshitaaaaa@gmail.com", record: "CSE-11-171 Active" },
    { id: 3, name: "Dristi", email: "drishtiii@gmail.com", record: "Web Dev Workshop" },
    { id: 4, name: "Ashwi", email: "ashwi@gmail.com", record: "Full Stack Lab Record" },
];

let registeredData = [
    { id: 1, name: "Amisha", email: "amishaa@gmail.com", password: "password123" },
    { id: 2, name: "Akshita", email: "akshitaaaaa@gmail.com", password: "password123" },
    { id: 3, name: "Dristi", email: "drishtiii@gmail.com", password: "password123" },
    { id: 4, name: "Ashwi", email: "ashwi@gmail.com", password: "password123" },
];

// Root endpoint
app.get("/", (req, res) => {
    try {
        res.status(200).json({ msg: "Welcome to Express Server" });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// POST /login - User authentication
app.post("/login", (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(401).json({
                success: false,
                error: "Wrong credentials",
                details: "Email and password are required",
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const foundUser = registeredData.find(
            (u) =>
                u.email.toLowerCase() === cleanEmail &&
                u.password === password
        );

        const isDemoAdmin =
            cleanEmail === "admin@gmail.com" && password === "admin";

        if (foundUser) {
            return res.status(200).json({
                success: true,
                msg: "Login successful",
                data: {
                    id: foundUser.id,
                    name: foundUser.name,
                    email: foundUser.email,
                },
            });
        } else if (isDemoAdmin) {
            return res.status(200).json({
                success: true,
                msg: "Login successful",
                data: {
                    id: 999,
                    name: "Admin User",
                    email: "admin@gmail.com",
                },
            });
        }

        return res.status(401).json({
            success: false,
            error: "Wrong credentials",
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// GET /msg
app.get("/msg", (req, res) => {
    try {
        res.status(200).json({
            msg: "Welcome to Express Server Message Dropbox",
        });
    } catch (error) {
        res.status(500).json({
            error: "Message Error",
            details: error.message,
        });
    }
});

// GET /sys
app.get("/sys", (req, res) => {
    try {
        res.status(200).json({
            msg: "System Information",
            info: {
                platform: os.platform(),
                uptime: os.uptime(),
            },
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// GET /user - Retrieve all users
app.get("/user", (req, res) => {
    try {
        res.status(200).json({
            msg: "User info retrieved",
            data: userData,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// POST /create - Create a new user
app.post("/create", (req, res) => {
    try {
        const { name, email, record } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                error: "Missing required fields: name or email",
            });
        }

        const nextId =
            userData.length > 0
                ? Math.max(...userData.map((u) => u.id)) + 1
                : 1;

        const newUser = {
            id: nextId,
            name,
            email,
            record: record || `Record #${nextId}`,
        };

        userData.push(newUser);

        res.status(201).json({
            msg: "User created successfully",
            data: newUser,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// GET /user/:id - Retrieve user by ID
app.get("/user/:id", (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const user = userData.find((u) => u.id === userId);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
        msg: "User retrieved successfully",
        data: user,
    });
});

// PUT /user/:id - Update user
app.put("/user/:id", (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const user = userData.find((u) => u.id === userId);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    if (req.body.name) user.name = req.body.name;
    if (req.body.email) user.email = req.body.email;

    if (req.body.record !== undefined) {
        user.record = req.body.record;
    }

    res.status(200).json({
        msg: "User updated successfully",
        data: user,
    });
});

// DELETE /user/:id - Delete user
app.delete("/user/:id", (req, res) => {
    try {
        const userId = parseInt(req.params.id, 10);
        const exists = userData.some((u) => u.id === userId);

        if (!exists) {
            return res.status(404).json({ error: "User not found" });
        }

        userData = userData.filter((u) => u.id !== userId);

        res.status(200).json({
            msg: `User ${userId} deleted successfully`,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// GET /registered
app.get("/registered", (req, res) => {
    try {
        res.status(200).json({
            msg: "Registered data retrieved",
            data: registeredData,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// POST /registered
app.post("/registered", (req, res) => {
    try {
        const { id, name, email, password } = req.body;

        if (!id || !name || !email) {
            return res.status(400).json({
                error: "Missing required fields: id, name, or email",
            });
        }

        if (registeredData.some((u) => u.id === id)) {
            return res.status(409).json({
                error: "A user with this ID is already registered",
            });
        }

        const newUser = {
            id,
            name,
            email,
            password: password || "password123",
        };

        registeredData.push(newUser);

        res.status(201).json({
            msg: "User registered successfully",
            data: newUser,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

// Start server
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
