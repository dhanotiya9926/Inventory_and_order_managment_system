from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine

# Import all models
from app.models import User, Product, InventoryTransaction, Customer, Order, OrderItem

# Import routers
from app.routers import users
from app.routers import product, inventory, customer, order, auth

app = FastAPI(
    title="Inventory and Order Management System",
    description="Backend API for managing products, inventory, customers, and orders",
    version="1.1.0"
)

# Create database tables
Base.metadata.create_all(bind=engine)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://stockmaster-2ujw4d421-abhishek-30a5.vercel.app/"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(product.router)
app.include_router(inventory.router)
app.include_router(customer.router)
app.include_router(order.router)
app.include_router(auth.router)
app.include_router(users.router)


@app.get("/")
def home():
    return {
        "message": "Inventory Management System is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }