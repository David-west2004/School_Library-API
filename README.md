# School Library Management API

A robust RESTful API built with **Node.js**, **Express.js**, and **MongoDB (with Mongoose)** designed to manage books, authors, students, and attendants, alongside borrow/return workflows in a school library ecosystem.

---

## Key Features

1. **Flexible Author Identification (Direct Character Strings Support)**
   - Allows creating books by passing author name strings directly (e.g. `["J.K. Rowling"]`) instead of ObjectIds. The server automatically searches the database for a matching author name (case-insensitive). If found, it uses their ObjectId; if not, it automatically creates a new Author record.
2. **Search and Pagination**
   - Retrieve all books with full pagination controls (`page`, `limit`).
   - Supports searching books by title, ISBN, or author name (case-insensitive fuzzy matching).
3. **Transaction Logic (Borrowing & Returning)**
   - Single-endpoint checkout mapping: `POST /books/:id/borrow` changes availability status, logs checking-out attendants, and schedules expected return dates.
   - Dual Identification: Borrow calls support looking up students and attendants by their database `_id` OR their custom alphanumeric registration IDs (`studentId`, `staffId`).
4. **Overdue Tracker**
   - Instantly fetch books currently borrowed (`status: "OUT"`) whose `returnDate` has passed.
5. **No Duplicate ISBNs**
   - Enforces unique ISBN constraints across all titles.

---

## Technical Architecture & Directory Structure

This project follows the Model-View-Controller (MVC) pattern:

```text
school-library-api/
├── config/
│   └── db.js                 # MongoDB connection using Mongoose
├── controller/
│   ├── attendantcontroller.js # Attendant registration and retrieval
│   ├── authorcontroller.js    # Author CRUD operations
│   ├── bookcontroller.js      # Core book functions (CRUD, borrow, return, overdue)
│   └── studentcontroller.js   # Student registration and retrieval
├── models/
│   ├── Attendant.js           # Library Attendant Schema
│   ├── author.js              # Author Schema
│   ├── book.js                # Book Schema
│   └── Student.js             # Student Schema
├── routes/
│   ├── attendantRoute.js      # Attendant endpoints
│   ├── authorRoute.js         # Author endpoints
│   ├── bookRoute.js           # Book endpoints
│   └── studentRoute.js        # Student endpoints
├── .env                       # Environment configuration
├── app.js                     # Express application entrypoint
├── package.json               # Dependencies and scripts
└── PRD.md                     # Product Requirements Document
```

---

## Setup & Running Locally

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v14+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas URL)

### 2. Installation
Clone or navigate to the workspace, then run:
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (or use the preconfigured one):
```env
Port=8080
mongodb=mongodb://localhost:27017/school-library
```

### 4. Start the Application
To run the server in development mode with automatic restarts (via Nodemon):
```bash
npm run dev
```
The server will boot and display:
```text
MongoDB connected
Server is running on port 8080
```

---

## API Reference Documentation

### 1. Authors Endpoint (`/authors`)

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| **POST** | `/authors` | Create a new author | `{"name": "J.K. Rowling", "bio": "Author of Harry Potter", "dateOfBirth": "1965-07-31"}` |
| **GET** | `/authors` | Fetch all registered authors | None |
| **GET** | `/authors/:id` | Retrieve an author by ID | None |
| **PUT** | `/authors/:id` | Update author attributes | `{"bio": "Updated biography text"}` |
| **DELETE** | `/authors/:id` | Remove author profile | None |

---

### 2. Books Endpoint (`/books`)

#### Create Book
* **Endpoint:** `POST /books`
* **Body:**
  ```json
  {
    "title": "Harry Potter and the Philosopher's Stone",
    "isbn": "9780747532699",
    "authors": ["J.K. Rowling"], 
    "genre": "Fantasy",
    "publicationYear": 1997
  }
  ```
  *(Note: You can pass string name characters in the `authors` array, and they will resolve automatically!)*
* **Response (201 Created):**
  ```json
  {
    "book": {
      "_id": "603d2e9b8f1b2c001f3e7a01",
      "title": "Harry Potter and the Philosopher's Stone",
      "isbn": "9780747532699",
      "authors": [
        {
          "_id": "603d2e9b8f1b2c001f3e7a02",
          "name": "J.K. Rowling",
          "createdAt": "2026-06-19T15:10:00.000Z"
        }
      ],
      "status": "IN",
      "borrowedBy": null,
      "issuedBy": null,
      "issueDate": null,
      "returnDate": null,
      "createdAt": "2026-06-19T15:15:00.000Z"
    }
  }
  ```

#### Get All Books (with search & pagination)
* **Endpoint:** `GET /books?page=1&limit=5&search=Rowling`
* **Response (200 OK):**
  ```json
  {
    "currentPage": 1,
    "totalPages": 1,
    "totalBooks": 1,
    "books": [ ... ]
  }
  ```

#### Fetch Single Book
* **Endpoint:** `GET /books/:id`

#### Borrow Book
* **Endpoint:** `POST /books/:id/borrow`
* **Body:**
  ```json
  {
    "studentId": "STD10023", 
    "attendantId": "ATT7721",
    "returnDate": "2026-07-15"
  }
  ```
  *(Note: `studentId` and `attendantId` can be database ObjectIds or their custom IDs!)*
* **Response (200 OK):**
  ```json
  {
    "message": "Book borrowed successfully",
    "book": {
      "status": "OUT",
      "borrowedBy": { "_id": "...", "name": "Alice Smith" },
      "issuedBy": { "_id": "...", "name": "Attendant Dave" },
      "returnDate": "2026-07-15T00:00:00.000Z"
    }
  }
  ```

#### Return Book
* **Endpoint:** `POST /books/:id/return`
* **Response (200 OK):**
  ```json
  {
    "message": "Book returned successfully",
    "book": {
      "status": "IN",
      "borrowedBy": null,
      "issuedBy": null,
      "returnDate": null
    }
  }
  ```

#### Check Overdue Books
* **Endpoint:** `GET /books/overdue`

---

### 3. Students Endpoint (`/students`)

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| **POST** | `/students` | Register a student | `{"name": "John Doe", "email": "john.doe@school.edu", "studentId": "STD12345"}` |
| **GET** | `/students` | Get all students | None |
| **GET** | `/students/:id` | Get student by MongoDB ID | None |

---

### 4. Attendants Endpoint (`/attendants`)

| Method | Endpoint | Description | Payload Example |
| :--- | :--- | :--- | :--- |
| **POST** | `/attendants` | Add an attendant | `{"name": "Officer Grace", "staffId": "STF8890"}` |
| **GET** | `/attendants` | List all attendants | None |
