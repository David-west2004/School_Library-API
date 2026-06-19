const mongoose = require('mongoose');
const Book = require("../models/book");
const Author = require("../models/author");
const Student = require("../models/Student");
const Attendant = require("../models/Attendant");

// Helper to resolve authors from input (can be string names, existing IDs, or mixed array)
async function resolveAuthors(authorsInput) {
    if (!authorsInput) return [];
    const inputs = Array.isArray(authorsInput) ? authorsInput : [authorsInput];
    const resolvedIds = [];

    for (const input of inputs) {
        if (typeof input === 'string') {
            const trimmed = input.trim();
            if (!trimmed) continue;
            // Check if it's a valid MongoDB ObjectId (24 hex characters)
            if (mongoose.Types.ObjectId.isValid(trimmed) && /^[0-9a-fA-F]{24}$/.test(trimmed)) {
                resolvedIds.push(trimmed);
            } else {
                // It is a name. Find existing author (case-insensitive) or create new
                let author = await Author.findOne({ name: { $regex: new RegExp(`^${trimmed}$`, 'i') } });
                if (!author) {
                    // Note: dateOfBirth is required in Author schema, so we provide a default date
                    author = await Author.create({ 
                        name: trimmed, 
                        dateOfBirth: new Date("1970-01-01") 
                    });
                }
                resolvedIds.push(author._id);
            }
        } else if (input && input._id) {
            resolvedIds.push(input._id);
        }
    }
    return resolvedIds;
}

// 1. Create a new book
exports.createBook = async (req, res) => {
    try {
        const { title, isbn, ISBN, authors, genre, publicationYear } = req.body;
        const actualISBN = isbn || ISBN;

        if (!title || !actualISBN || !authors) {
            return res.status(400).json({ message: "Title, ISBN, and authors are required" });
        }

        // Check if book with this ISBN already exists (prevent duplicate ISBN bonus feature)
        const existingBook = await Book.findOne({ ISBN: actualISBN });
        if (existingBook) {
            return res.status(400).json({ message: "A book with this ISBN already exists" });
        }

        // Resolve author names or IDs to Author ObjectIds
        const resolvedAuthorIds = await resolveAuthors(authors);
        if (resolvedAuthorIds.length === 0) {
            return res.status(400).json({ message: "At least one valid author name or ID must be provided" });
        }

        const book = await Book.create({
            title,
            ISBN: actualISBN,
            authors: resolvedAuthorIds,
            genre,
            publicationYear
        });

        // Populate authors for the response
        const populatedBook = await Book.findById(book._id).populate("authors");

        return res.status(201).json({ book: populatedBook });
    } catch (error) {
        console.error("Error creating book:", error);
        return res.status(500).json({ message: "An error occurred creating book", error: error.message });
    }
};

// 2. Fetch all books (with search & pagination)
exports.getallbooks = async (req, res) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;
        let query = {};

        // Search by book title OR author name OR ISBN
        if (search) {
            const matchingAuthors = await Author.find({ name: { $regex: search, $options: "i" } });
            const authorIds = matchingAuthors.map(a => a._id);

            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { ISBN: { $regex: search, $options: "i" } },
                { authors: { $in: authorIds } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const books = await Book.find(query)
            .populate("authors")
            .populate("borrowedBy")
            .populate("Issuedby")
            .skip(skip)
            .limit(parseInt(limit));

        const totalBooks = await Book.countDocuments(query);

        return res.status(200).json({
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalBooks / limit),
            totalBooks,
            books
        });
    } catch (error) {
        console.error("Error fetching books:", error);
        return res.status(500).json({ message: "An error occurred fetching books", error: error.message });
    }
};

// 3. Fetch book by ID
exports.getbookbyid = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id)
            .populate("authors")
            .populate("borrowedBy")
            .populate("Issuedby");

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        return res.status(200).json({ book });
    } catch (error) {
        console.error("Error fetching book by ID:", error);
        return res.status(500).json({ message: "An error occurred retrieving the book", error: error.message });
    }
};

