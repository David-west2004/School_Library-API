const Student = require("../models/Student");

// 1. Create a new student
exports.createStudent = async (req, res) => {
    try {
        const { name, email, studentId } = req.body;
        if (!name || !email || !studentId) {
            return res.status(400).json({ message: "Name, email, and studentId are required" });
        }

        // Check if student with this email or studentId already exists
        const existingEmail = await Student.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({ message: "A student with this email already exists" });
        }

        const existingStudentId = await Student.findOne({ studentId });
        if (existingStudentId) {
            return res.status(400).json({ message: "A student with this student ID already exists" });
        }

        const student = await Student.create({ name, email, studentId });
        return res.status(201).json({ student });
    } catch (error) {
        console.error("Error creating student:", error);
        return res.status(500).json({ message: "An error occurred creating student", error: error.message });
    }
};

// 2. Fetch all students
exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find({});
        return res.status(200).json({ students });
    } catch (error) {
        console.error("Error fetching students:", error);
        return res.status(500).json({ message: "An error occurred fetching students", error: error.message });
    }
};

// 3. Fetch student by ID
exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        return res.status(200).json({ student });
    } catch (error) {
        console.error("Error fetching student by ID:", error);
        return res.status(500).json({ message: "An error occurred fetching student", error: error.message });
    }
};
