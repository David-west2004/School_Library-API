const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, unique: true }
},
    { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
