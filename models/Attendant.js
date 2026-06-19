const mongoose = require('mongoose');

const AttendantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    StaffId: { type: String, required: true, unique: true }
},
    { timestamps: true });

module.exports = mongoose.model('Attendant', AttendantSchema);