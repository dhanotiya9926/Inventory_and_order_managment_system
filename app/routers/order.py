from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    Customer,
    Product,
    Order,
    OrderItem,
    InventoryTransaction,
    User
)
from app.schemas import OrderCreate, OrderStatusUpdate, OrderStatus
from app.core.security import require_admin, require_staff


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


# =========================
# Place Order - Staff/Admin
# =========================

@router.post("/")
def place_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    try:
        customer = db.query(Customer).filter(
            Customer.id == order_data.customer_id
        ).first()

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        total_amount = 0
        order_items = []

        # Validate products and stock
        for item in order_data.items:

            product = db.query(Product).filter(
                Product.id == item.product_id
            ).first()

            if not product:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {item.product_id} not found"
                )

            if product.quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {product.name}"
                )

            subtotal = product.price * item.quantity
            total_amount += subtotal

            order_items.append({
                "product": product,
                "quantity": item.quantity,
                "unit_price": product.price,
                "subtotal": subtotal
            })

        # Create Order
        new_order = Order(
            customer_id=customer.id,
            total_amount=total_amount,
            status="PENDING"
        )

        db.add(new_order)
        db.flush()

        # Save items and reduce inventory
        for item in order_items:

            product = item["product"]
            quantity = item["quantity"]

            order_item = OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                quantity=quantity,
                unit_price=item["unit_price"],
                subtotal=item["subtotal"]
            )

            db.add(order_item)

            product.quantity -= quantity

            transaction = InventoryTransaction(
                product_id=product.id,
                transaction_type="REMOVE",
                quantity=quantity,
                reason=f"Order #{new_order.id} placed"
            )

            db.add(transaction)

        db.commit()
        db.refresh(new_order)

        return {
            "message": "Order placed successfully",
            "order_id": new_order.id,
            "customer_id": customer.id,
            "total_amount": total_amount,
            "status": new_order.status
        }

    except Exception:
        db.rollback()
        raise


# =========================
# Get All Orders - Staff/Admin
# =========================

@router.get("/")
def get_all_orders(
    customer_id: int | None = Query(default=None, gt=0),
    status: OrderStatus | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    query = db.query(Order)

    if customer_id is not None:
        query = query.filter(
            Order.customer_id == customer_id
        )

    if status is not None:
        query = query.filter(
            Order.status == status.value
        )

    orders = query.offset(skip).limit(limit).all()

    return orders


# =========================
# Get Order By ID - Staff/Admin
# =========================

@router.get("/{order_id}")
def get_order_by_id(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order


# =========================
# Get Order Details - Staff/Admin
# =========================

@router.get("/{order_id}/details")
def get_order_details(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    items = db.query(OrderItem).filter(
        OrderItem.order_id == order_id
    ).all()

    return {
        "order_id": order.id,
        "customer_id": order.customer_id,
        "total_amount": order.total_amount,
        "status": order.status,
        "created_at": order.created_at,
        "items": items
    }


# =========================
# Cancel Order - Staff/Admin
# =========================

@router.put("/{order_id}/cancel")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff)
):
    try:
        order = db.query(Order).filter(
            Order.id == order_id
        ).first()

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        if order.status not in ["PENDING", "CONFIRMED"]:
            raise HTTPException(
                status_code=400,
                detail=f"Order with status {order.status} cannot be cancelled"
            )

        items = db.query(OrderItem).filter(
            OrderItem.order_id == order_id
        ).all()

        # Restore stock
        for item in items:

            product = db.query(Product).filter(
                Product.id == item.product_id
            ).first()

            if product:
                product.quantity += item.quantity

                transaction = InventoryTransaction(
                    product_id=product.id,
                    transaction_type="ADD",
                    quantity=item.quantity,
                    reason=f"Order #{order.id} cancelled"
                )

                db.add(transaction)

        order.status = "CANCELLED"

        db.commit()
        db.refresh(order)

        return {
            "message": "Order cancelled successfully",
            "order_id": order.id,
            "status": order.status
        }

    except Exception:
        db.rollback()
        raise


# =========================
# Update Order Status - Admin Only
# =========================

@router.put("/{order_id}/status")
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    allowed_transitions = {
        "PENDING": ["CONFIRMED", "CANCELLED"],
        "CONFIRMED": ["SHIPPED", "CANCELLED"],
        "SHIPPED": ["DELIVERED"],
        "DELIVERED": [],
        "CANCELLED": []
    }

    new_status = status_data.status.value

    if new_status not in allowed_transitions[order.status]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot change status from {order.status} to {new_status}"
        )

    order.status = new_status

    db.commit()
    db.refresh(order)

    return {
        "message": "Order status updated successfully",
        "order_id": order.id,
        "status": order.status
    }