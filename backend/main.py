from fastapi import FastAPI, Depends, HTTPException, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from pydantic import BaseModel
from typing import Optional
from datetime import date, timedelta, datetime, timezone
import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")

if not SUPABASE_URL or not SUPABASE_ANON_KEY or "여기에" in SUPABASE_ANON_KEY:
    raise RuntimeError(".env 에 SUPABASE_URL 과 SUPABASE_ANON_KEY 를 채워 주세요")

app = FastAPI(title="장보기 ToDo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── 사용자 JWT로 Supabase 클라이언트 생성 (RLS 적용) ─────────────

def get_db(authorization: str = Header(...)) -> Client:
    """사용자 JWT를 그대로 Supabase에 전달 → RLS가 user_id 기준으로 필터링."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Authorization: Bearer <token> 형식이어야 합니다")
    token = authorization.split(" ", 1)[1].strip()
    client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    client.postgrest.auth(token)   # service_role 키 없이 사용자 토큰으로만 호출
    return client


# ── 인증 ──────────────────────────────────────────────────────────

class AuthBody(BaseModel):
    email: str
    password: str

class RefreshBody(BaseModel):
    refresh_token: str


@app.post("/auth/signup")
def signup(body: AuthBody):
    client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    try:
        res = client.auth.sign_up({"email": body.email, "password": body.password})
        session = res.session
        return {
            "access_token": session.access_token if session else None,
            "refresh_token": session.refresh_token if session else None,
            "user_id": str(res.user.id),
            "email": res.user.email,
        }
    except Exception as e:
        raise HTTPException(400, str(e))


@app.post("/auth/login")
def login(body: AuthBody):
    client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    try:
        res = client.auth.sign_in_with_password({"email": body.email, "password": body.password})
        return {
            "access_token": res.session.access_token,
            "refresh_token": res.session.refresh_token,
            "user_id": str(res.user.id),
            "email": res.user.email,
        }
    except Exception:
        raise HTTPException(401, "이메일 또는 비밀번호가 올바르지 않습니다")


@app.post("/auth/refresh")
def refresh_token(body: RefreshBody):
    client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    try:
        res = client.auth.refresh_session(body.refresh_token)
        return {
            "access_token": res.session.access_token,
            "refresh_token": res.session.refresh_token,
        }
    except Exception:
        raise HTTPException(401, "토큰 갱신 실패 — 다시 로그인해 주세요")


# ── 장보기 품목 CRUD ──────────────────────────────────────────────

class ItemCreate(BaseModel):
    name: str
    category: str = "기타"
    quantity: str = "1개"
    due_date: Optional[str] = None
    expiry_date: Optional[str] = None
    expiry_reminder_days: int = 7
    price: Optional[float] = None
    store: Optional[str] = None
    notes: Optional[str] = None


class ItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[str] = None
    due_date: Optional[str] = None
    expiry_date: Optional[str] = None
    expiry_reminder_days: Optional[int] = None
    price: Optional[float] = None
    store: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None


@app.get("/items")
def get_items(
    category: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Client = Depends(get_db),
):
    q = db.table("shopping_items").select("*")
    if category and category != "전체":
        q = q.eq("category", category)
    if status and status != "all":
        q = q.eq("status", status)
    if search:
        q = q.ilike("name", f"%{search}%")
    res = q.order("created_at", desc=True).execute()
    return res.data


@app.post("/items", status_code=201)
def create_item(body: ItemCreate, db: Client = Depends(get_db)):
    res = db.table("shopping_items").insert(body.model_dump()).execute()
    return res.data[0]


@app.put("/items/{item_id}")
def update_item(item_id: str, body: ItemUpdate, db: Client = Depends(get_db)):
    data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(400, "변경할 필드가 없습니다")
    res = db.table("shopping_items").update(data).eq("id", item_id).execute()
    if not res.data:
        raise HTTPException(404, "Item not found")
    return res.data[0]


@app.delete("/items/{item_id}", status_code=204)
def delete_item(item_id: str, db: Client = Depends(get_db)):
    db.table("shopping_items").delete().eq("id", item_id).execute()


@app.post("/items/{item_id}/purchase")
def purchase_item(
    item_id: str,
    purchase_type: str = Query("offline"),
    db: Client = Depends(get_db),
):
    now = datetime.now(timezone.utc).isoformat()
    item_res = db.table("shopping_items").update({
        "status": "purchased",
        "purchase_type": purchase_type,
        "purchased_at": now,
    }).eq("id", item_id).execute()

    if not item_res.data:
        raise HTTPException(404, "Item not found")

    item = item_res.data[0]
    db.table("purchase_history").insert({
        "item_name": item["name"],
        "category": item.get("category"),
        "purchased_at": now,
        "expiry_date": item.get("expiry_date"),
        "price": item.get("price"),
        "store": item.get("store"),
        "notes": item.get("notes"),
    }).execute()

    return item


# ── 카테고리 ──────────────────────────────────────────────────────

@app.get("/categories")
def get_categories(db: Client = Depends(get_db)):
    res = db.table("shopping_items").select("category").execute()
    cats = list({r["category"] for r in res.data if r.get("category")})
    return sorted(cats)


# ── 구매 기록 ─────────────────────────────────────────────────────

@app.get("/history")
def get_history(db: Client = Depends(get_db)):
    res = db.table("purchase_history").select("*").order("purchased_at", desc=True).execute()
    return res.data


@app.put("/history/{history_id}/mark-used")
def mark_used(
    history_id: str,
    is_fully_used: bool = Query(True),
    db: Client = Depends(get_db),
):
    res = db.table("purchase_history").update({"is_fully_used": is_fully_used}).eq("id", history_id).execute()
    if not res.data:
        raise HTTPException(404, "History not found")
    return res.data[0]


@app.get("/history/check/{item_name}")
def check_history(item_name: str, db: Client = Depends(get_db)):
    res = (
        db.table("purchase_history")
        .select("*")
        .ilike("item_name", item_name)
        .order("purchased_at", desc=True)
        .limit(1)
        .execute()
    )
    if not res.data:
        return {"has_history": False, "item_name": item_name}
    record = res.data[0]
    return {
        "has_history": True,
        "item_name": record["item_name"],
        "is_fully_used": record["is_fully_used"],
        "last_purchased": record["purchased_at"],
    }


# ── 유통기한 알림 ──────────────────────────────────────────────────

@app.get("/expiry/alerts")
def expiry_alerts(days: int = 14, db: Client = Depends(get_db)):
    cutoff = (date.today() + timedelta(days=days)).isoformat()
    res = (
        db.table("shopping_items")
        .select("*")
        .not_.is_("expiry_date", "null")
        .lte("expiry_date", cutoff)
        .eq("status", "pending")
        .execute()
    )
    result = []
    for item in res.data:
        d = date.fromisoformat(item["expiry_date"])
        result.append({**item, "days_until": (d - date.today()).days})
    return sorted(result, key=lambda x: x["days_until"])
