from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from typing import List
import models, schemas, database
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DASHBOARD ENDPOINTS ---
@app.get("/dashboard/stats")
def get_stats(db: Session = Depends(database.get_db)):
    try:
        today = datetime.utcnow().date()
        # Scalar() agar None dega to hum 0 use karenge
        today_sales_query = db.query(func.sum(models.Order.total_price)).filter(cast(models.Order.created_at, Date) == today).scalar()
        today_sales = today_sales_query if today_sales_query else 0
        
        return {
            "today_sales": today_sales,
            "total_orders": db.query(models.Order).count(),
            "customers": db.query(models.Customer).count(),
            "low_stock": db.query(models.Product).filter(models.Product.stock_quantity <= 5).count()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- PRODUCT CRUD ---
@app.get("/products", response_model=List[schemas.Product])
def read_products(db: Session = Depends(database.get_db)):
    return db.query(models.Product).all()

@app.post("/products")
def create_product(product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    db_product = models.Product(**product.dict())
    db.add(db_product)
    db.commit()
    return db_product

# --- CATEGORY CRUD ---
@app.get("/categories", response_model=List[schemas.Category])
def read_categories(db: Session = Depends(database.get_db)):
    return db.query(models.Category).all()

@app.post("/categories")
def create_category(cat: schemas.CategoryBase, db: Session = Depends(database.get_db)):
    db_cat = models.Category(name=cat.name)
    db.add(db_cat)
    db.commit()
    return db_cat

# --- CUSTOMER CRUD ---
@app.get("/customers", response_model=List[schemas.Customer])
def read_customers(db: Session = Depends(database.get_db)):
    return db.query(models.Customer).all()

@app.post("/customers")
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(database.get_db)):
    db_cust = models.Customer(**customer.dict())
    db.add(db_cust)
    db.commit()
    return db_cust

# --- ORDER PLACEMENT ---
@app.post("/orders")
def place_order(order_data: schemas.OrderCreate, db: Session = Depends(database.get_db)):
    new_order = models.Order(
        order_number=f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}",
        total_price=order_data.total_price,
        customer_name=order_data.customer_name
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    for item in order_data.items:
        db_item = models.OrderItem(order_id=new_order.id, product_id=item.product_id, quantity=item.quantity)
        # Stock deduct
        prod = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if prod: prod.stock_quantity -= item.quantity
        db.add(db_item)
    
    db.commit()
    return {"message": "Order Placed", "id": new_order.id}

# --- SETTINGS ---
@app.get("/settings")
def get_settings(db: Session = Depends(database.get_db)):
    return db.query(models.Settings).first() or {"business_name": "Mullah Jee"}