# Library Management System - Implementation Summary

## Status: Complete

### Components Built:
1.  **Database (MySQL)**:
    -   `database/schema.sql`: Users, Books, BorrowRecords tables.
    -   `database/trigger.sql`: `before_return_update` trigger for overdue fines.
    -   `database/cursor.sql`: `CalculateTotalFines` stored procedure.
    -   `database/seed.sql`: Sample data.
    -   **Action**: Run `node backend/setup_database.js` or import manually.

2.  **Backend (Node.js/Express)**:
    -   Auth: JWT-based Register/Login.
    -   Books: CRUD API (Admin only for modifications).
    -   Borrowing: Issue/Return logic with transaction support.
    -   Running on: `http://localhost:5000`.

3.  **Frontend (React/Vite)**:
    -   Auth Pages: Login/Register.
    -   Admin Dashboard: Manage books, issue books.
    -   User Dashboard: Browse books, borrow, view history & fines.
    -   Running on: `http://localhost:5173`.

### How to Run:
**Option 1 (Windows users)**:
Double-click `run_app.bat`.

**Option 2 (Manual)**:
1.  Start Backend:
    ```bash
    cd backend
    npm run dev
    ```
2.  Start Frontend:
    ```bash
    cd frontend
    npm run dev
    ```

**Credentials:**
-   Admin: `admin@library.com` / `password`
-   User: `john@example.com` / `password`

Ensure your MySQL server is running before starting the backend!
