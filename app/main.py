from fastapi import FastAPI

from app.routers import product, inventory, customer, order,auth


app = FastAPI(
    title="Inventory and Order Management System",
    description="Backend API for managing products, inventory, customers, and orders",
    version="1.1.0"
)


# Register Routers
app.include_router(product.router)
app.include_router(inventory.router)
app.include_router(customer.router)
app.include_router(order.router)
app.include_router(auth.router)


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