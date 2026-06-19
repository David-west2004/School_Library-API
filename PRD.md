# Product Requirements Document (PRD)
## School Library Management API

### 1. Document Overview
This document specifies the technical and functional requirements for the **School Library Management API**. It serves as a single source of truth for the library administration system, describing domain entities, business rules, api expectations, and error constraints.

---

### 2. Objectives & Scope
The goal of this system is to build a reliable backend RESTful API using Node.js, Express, and MongoDB (via Mongoose) to manage school library resources. It tracks authors, books, students, and attendants, and administers the lending and return process of books.

#### Core Value Propositions:
- **Author Resolvability:** Allow administrators to add books by passing direct author name strings (characters) instead of only MongoDB ObjectIds, automatically resolving existing records or dynamically creating missing author records.
- **Strict Business Logic Guardrails:** Prevent double-borrowing of books, check return date criteria, and enforce entity validation rules.
- **Search & Pagination:** Enable performant exploration of books through title/author searches and paginated responses.

---

### 3. User Personas & Permissions
1. **Students (Borrowers):** The primary users of the library who borrow books.
2. **Library Attendants (Staff):** Staff members authorized to register resources, issue books to students, and accept book returns.
3. **Developers / System Integrators:** Integrate client frontends (web/mobile apps) using this API.

---

### 4. Technical Architecture & Schemas

```mermaid
erDiagram
    Book {
        ObjectId id PK
        String title
        String isbn UK
        Array authors FK "Reference to Author"
        String status "IN | OUT"
        ObjectId borrowedBy FK "Reference to Student"
        ObjectId issuedBy FK "Reference to Attendant"
        Date issueDate
        Date returnDate
        Date createdAt
        Date updatedAt
    }
    
    Author {
        ObjectId id PK
        String name
        String bio
        Date dateOfBirth
        Date createdAt
        Date updatedAt
    }
    
    Student {
        ObjectId id PK
        String name
        String email UK
        String studentId UK
        Date createdAt
        Date updatedAt
    }
    
    Attendant {
        ObjectId id PK
        String name
        String staffId UK
        Date createdAt
        Date updatedAt
    }

    Book }o--m Author : "written by"
    Book |o--o| Student : "borrowed by"
    Book |o--o| Attendant : "issued by"
```

#### 4.1. Author Schema
- `name` (String, required): Full name of the author.
- `bio` (String, optional): Brief biography.
- `dateOfBirth` (Date, optional): Date of birth (made optional to support seamless automatic creation).

#### 4.2. Book Schema
- `title` (String, required): The title of the book.
- `isbn` (String, required, unique): Standard unique book identifier.
- `authors` (Array of ObjectId → Author, required): References to authors.
- `status` (Enum: `"IN"` | `"OUT"`, default: `"IN"`): Availability status.
- `borrowedBy` (ObjectId → Student, nullable, default: `null`): Current borrower.
- `issuedBy` (ObjectId → Attendant, nullable, default: `null`): Staff who checked out the book.
- `issueDate` (Date, nullable, default: `null`): Date checkout took place.
- `returnDate` (Date, nullable, default: `null`): Expected return deadline.

#### 4.3. Student Schema
- `name` (String, required): Student's full name.
- `email` (String, required, unique): Student's contact email.
- `studentId` (String, required, unique): Custom school-wide registration identifier.

#### 4.4. Library Attendant Schema
- `name` (String, required): Attendant's name.
- `staffId` (String, required, unique): Staff registration number.

---

### 5. Detailed Functional Requirements

#### 5.1. Book Operations & Author Resolution
- **Route:** `POST /books`
- **Dynamic Author Insertion:** 
  - If a user sends string values (e.g. `["George Orwell", "Aldous Huxley"]`) in the `authors` array:
    1. The API performs a case-insensitive search on the `Author` collection for each name.
    2. If a match is found, its `_id` is linked.
    3. If no match is found, a new `Author` document is automatically created with that name, and the new `_id` is linked.
  - If standard 24-character hexadecimal MongoDB ObjectIds are provided, they are mapped directly.
- **Uniqueness Guard:** If a duplicate `isbn` is posted, the API rejects it with a `400 Bad Request` code.

#### 5.2. Search and Pagination
- **Route:** `GET /books`
- **Queries Supported:** 
  - `page` (default: 1)
  - `limit` (default: 10)
  - `search` (optional string): Filters book titles, ISBNs, or resolves names of authors and matches books associated with those authors. Case-insensitive regex matches are used.

#### 5.3. Borrowing Logic (Fulfillment check)
- **Route:** `POST /books/:id/borrow`
- **Inputs:** `studentId`, `attendantId`, `returnDate`
- **Rules:**
  1. The target Book must exist and have status `"IN"`.
  2. The `studentId` and `attendantId` provided can be either their database `_id` or their unique custom registration numbers (`studentId`, `staffId`). The API handles both lookups natively.
  3. Change status to `"OUT"`, record borrowing parameters, and save.

#### 5.4. Return Logic
- **Route:** `POST /books/:id/return`
- **Rules:**
  1. The target Book must exist and have status `"OUT"`.
  2. Transition status back to `"IN"`.
  3. Nullify `borrowedBy`, `issuedBy`, `issueDate`, and `returnDate`.

#### 5.5. Overdue Books Tracking
- **Route:** `GET /books/overdue`
- **Rules:**
  - Evaluates current datetime against the database.
  - Returns books marked `"OUT"` where `returnDate` is earlier than the request time.

---

### 6. Non-Functional & Security Requirements
- **Validation Middleware:** Handles payload schema checks.
- **Global Error Handling:** Application catches parsing errors, malformed Mongo ObjectIds, and database connection disruptions gracefully to prevent Node.js daemon crashes.
- **Data Integrity:** Strict cascading indexes on student email, student registration IDs, staff IDs, and book ISBNs.
