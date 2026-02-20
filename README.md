<<<<<<< HEAD
# library-management-system
=======
# Library Management System

A full-stack Library Management System built with Node.js, Express, MySQL, and React.

## Features
- **User**: Register/Login, Browse Books, Borrow/Return Books, View History & Fines.
- **Admin**: Manage Books (Add/Edit/Delete), Issue Books to Users.
- **System**: Automatic overdue calculation using Database Triggers and Stored Procedures.

## Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MySQL (with Triggers & Cursors)
- **Frontend**: React.js, Vite
- **Authentication**: JWT (JSON Web Tokens)

## Quick Start (Recommended)

1. **Install Dependencies**:
   ```bash
   npm run install-all
   ```

2. **Database Setup**:
   Ensure MySQL is running.
   Create a database named `library_db`.
   Update `backend/.env` with your DB credentials.
   Run:
   ```bash
   node backend/setup_database.js
   ```

3. **Run Application**:
   ```bash
   npm start
   ```
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:5173`

## Accounts
- Create accounts through the Register page.
- Admin role users can access Admin Dashboard features.

## Folder Structure
- `backend/`: API server and Database logic.
- `frontend/`: React application.
- `database/`: SQL scripts for Schema, Triggers, and Stored Procedures.
>>>>>>> ebab8eb (Add .gitignore and stop tracking node_modules)
