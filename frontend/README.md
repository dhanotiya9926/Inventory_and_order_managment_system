# 📦 StockMaster – Inventory & Order Management System

A full-stack Inventory and Order Management System built to manage products, stock levels, customers, and orders efficiently with secure role-based access control.

## 🚀 Features

- Secure JWT-based Authentication
- Admin and Staff Role-Based Access Control
- Product Management (Add, Update, Delete, View)
- Inventory and Stock Management
- Customer Management
- Order Placement and Management
- Order Cancellation and Status Updates
- Dashboard with Business Analytics
- Low Stock Monitoring
- Search, Filtering, and Pagination
- User Management (Admin Only)
- RESTful API Architecture

## 🛠️ Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- JWT Authentication
- Pydantic

### Frontend
- React.js
- Vite
- Axios
- CSS

### Tools
- Git
- GitHub
- VS Code
- Swagger UI
- Pytest

## 👥 User Roles

### Admin
- Manage Products
- Manage Inventory
- Manage Customers
- Manage Orders
- Create and Manage Staff Accounts
- Access Dashboard Analytics

### Staff
- View Products
- Perform permitted Inventory Operations
- Manage Customers
- Create and Manage Orders

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd inventory-order-managment-system
```

### 2. Backend Setup

```bash
python -m venv venv
```

Activate virtual environment:

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your `.env` file with database and JWT settings.

Run backend:

```bash
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 🔐 Security

- JWT-based Authentication
- Password Hashing
- Role-Based Authorization
- Protected API Endpoints

## 📌 Project Purpose

This project demonstrates full-stack application development, REST API design, database management, authentication, authorization, and inventory workflow automation.

## 👨‍💻 Developer

MCA Student | Python Backend Developer