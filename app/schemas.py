from pydantic import BaseModel, ConfigDict, Field, EmailStr, field_validator
from enum import Enum
import re


# =========================
# Product Schemas
# =========================

class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    price: float = Field(gt=0)
    quantity: int = Field(ge=0)
    category: str | None = Field(default=None, max_length=50)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Product name cannot be empty")

        return value


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    price: float | None = Field(default=None, gt=0)
    quantity: int | None = Field(default=None, ge=0)
    category: str | None = Field(default=None, max_length=50)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        if value is not None:
            value = value.strip()

            if not value:
                raise ValueError("Product name cannot be empty")

        return value


class ProductResponse(BaseModel):
    id: int
    name: str
    description: str | None
    price: float
    quantity: int
    category: str | None

    model_config = ConfigDict(from_attributes=True)


# =========================
# Inventory Schemas
# =========================

class StockUpdate(BaseModel):
    quantity: int = Field(gt=0)


# =========================
# Customer Schemas
# =========================

class CustomerCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=15)
    address: str | None = Field(default=None, max_length=300)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Customer name cannot be empty")

        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value):
        value = value.strip()

        if not re.fullmatch(r"[0-9]{10,15}", value):
            raise ValueError("Phone must contain 10 to 15 digits")

        return value


class CustomerResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    address: str | None

    model_config = ConfigDict(from_attributes=True)


# =========================
# Order Schemas
# =========================

class OrderItemCreate(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    customer_id: int = Field(gt=0)
    items: list[OrderItemCreate] = Field(min_length=1)

    @field_validator("items")
    @classmethod
    def validate_items(cls, items):
        product_ids = [item.product_id for item in items]

        if len(product_ids) != len(set(product_ids)):
            raise ValueError("Duplicate product IDs are not allowed")

        return items


class OrderStatus(str, Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# =========================
# User Management Schemas
# =========================

class UserRole(str, Enum):
    ADMIN = "admin"
    STAFF = "staff"


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: UserRole = UserRole.STAFF

    @field_validator("username")
    @classmethod
    def validate_username(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Username cannot be empty")

        return value


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_active: bool
    role: str

    model_config = ConfigDict(from_attributes=True)