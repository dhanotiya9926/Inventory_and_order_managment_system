# Inventory & Order Management System

A RESTful backend application built with FastAPI and PostgreSQL to manage products, inventory, customers, and orders with authentication and role-based access control.

## Project Overview

The Inventory & Order Management System provides APIs to manage product information, maintain stock levels, handle customer records, and process orders efficiently.

The application includes JWT-based authentication and role-based authorization to control access to protected operations.

## Features

### Product Management
- Create new products
- Retrieve all products
- Retrieve product by ID
- Update product details
- Delete products
- Search and pagination support

### Inventory Management
- Add stock to products
- Remove stock from products
- Prevent stock removal when inventory is insufficient
- View low-stock products
- Maintain inventory transaction history

### Customer Management
- Create customers
- Retrieve customer details
- Search customers
- Update customer information
- Delete customers

### Order Management
- Place customer orders
- Add multiple products to an order
- Automatically calculate order total
- Automatically reduce inventory when an order is placed
- View order details
- Cancel orders and restore stock
- Update order status
- Validate product availability and stock

### Authentication & Authorization
- User registration
- User login
- JWT access tokens
- Password hashing
- Role-based access control

### User Roles

| Role | Permissions |
|---|---|
| Admin | Manage products, inventory, customers, and order status |
| Staff | View products, manage customers and orders, remove stock |

## Tech Stack

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic
- Alembic
- JWT Authentication
- Passlib / Bcrypt
- Pytest
- Uvicorn

## Project Structure

```text
inventory-order-management-system/
│
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   │
│   ├── schemas.py
│   │
│   ├── core/
│   │   └── security.py
│   │
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── product.py
│   │   ├── inventory.py
│   │   ├── customer.py
│   │   ├── order.py
│   │   └── auth.py
│   │
│   └── services/
│       └── __init__.py
│
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   ├── test_product.py
│   ├── test_customer.py
│   ├── test_inventory.py
│   ├── test_order.py
│   ├── test_auth.py
│   └── test_validation.py
│
├── migrations/
├── .env
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd inventory-order-management-system
```

### 2. Create Virtual Environment

```bash
python -m venv virtual
```

### 3. Activate Virtual Environment

Windows PowerShell:

```bash
.\virtual\Scripts\Activate.ps1
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create a `.env` file in the root directory.

```env
DATABASE_URL=postgresql://username:password@localhost:5432/inventory_db
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Replace the database credentials with your own values.

**Never upload your `.env` file or real credentials to GitHub.**

### 6. Run Database Migrations

```bash
alembic upgrade head
```

### 7. Start the Application

```bash
uvicorn app.main:app --reload
```

## API Documentation

After starting the application, access the interactive Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

Alternative documentation:

```text
http://127.0.0.1:8000/redoc
```

## Testing

Run the complete automated test suite:

```bash
pytest -v
```

The tests cover product, customer, inventory, order, authentication, and input validation functionality.

## Security

- JWT-based authentication
- Role-based authorization
- Password hashing
- Input validation using Pydantic
- Protected API endpoints
- Environment-based configuration

## Future Improvements

- React-based frontend dashboard
- Email notifications for order updates
- Advanced inventory analytics
- Docker containerization
- Cloud deployment
- API rate limiting
- Logging and monitoring

## Author

MCA Student | Python Backend Developer

## License

This project is developed for educational and portfolio purposes.