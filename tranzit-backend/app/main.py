from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
import random
import string
import httpx

app = FastAPI(title="TRANZIT Personal Shopping API")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

EXCHANGE_RATE_CACHE: dict = {"rate": 5.15, "updated_at": None}

ADMIN_USERS: dict = {
    "carlos": {"password": "tranzit2024", "name": "Carlos Eduardo", "role": "admin"},
    "irma": {"password": "tranzit2024", "name": "Irma", "role": "admin"},
    "maria": {"password": "tranzit2024", "name": "Maria Eduarda", "role": "support"},
}

SERVICE_FEE_PERCENT = 15
IMPORT_TAX_PERCENT = 60
ICMS_PERCENT = 17

PRODUCTS: list[dict] = [
    {"id": 1, "name": "iPhone 15 Pro Max 256GB", "category": "eletronicos", "price_usd": 1199.00, "image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400", "description": "Apple iPhone 15 Pro Max com chip A17 Pro", "weight_kg": 0.221, "popular": True},
    {"id": 2, "name": "MacBook Air M3 15pol", "category": "eletronicos", "price_usd": 1299.00, "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400", "description": "MacBook Air com chip M3, 8GB RAM, 256GB SSD", "weight_kg": 1.51, "popular": True},
    {"id": 3, "name": "AirPods Pro 2a Geracao", "category": "eletronicos", "price_usd": 249.00, "image": "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400", "description": "AirPods Pro com cancelamento ativo de ruido e USB-C", "weight_kg": 0.051, "popular": True},
    {"id": 4, "name": "iPad Air M2 11pol", "category": "eletronicos", "price_usd": 599.00, "image": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400", "description": "iPad Air com chip M2, tela Liquid Retina", "weight_kg": 0.462, "popular": False},
    {"id": 5, "name": "Apple Watch Series 9", "category": "eletronicos", "price_usd": 399.00, "image": "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=400", "description": "Apple Watch Series 9 com chip S9", "weight_kg": 0.039, "popular": False},
    {"id": 6, "name": "PlayStation 5 Slim", "category": "eletronicos", "price_usd": 449.99, "image": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400", "description": "Console PS5 Slim com SSD de 1TB", "weight_kg": 3.2, "popular": True},
    {"id": 7, "name": "Kit Sephora Favorites", "category": "cosmeticos", "price_usd": 79.00, "image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", "description": "Kit exclusivo Sephora com mini produtos premium", "weight_kg": 0.5, "popular": True},
    {"id": 8, "name": "Perfume Chanel No5 100ml", "category": "cosmeticos", "price_usd": 150.00, "image": "https://images.unsplash.com/photo-1541643600914-78b084683601?w=400", "description": "Perfume Chanel No5 Eau de Parfum 100ml", "weight_kg": 0.35, "popular": True},
    {"id": 9, "name": "Dyson Airwrap Complete", "category": "cosmeticos", "price_usd": 599.99, "image": "https://images.unsplash.com/photo-1522338242992-e1a54571a17a?w=400", "description": "Modelador Dyson Airwrap com tecnologia de ar", "weight_kg": 0.77, "popular": True},
    {"id": 10, "name": "Kit Skincare The Ordinary", "category": "cosmeticos", "price_usd": 45.00, "image": "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400", "description": "Kit The Ordinary com Niacinamide e Retinol", "weight_kg": 0.3, "popular": False},
    {"id": 11, "name": "MAC Studio Fix Powder", "category": "cosmeticos", "price_usd": 38.00, "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400", "description": "Base em po MAC Studio Fix FPS 15", "weight_kg": 0.15, "popular": False},
    {"id": 12, "name": "Whey Protein Gold Standard 2lb", "category": "suplementos", "price_usd": 39.99, "image": "https://images.unsplash.com/photo-1593095948071-474c5cc2c129?w=400", "description": "Optimum Nutrition Gold Standard 100% Whey", "weight_kg": 0.91, "popular": True},
    {"id": 13, "name": "Creatina Monohidratada 300g", "category": "suplementos", "price_usd": 29.99, "image": "https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=400", "description": "Creatina pura MuscleTech 300g", "weight_kg": 0.35, "popular": True},
    {"id": 14, "name": "Vitamina D3 5000 IU 360caps", "category": "suplementos", "price_usd": 18.99, "image": "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=400", "description": "NOW Foods Vitamina D3 5000 IU 360 capsulas", "weight_kg": 0.2, "popular": False},
    {"id": 15, "name": "Omega 3 Fish Oil 200caps", "category": "suplementos", "price_usd": 24.99, "image": "https://images.unsplash.com/photo-1577401239170-897942555fb3?w=400", "description": "Nature Made Omega 3 1200mg", "weight_kg": 0.45, "popular": False},
    {"id": 16, "name": "Pre-Treino C4 Original", "category": "suplementos", "price_usd": 34.99, "image": "https://images.unsplash.com/photo-1594381898411-846e7d28f479?w=400", "description": "Cellucor C4 Original pre-treino", "weight_kg": 0.39, "popular": True},
    {"id": 17, "name": "Nike Air Max 90", "category": "moda", "price_usd": 130.00, "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", "description": "Tenis Nike Air Max 90 classico", "weight_kg": 0.35, "popular": True},
    {"id": 18, "name": "Stanley Quencher 40oz", "category": "casa", "price_usd": 45.00, "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400", "description": "Garrafa termica Stanley 40oz", "weight_kg": 0.45, "popular": True},
]

ORDERS: list[dict] = [
    {"id": 1, "tracking_code": "TRZ-2024-ABC123", "customer_name": "Joao Silva", "customer_phone": "+5511999998888", "customer_cep": "01310-100", "products": [{"name": "iPhone 15 Pro Max 256GB", "price_usd": 1199.00, "quantity": 1}], "total_usd": 1199.00, "total_brl": 8900.00, "service_fee": 179.85, "shipping_cost": 85.00, "import_tax": 719.40, "status": "entregue", "created_at": (datetime.now() - timedelta(days=15)).isoformat(), "updated_at": (datetime.now() - timedelta(days=2)).isoformat()},
    {"id": 2, "tracking_code": "TRZ-2024-DEF456", "customer_name": "Maria Oliveira", "customer_phone": "+5521988887777", "customer_cep": "22041-080", "products": [{"name": "Kit Sephora Favorites", "price_usd": 79.00, "quantity": 2}], "total_usd": 158.00, "total_brl": 1280.00, "service_fee": 23.70, "shipping_cost": 45.00, "import_tax": 94.80, "status": "despachado", "created_at": (datetime.now() - timedelta(days=5)).isoformat(), "updated_at": (datetime.now() - timedelta(days=1)).isoformat()},
    {"id": 3, "tracking_code": "TRZ-2024-GHI789", "customer_name": "Pedro Santos", "customer_phone": "+5531977776666", "customer_cep": "30130-000", "products": [{"name": "Whey Protein Gold Standard 2lb", "price_usd": 39.99, "quantity": 3}, {"name": "Creatina Monohidratada 300g", "price_usd": 29.99, "quantity": 2}], "total_usd": 179.95, "total_brl": 1450.00, "service_fee": 27.00, "shipping_cost": 65.00, "import_tax": 107.97, "status": "comprado", "created_at": (datetime.now() - timedelta(days=2)).isoformat(), "updated_at": datetime.now().isoformat()},
    {"id": 4, "tracking_code": "TRZ-2024-JKL012", "customer_name": "Ana Costa", "customer_phone": "+5541966665555", "customer_cep": "80010-000", "products": [{"name": "MacBook Air M3 15pol", "price_usd": 1299.00, "quantity": 1}], "total_usd": 1299.00, "total_brl": 9650.00, "service_fee": 194.85, "shipping_cost": 120.00, "import_tax": 779.40, "status": "aguardando_compra", "created_at": datetime.now().isoformat(), "updated_at": datetime.now().isoformat()},
]

ORDER_ID_COUNTER = 5


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_cep: str
    products: list[dict]
    total_usd: float
    total_brl: float
    service_fee: float
    shipping_cost: float
    import_tax: float

class OrderStatusUpdate(BaseModel):
    status: str

class AdminLogin(BaseModel):
    username: str
    password: str

class CalculatorRequest(BaseModel):
    price_usd: float
    weight_kg: float = 0.5
    cep: str = ""


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


@app.get("/api/exchange-rate")
async def get_exchange_rate():
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("https://economia.awesomeapi.com.br/json/last/USD-BRL", timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                rate = float(data["USDBRL"]["bid"])
                EXCHANGE_RATE_CACHE["rate"] = rate
                EXCHANGE_RATE_CACHE["updated_at"] = datetime.now().isoformat()
                return {"rate": rate, "updated_at": EXCHANGE_RATE_CACHE["updated_at"]}
    except Exception:
        pass
    return {"rate": EXCHANGE_RATE_CACHE["rate"], "updated_at": EXCHANGE_RATE_CACHE.get("updated_at")}


@app.get("/api/products")
async def list_products(
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    popular: Optional[bool] = None,
    search: Optional[str] = None,
):
    filtered = PRODUCTS[:]
    if category:
        filtered = [p for p in filtered if p["category"] == category]
    if min_price is not None:
        filtered = [p for p in filtered if p["price_usd"] >= min_price]
    if max_price is not None:
        filtered = [p for p in filtered if p["price_usd"] <= max_price]
    if popular is not None:
        filtered = [p for p in filtered if p["popular"] == popular]
    if search:
        sl = search.lower()
        filtered = [p for p in filtered if sl in p["name"].lower() or sl in p["description"].lower()]
    return {"products": filtered, "total": len(filtered)}


@app.get("/api/products/{product_id}")
async def get_product(product_id: int):
    for p in PRODUCTS:
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Product not found")


@app.post("/api/calculator")
async def calculate_costs(req: CalculatorRequest):
    rate_data = await get_exchange_rate()
    rate = rate_data["rate"]
    price_usd = req.price_usd
    weight_kg = req.weight_kg
    service_fee_usd = price_usd * (SERVICE_FEE_PERCENT / 100)
    shipping_usd = max(35.0, weight_kg * 20.0)
    import_tax_usd = 0.0
    if price_usd > 50:
        import_tax_usd = price_usd * (IMPORT_TAX_PERCENT / 100)
    icms_usd = (price_usd + import_tax_usd) * (ICMS_PERCENT / 100)
    total_usd = price_usd + service_fee_usd + shipping_usd + import_tax_usd + icms_usd
    return {
        "price_usd": round(price_usd, 2),
        "service_fee_usd": round(service_fee_usd, 2),
        "service_fee_percent": SERVICE_FEE_PERCENT,
        "shipping_usd": round(shipping_usd, 2),
        "import_tax_usd": round(import_tax_usd, 2),
        "import_tax_percent": IMPORT_TAX_PERCENT,
        "icms_usd": round(icms_usd, 2),
        "icms_percent": ICMS_PERCENT,
        "total_usd": round(total_usd, 2),
        "exchange_rate": rate,
        "price_brl": round(price_usd * rate, 2),
        "service_fee_brl": round(service_fee_usd * rate, 2),
        "shipping_brl": round(shipping_usd * rate, 2),
        "import_tax_brl": round(import_tax_usd * rate, 2),
        "icms_brl": round(icms_usd * rate, 2),
        "total_brl": round(total_usd * rate, 2),
    }


def generate_tracking_code() -> str:
    chars = string.ascii_uppercase + string.digits
    suffix = "".join(random.choices(chars, k=6))
    return f"TRZ-2024-{suffix}"


@app.post("/api/orders")
async def create_order(order: OrderCreate):
    global ORDER_ID_COUNTER
    new_order = {
        "id": ORDER_ID_COUNTER,
        "tracking_code": generate_tracking_code(),
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "customer_cep": order.customer_cep,
        "products": order.products,
        "total_usd": order.total_usd,
        "total_brl": order.total_brl,
        "service_fee": order.service_fee,
        "shipping_cost": order.shipping_cost,
        "import_tax": order.import_tax,
        "status": "aguardando_compra",
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
    }
    ORDERS.append(new_order)
    ORDER_ID_COUNTER += 1
    return new_order


@app.get("/api/orders")
async def list_orders(status: Optional[str] = None):
    filtered = ORDERS[:]
    if status:
        filtered = [o for o in filtered if o["status"] == status]
    return {"orders": sorted(filtered, key=lambda x: x["created_at"], reverse=True), "total": len(filtered)}


@app.get("/api/orders/{tracking_code}")
async def get_order(tracking_code: str):
    for o in ORDERS:
        if o["tracking_code"] == tracking_code:
            return o
    raise HTTPException(status_code=404, detail="Order not found")


@app.patch("/api/orders/{order_id}/status")
async def update_order_status(order_id: int, update: OrderStatusUpdate):
    valid_statuses = ["aguardando_compra", "comprado", "despachado", "entregue", "cancelado"]
    if update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    for o in ORDERS:
        if o["id"] == order_id:
            o["status"] = update.status
            o["updated_at"] = datetime.now().isoformat()
            return o
    raise HTTPException(status_code=404, detail="Order not found")


@app.post("/api/admin/login")
async def admin_login(login: AdminLogin):
    user = ADMIN_USERS.get(login.username)
    if not user or user["password"] != login.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "username": login.username,
        "name": user["name"],
        "role": user["role"],
        "token": f"tranzit-token-{login.username}-2024",
    }


@app.get("/api/admin/stats")
async def admin_stats(period: str = "all"):
    now = datetime.now()
    filtered_orders = ORDERS[:]
    if period == "day":
        cutoff = now - timedelta(days=1)
        filtered_orders = [o for o in ORDERS if datetime.fromisoformat(o["created_at"]) >= cutoff]
    elif period == "week":
        cutoff = now - timedelta(weeks=1)
        filtered_orders = [o for o in ORDERS if datetime.fromisoformat(o["created_at"]) >= cutoff]
    elif period == "month":
        cutoff = now - timedelta(days=30)
        filtered_orders = [o for o in ORDERS if datetime.fromisoformat(o["created_at"]) >= cutoff]
    total_revenue_usd = sum(o["total_usd"] for o in filtered_orders)
    total_revenue_brl = sum(o["total_brl"] for o in filtered_orders)
    total_fees = sum(o["service_fee"] for o in filtered_orders)
    status_counts: dict[str, int] = {}
    for o in filtered_orders:
        status_counts[o["status"]] = status_counts.get(o["status"], 0) + 1
    category_revenue: dict[str, float] = {"eletronicos": 0, "cosmeticos": 0, "suplementos": 0}
    for o in filtered_orders:
        for p in o["products"]:
            nl = p["name"].lower()
            if any(k in nl for k in ["iphone", "macbook", "airpod", "ipad", "watch", "playstation", "nike", "stanley"]):
                category_revenue["eletronicos"] += p["price_usd"] * p.get("quantity", 1)
            elif any(k in nl for k in ["sephora", "chanel", "dyson", "ordinary", "mac"]):
                category_revenue["cosmeticos"] += p["price_usd"] * p.get("quantity", 1)
            else:
                category_revenue["suplementos"] += p["price_usd"] * p.get("quantity", 1)
    return {
        "total_orders": len(filtered_orders),
        "total_revenue_usd": round(total_revenue_usd, 2),
        "total_revenue_brl": round(total_revenue_brl, 2),
        "total_fees_earned": round(total_fees, 2),
        "status_counts": status_counts,
        "category_revenue": category_revenue,
        "period": period,
    }
