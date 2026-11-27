app.post("/test-db", async (req, res) => {
    try {
        const createdStudent = await student.create({
            name: "Amisha",
            email: "amishaa@gmail.com",
            course: "CSE",
        });

        res.status(201).json({
            message: "Student created successfully",
            data: createdStudent,
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal Server Error",
            details: error.message,
        });
    }
});

app.get("/test-db", async (req, res) => {
    try {
        const students = await student.find();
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