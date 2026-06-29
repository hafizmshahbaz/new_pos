from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class CategoryBase(BaseModel):
    name: str

class Category(CategoryBase):
    id: int
    class Config: from_attributes = True

class ProductCreate(BaseModel):
    name: str
    sku: str
    barcode: Optional[str]
    category_id: Optional[int]
    purchase_price: float
    sale_price: float
    stock_quantity: int
    description: Optional[str]

class Product(ProductCreate):
    id: int
    class Config: from_attributes = True

class CustomerCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str]
    address: Optional[str]

class Customer(CustomerCreate):
    id: int
    balance: float
    class Config: from_attributes = True

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    total_price: float
    customer_name: Optional[str] = "Walk-in"

class Order(BaseModel):
    id: int
    order_number: str
    total_price: float
    created_at: datetime
    class Config: from_attributes = True

class SettingsUpdate(BaseModel):
    business_name: str
    phone: str
    email: str
    currency_symbol: str
    address: str
    tax_rate: float
    low_stock_level: int
    receipt_footer: str