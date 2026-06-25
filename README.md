# 🎓 CampusMate - IIT Kharagpur Edition
> **High-Performance Student Portal built with HTML, CSS, Vanilla JS, Node.js, Express, and MongoDB.**

This README is designed to act as a **quick-start guide** and an **interview revision cheat-sheet** to help you explain the project architecture, design choices, and feature implementations in a few minutes.

---

## 🚀 Quick Start (How to Run)

### 1. Start MongoDB
Ensure your local MongoDB community server is running on default port `27017` (URI: `mongodb://127.0.0.1:27017`).

### 2. Start the Backend API (Port 3000)
```bash
cd backend
npm install
npm start
```

### 3. Start the Frontend (Port 5000)
```bash
cd frontend
npx serve -l 5000
```
Open **`http://localhost:5000`** in your browser.

---

## 🏛️ System Architecture (Interview Cheat-Sheet)

CampusMate uses a decoupled **Client-Server (Frontend/Backend) Architecture** for separation of concerns and database security.

```
                  ┌─────────────────────────────────────────┐
                  │          Frontend Client (Port 5000)    │
                  │   HTML5 / Glassmorphism CSS / Vanilla JS│
                  └────────────────────┬────────────────────┘
                                       │
                               HTTP JSON Requests
                                       │
                  ┌────────────────────▼────────────────────┐
                  │          Backend API Server (Port 3000) │
                  │          ExpressJS Server + Routers     │
                  └────────────────────┬────────────────────┘
                                       │
                                Mongoose Queries
                                       │
                  ┌────────────────────▼────────────────────┐
                  │            MongoDB (Local Database)     │
                  │          "campusmate_kgp" Collections   │
                  └─────────────────────────────────────────┘
```

### 1. Frontend (Presentation Layer)
* **Static Assets:** Clean HTML5 structures styled with a custom vanilla CSS design system (`style.css`) featuring custom CSS variables, glassmorphism card templates (`backdrop-filter`), and animated wave headers.
* **Controller Scripts (`frontend/js/`):** Discrete script files for each HTML page, keeping logic isolated and easy to read.
* **API Wrapper (`js/api.js`):** A centralized `fetch` client handling session recovery, authorization guard checks, and requests.

### 2. Backend (Application Layer)
* **Modular Router Pattern (`backend/routes/`):** Express routers are divided into dedicated resource files (e.g., `auth.js`, `tasks.js`, `timetable.js`, `mess.js`).
* **Express Server (`server.js`):** Boots the application, sets up JSON body parsing, configures CORS, connects Mongoose, and mounts routers.

### 3. Database (Data Persistence)
* **Mongoose ODM (`backend/models/`):** Data schemas defining properties, validation, and structures for database entities (Users, Tasks, Events, Timetables, etc.).

---

## 🔑 Technical Implementations & Interview Q&As

### Q1: How is user validation enforced?
* **Answer:** Client-side (`js/login.js`) and Server-side (`routes/auth.js`) use Regular Expressions to validate emails against official KGP suffixes. The registration is strictly limited to email addresses ending in `@kgpian.iitkgp.ac.in`.

### Q2: How does the Public vs Private task visibility work?
* **Answer:** The `Task` schema has a `visibility` field ('public' | 'private'). When fetching tasks, the backend dynamically constructs a Mongoose query:
  * Users receive all **Public** tasks + only their own **Private** tasks (`$or: [{ visibility: 'public' }, { owner: username }]`).

### Q3: How is the Mess Menu populated?
* **Answer:** The mess menu is mapped by `hallName` and `day`. When a student requests a menu, if MongoDB holds no records for that Hall, the backend auto-seeds the typical weekly IIT KGP meal cycle (Luchi Alur Dum, Chicken Kasa, Samosas, etc.) and saves it immediately, ensuring the database is never empty.

### Q4: How is the SGPA & CGPA math calculated?
* **Answer:** It uses IIT KGP's official letter-grade mapping: `EX=10`, `A=9`, `B=8`, `C=7`, `D=6`, `P=5`, `F=0`.
  * **SGPA Formula:** $\frac{\sum (\text{Course Credits} \times \text{Grade Points})}{\sum \text{Total Credits}}$
  * **CGPA Formula:** $\frac{\sum (\text{Semester SGPA} \times \text{Semester Credits})}{\sum \text{Total Cumulative Credits}}$
  * Inputs are cached in browser `localStorage` to persist across sessions/reloads.

### Q5: How did you solve the IPv6 conflict on Windows localhost?
* **Answer:** Modern Node versions attempt to resolve `localhost` via IPv6 (`::1`), which sometimes conflicts with MongoDB binding to IPv4 (`127.0.0.1`). I resolved this by binding the MongoDB connection URI and Express port explicitly to `127.0.0.1` to bypass DNS resolution delays.
