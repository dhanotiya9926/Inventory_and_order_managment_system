from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product, InventoryTransaction, User
from app.schemas import StockUpdate
from app.core.security import require_admin, require_staff


router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"]
)


# =========================
# Add Stock - Admin Only
# =========================

@router.post("/{product_id}/add-stock")
def add_stock(
    product_id: int,
    stock: StockUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    product.quantity += stock.quantity

    transaction = InventoryTransaction(
        product_id=product.id,
        transaction_type="ADD",
        quantity=stock.quantity,
        reason="Stock added"
    )

    db.add(transaction)
    db.commit()
    db.refresh(product)

    return {
        "message": "Stock added successfully",
        "product_id": product.id,
        "current_stock": product.quantity
    }


# =========================
# Remove Stock - Staff/Admin
# =========================

@router.post("/{product_id}/remove-stock")
def remove_stock(
    product_id: int,
    stock: StockUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    if product.quantity < stock.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient stock"
        )

    product.quantity -= stock.quantity

    transaction = InventoryTransaction(
        product_id=product.id,
        transaction_type="REMOVE",
        quantity=stock.quantity,
        reason="Stock removed"
    )

    db.add(transaction)
    db.commit()
    db.refresh(product)

    return {
        "message": "Stock removed successfully",
        "product_id": product.id,
        "current_stock": product.quantity
    }


# =========================
# Low Stock Products - Staff/Admin
# =========================

@router.get("/low-stock")
def get_low_stock_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    products = db.query(Product).filter(
        Product.quantity <= 10
    ).all()

    return products


# =========================
# Inventory History - Admin Only
# =========================

@router.get("/history")
def get_inventory_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    history = db.query(InventoryTransaction).order_by(
        InventoryTransaction.id.desc()
    ).all()

    return history