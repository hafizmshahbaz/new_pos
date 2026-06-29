from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from database import Base
import datetime

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    products = relationship("Product", back_populates="category")

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    sku = Column(String, unique=True)
    barcode = Column(String)
    category_id = Column(Integer, ForeignKey("categories.id"))
    purchase_price = Column(Float)
    sale_price = Column(Float)
    stock_quantity = Column(Integer)
    low_stock_alert = Column(Integer, default=5)
    description = Column(String)
    is_active = Column(Boolean, default=True)
    
    category = relationship("Category", back_populates="products")

class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    phone = Column(String, unique=True)
    email = Column(String)
    address = Column(String)
    balance = Column(Float, default=0.0)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String, unique=True)
    customer_name = Column(String, default="Walk-in")
    total_price = Column(Float)
    amount_paid = Column(Float)
    status = Column(String, default="Paid")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer)
    order = relationship("Order", back_populates="items")

class Settings(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True, index=True)
    business_name = Column(String, default="Mullah Jee")
    phone = Column(String)
    email = Column(String)
    currency_symbol = Column(String, default="Rs.")
    address = Column(String)
    tax_rate = Column(Float, default=0.0)
    low_stock_level = Column(Integer, default=5)
    receipt_footer = Column(String, default="Thank you for your business!")