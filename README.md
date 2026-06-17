# CodSoft Internship Projects

Welcome to my **CodSoft** repository! This repository contains my projects completed during the internship. Below is an overview of the projects, their folder structures, and instructions on how to run them locally.

---

## 📁 Repository Structure

- **[ecommerce/](./ecommerce)**: A full-stack E-commerce Web Application (Commerce Studio).
- **[project-management/](./project-management)**: A collaborative Project Management Tool with a frontend dashboard and backend SQLite server.

---

## 🚀 Projects Overview

### 1. Commerce Studio (E-commerce App)
A robust and beautiful full-stack e-commerce store with product search, filtering, shopping cart functionality, user authentication, and checkout simulation.

* **Frontend**: React, Vite, CSS, React Router, Context API
* **Backend**: Node.js, Express.js, JWT Authentication, MongoDB (Mongoose)
* **Key Features**:
  - Full user authentication (Register, Login, JWT tokens)
  - Interactive product listing with category, price, and search filters
  - State-managed shopping cart
  - Checkout flow with address validation and demo payment processing

#### How to Run:
```bash
cd ecommerce
# Install dependencies for both client & server
npm install

# Run frontend (http://localhost:5173) and backend (http://localhost:5000)
npm run dev
```
*(Check out the [ecommerce/README.md](./ecommerce/README.md) for more details and database seeding instructions).*

---

### 2. Project Management Tool
A dynamic project board application that lets teams track projects, tasks, user assignments, and deadlines in a kanban-style flow.

* **Frontend**: React (Vite), CSS, React Icons
* **Backend**: Node.js, Express.js, SQLite3 (database.sqlite)
* **Key Features**:
  - Drag-and-drop or status-update kanban task boards
  - Project statistics dashboard with active tasks, users, and progress charts
  - Task creation, modification, and user assigning
  - Clean calendar and team directory views

#### How to Run:
```bash
# Start backend server
cd project-management/backend
npm install
npm start

# Start frontend development server (in a separate terminal)
cd project-management/frontend
npm install
npm run dev
```

---

## 🛠️ Requirements & Tech Stack

* **Node.js**: v18+ recommended
* **Database**: MongoDB (for E-commerce), SQLite (for Project Management)
* **Package Manager**: npm