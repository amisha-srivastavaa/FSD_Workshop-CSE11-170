# Project-1: User Management & Authentication Dashboard

A full-stack application built with **Express.js** and **React (Vite)** featuring secure login authentication, error pop-up modal handling for invalid credentials, and an interactive dashboard table with full CRUD capabilities.

---

## Features

1. **Login Page (`/login`)**:
   - Clean, modern responsive login card with glassmorphism design.
   - Form inputs for **Email** and **Password** (with show/hide toggle).
   - **Login Button** calling Express endpoint `POST /login`.
   - **Error Pop-up Window Modal**: When authentication fails (status 401 or invalid credentials), triggers a stylish pop-up window saying **"Wrong credentials"**.
   - 1-Click quick demo credentials for testing valid and invalid login attempts.

2. **Express Backend (`server.js`)**:
   - `POST /login`: Validates user email & password against registered accounts.
     - Status 200 on success with user details.
     - Status 401 on failure with `{ error: "Wrong credentials" }`.
   - `GET /users` (and `GET /user`): Fetches all dashboard table records.
   - `POST /users` (and `POST /create`): Creates a new user record.
   - `PUT /users/:id` (and `PUT /user/:id`): Updates user details, email, or record.
   - `DELETE /users/:id` (and `DELETE /user/:id`): Deletes record by ID.

3. **Dashboard Table**:
   - Displays user records in a high-aesthetic directory table.
   - Columns:
     - **Serial No.** (`#01`, `#02`, etc.)
     - **User Details** (Name and gradient avatar badge)
     - **Email** (with email icon)
     - **Record** (custom record text / department / lab details)
     - **Actions**:
       - **Edit Button**: Opens modal to update user name, email, or record.
       - **Delete Button**: Deletes the record with confirmation.
   - **Logout Button**: Placed in the top navigation bar to sign out and return to the Login page.
   - **Add Record Modal**: Quickly add new records with live updates.
   - **Search & Filter**: Real-time search across names, emails, and record identifiers.

---

## How to Run

### 1. Start the Backend Server (Port 5000)
```bash
cd backend
npm install
npm start
```
Server runs at `http://localhost:5000`

### 2. Start the Frontend Application (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Test Credentials

| Email | Password | Type | Expected Result |
| :--- | :--- | :--- | :--- |
| `amisha@example.com` | `password123` | Valid | Logged in → Navigates to Dashboard Table |
| `admin@example.com` | `admin123` | Valid | Logged in → Navigates to Dashboard Table |
| `wrong@user.com` | `invalid` | Invalid | **Pop-up Window: "Wrong credentials"** |
