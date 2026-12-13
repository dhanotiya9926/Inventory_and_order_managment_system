
from pydantic import ValidationError

from app.schemas import (
    ProductCreate,
    StockUpdate,
    CustomerCreate,
    OrderCreate,
    OrderItemCreate,
    UserCreate,
)


# =========================
# Product Validation
# =========================

def test_product_negative_price():
    try:
        ProductCreate(
            name="Shirt",
            price=-100,
            quantity=10,
            category="Clothing"
        )
        assert False, "Negative price should not be allowed"
    except ValidationError:
        assert True


def test_product_zero_price():
    try:
        ProductCreate(
            name="Shirt",
            price=0,
            quantity=10
        )
        assert False
    except ValidationError:
        assert True


def test_product_negative_quantity():
    try:
        ProductCreate(
            name="Shirt",
            price=100,
            quantity=-5
        )
        assert False
    except ValidationError:
        assert True


def test_product_empty_name():
    try:
        ProductCreate(
            name="   ",
            price=100,
            quantity=10
        )
        assert False
    except ValidationError:
        assert True


# =========================
# Stock Validation
# =========================

def test_stock_zero_quantity():
    try:
        StockUpdate(quantity=0)
        assert False
    except ValidationError:
        assert True


def test_stock_negative_quantity():
    try:
        StockUpdate(quantity=-5)
        assert False
    except ValidationError:
        assert True


# =========================
# Customer Validation
# =========================

def test_customer_invalid_email():
    try:
        CustomerCreate(
            name="Rahul",
            email="invalid-email",
            phone="9876543210"
        )
        assert False
    except ValidationError:
        assert True


def test_customer_invalid_phone():
    try:
        CustomerCreate(
            name="Rahul",
            email="rahul@gmail.com",
            phone="98abc43210"
        )
        assert False
    except ValidationError:
        assert True


# =========================
# Order Validation
# =========================

def test_order_empty_items():
    try:
        OrderCreate(
            customer_id=1,
            items=[]
        )
        assert False
    except ValidationError:
        assert True


def test_order_zero_quantity():
    try:
        OrderItemCreate(
            product_id=1,
            quantity=0
        )
        assert False
    except ValidationError:
        assert True


def test_order_duplicate_product_ids():
    try:
        OrderCreate(
            customer_id=1,
            items=[
                OrderItemCreate(product_id=1, quantity=2),
                OrderItemCreate(product_id=1, quantity=3),
            ]
        )
        assert False
    except ValidationError:
        assert True


# =========================
# User Validation
# =========================

def test_user_short_password():
    try:
        UserCreate(
            username="rahul",
            email="rahul@gmail.com",
            password="123"
        )
        assert False
    except ValidationError:
        assert True


def test_user_short_username():
    try:
        UserCreate(
            username="ab",
            email="rahul@gmail.com",
            password="password123"
        )
        assert False
    except ValidationError:
        assert True
