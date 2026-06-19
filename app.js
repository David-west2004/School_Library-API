require('dotenv').config();
const express = require("express");
const connectDB = require("./config/db");

// Import route modules
const authorRoute = require("./routes/authorRoute");
const bookRoute = require("./routes/bookRoute");
const studentRoute = require("./routes/studentRoute");
const attendantRoute = require("./routes/attendantRoute");

// Initialize express app
const app = express();

// Connect to database
connectDB();

// Middlewares
app.use(express.json());

// Register API Routes
app.use("/authors", authorRoute);
app.use("/books", bookRoute);
app.use("/students", studentRoute);
app.use("/attendants", attendantRoute);

// Welcome / Status Route
app.get("/", (req, res) => {
    return res.status(200).json({ message: "School Library Management API is running" });
});

// Fallback 404 Route
app.use((req, res, next) => {
    res.status(404).json({ message: "Endpoint not found" });
});

// Port configuration
const PORT = process.env.PORT || process.env.Port || 8080;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});