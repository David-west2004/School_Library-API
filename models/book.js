const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({

    title: { type: String, required: true },

    ISBN: { type: String, required: true, unique: true },

    authors: [{ type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Author' }],

    Status: {
        type: String,
        enum: ['IN', 'OUT', 'RESERVED'],
        default: 'IN'
    },

    borrowedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },

    Issuedby: { type: mongoose.Schema.Types.ObjectId, ref: 'Attendant' },

    issuedate: { type: Date, default: null },

    returndate: { type: Date, default: null }


},
    { timestamps: true });

module.exports = mongoose.model('Book', BookSchema)

