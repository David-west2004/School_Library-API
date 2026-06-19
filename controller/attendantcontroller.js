const Attendant = require("../models/Attendant");

// 1. Create a new library attendant
exports.createAttendant = async (req, res) => {
    try {
        const { name, staffId, StaffId } = req.body;
        const actualStaffId = staffId || StaffId;
        if (!name || !actualStaffId) {
            return res.status(400).json({ message: "Name and staffId are required" });
        }

        // Check if attendant with this StaffId already exists
        const existingAttendant = await Attendant.findOne({ StaffId: actualStaffId });
        if (existingAttendant) {
            return res.status(400).json({ message: "An attendant with this staff ID already exists" });
        }

        const attendant = await Attendant.create({ name, StaffId: actualStaffId });
        return res.status(201).json({ attendant });
    } catch (error) {
        console.error("Error creating attendant:", error);
        return res.status(500).json({ message: "An error occurred creating library attendant", error: error.message });
    }
};

// 2. Fetch all library attendants
exports.getAllAttendants = async (req, res) => {
    try {
        const attendants = await Attendant.find({});
        return res.status(200).json({ attendants });
    } catch (error) {
        console.error("Error fetching attendants:", error);
        return res.status(500).json({ message: "An error occurred fetching library attendants", error: error.message });
    }
};