// 4. Update book by ID
exports.updateBook = async (req, res) => {
    try {
        const { title, isbn, ISBN, authors, genre, publicationYear } = req.body;
        const book = await Book.findById(req.params.id);
        const actualISBN = isbn || ISBN;

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        if (title) book.title = title;
        if (genre) book.genre = genre;
        if (publicationYear) book.publicationYear = publicationYear;

        if (actualISBN && actualISBN !== book.ISBN) {
            const existingBook = await Book.findOne({ ISBN: actualISBN });
            if (existingBook) {
                return res.status(400).json({ message: "A book with this ISBN already exists" });
            }
            book.ISBN = actualISBN;
        }

        if (authors) {
            const resolvedAuthorIds = await resolveAuthors(authors);
            if (resolvedAuthorIds.length === 0) {
                return res.status(400).json({ message: "At least one valid author name or ID must be provided" });
            }
            book.authors = resolvedAuthorIds;
        }

        await book.save();
        const updatedBook = await Book.findById(book._id)
            .populate("authors")
            .populate("borrowedBy")
            .populate("Issuedby");

        return res.status(200).json({ book: updatedBook });
    } catch (error) {
        console.error("Error updating book:", error);
        return res.status(500).json({ message: "An error occurred updating the book", error: error.message });
    }
};

// 5. Delete a book by ID
exports.deletebook = async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }
        return res.status(200).json({ message: "Book deleted successfully" });
    } catch (error) {
        console.error("Error deleting book:", error);
        return res.status(500).json({ message: "An error occurred deleting the book", error: error.message });
    }
};

// 6. Borrow a book
exports.borrowbook = async (req, res) => {
    try {
        const { studentId, attendantId, returnDate, returndate } = req.body;
        const actualReturnDate = returnDate || returndate;

        if (!studentId || !attendantId || !actualReturnDate) {
            return res.status(400).json({ message: "studentId, attendantId, and returnDate are required" });
        }

        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        if (book.Status === "OUT") {
            return res.status(400).json({ message: "Book is already borrowed (OUT)" });
        }

        // Find Student: matches by MongoDB ObjectId OR custom studentId string
        let student = null;
        if (mongoose.Types.ObjectId.isValid(studentId)) {
            student = await Student.findById(studentId);
        }
        if (!student) {
            student = await Student.findOne({ studentId });
        }
        if (!student) {
            return res.status(404).json({ message: `Student with ID "${studentId}" not found` });
        }

        // Find Attendant: matches by MongoDB ObjectId OR custom StaffId string (using casing from schema)
        let attendant = null;
        if (mongoose.Types.ObjectId.isValid(attendantId)) {
            attendant = await Attendant.findById(attendantId);
        }
        if (!attendant) {
            attendant = await Attendant.findOne({ StaffId: attendantId });
        }
        if (!attendant) {
            return res.status(404).json({ message: `Library Attendant with ID "${attendantId}" not found` });
        }

        // Perform borrow operation
        book.Status = "OUT";
        book.borrowedBy = student._id;
        book.Issuedby = attendant._id;
        book.issuedate = new Date();
        book.returndate = new Date(actualReturnDate);

        await book.save();

        const updatedBook = await Book.findById(book._id)
            .populate("authors")
            .populate("borrowedBy")
            .populate("Issuedby");

        return res.status(200).json({ message: "Book borrowed successfully", book: updatedBook });
    } catch (error) {
        console.error("Error borrowing book:", error);
        return res.status(500).json({ message: "An error occurred borrowing the book", error: error.message });
    }
};

// 7. Return a book
exports.returnbook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        if (book.Status === "IN") {
            return res.status(400).json({ message: "Book has already been returned (IN)" });
        }

        // Reset borrowing fields
        book.Status = "IN";
        book.borrowedBy = null;
        book.Issuedby = null;
        book.issuedate = null;
        book.returndate = null;

        await book.save();

        const updatedBook = await Book.findById(book._id)
            .populate("authors");

        return res.status(200).json({ message: "Book returned successfully", book: updatedBook });
    } catch (error) {
        console.error("Error returning book:", error);
        return res.status(500).json({ message: "An error occurred returning the book", error: error.message });
    }
};

// 8. Fetch Overdue Books
exports.getOverdueBooks = async (req, res) => {
    try {
        const today = new Date();

        // Find books where Status is "OUT" AND returndate is less than today's date
        const overdueBooks = await Book.find({
            Status: "OUT",
            returndate: { $lt: today }
        })
        .populate("authors")
        .populate("borrowedBy")
        .populate("Issuedby");

        return res.status(200).json({
            count: overdueBooks.length,
            overdueBooks
        });
    } catch (error) {
        console.error("Error fetching overdue books:", error);
        return res.status(500).json({ message: "An error occurred checking overdue books", error: error.message });
    }
};