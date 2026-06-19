const Author = require("../models/author");

// 1. Create a new author
exports.createAuthor = async (req, res) => {
    try {
        const { name, bio, dateOfBirth } = req.body;
        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }

        const author = await Author.create({ name, bio, dateOfBirth });
        return res.status(201).json({ author });
    } catch (error) {
        console.error("Error creating author:", error);
        return res.status(500).json({ message: "An error occurred creating author", error: error.message });
    }
};

// 2. Fetch all authors
exports.getAllAuthors = async (req, res) => {
    try {
        const authors = await Author.find({});
        return res.status(200).json({ authors });
    } catch (error) {
        console.error("Error fetching authors:", error);
        return res.status(500).json({ message: "An error occurred fetching authors", error: error.message });
    }
};

// 3. Fetch single author by ID
exports.getAuthorById = async (req, res) => {
    try {
        const author = await Author.findById(req.params.id);
        if (!author) {
            return res.status(404).json({ message: "Author not found" });
        }
        return res.status(200).json({ author });
    } catch (error) {
        console.error("Error fetching author by ID:", error);
        return res.status(500).json({ message: "An error occurred fetching author", error: error.message });
    }
};

// 4. Update author by ID
exports.updateAuthor = async (req, res) => {
    try {
        const { name, bio, dateOfBirth } = req.body;
        const author = await Author.findById(req.params.id);
        if (!author) {
            return res.status(404).json({ message: "Author not found" });
        }

        if (name) author.name = name;
        if (bio !== undefined) author.bio = bio;
        if (dateOfBirth) author.dateOfBirth = dateOfBirth;

        await author.save();
        return res.status(200).json({ author });
    } catch (error) {
        console.error("Error updating author:", error);
        return res.status(500).json({ message: "An error occurred updating author", error: error.message });
    }
};

// 5. Delete author by ID
exports.deleteAuthor = async (req, res) => {
    try {
        const author = await Author.findByIdAndDelete(req.params.id);
        if (!author) {
            return res.status(404).json({ message: "Author not found" });
        }
        return res.status(200).json({ message: "Author deleted successfully" });
    } catch (error) {
        console.error("Error deleting author:", error);
        return res.status(500).json({ message: "An error occurred deleting author", error: error.message });
    }
};
