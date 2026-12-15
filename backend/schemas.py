from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class ShoppingItemBase(BaseModel):
    name: str
    category: str = "기타"
    quantity: str = "1개"
    purchase_type: Optional[str] = None
    due_date: Optional[str] = None
    expiry_date: Optional[str] = None
    expiry_reminder_days: int = 7
    price: Optional[float] = None
    store: Optional[str] = None
    notes: Optional[str] = None


class ShoppingItemCreate(ShoppingItemBase):
    pass


class ShoppingItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[str] = None
    status: Optional[str] = None
    purchase_type: Optional[str] = None
    due_date: Optional[str] = None
    expiry_date: Optional[str] = None
    expiry_reminder_days: Optional[int] = None
    price: Optional[float] = None
    store: Optional[str] = None
    notes: Optional[str] = None
    purchased_at: Optional[datetime] = None


class ShoppingItem(ShoppingItemBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime
    purchased_at: Optional[datetime] = None


class PurchaseHistoryBase(BaseModel):
    item_name: str
    category: Optional[str] = None
    is_fully_used: bool = False
    expiry_date: Optional[str] = None
    price: Optional[float] = None
    store: Optional[str] = None
    notes: Optional[str] = None


class PurchaseHistoryCreate(PurchaseHistoryBase):
    pass


class PurchaseHistory(PurchaseHistoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    purchased_at: datetime


class HistoryCheckResult(BaseModel):
    item_name: str
    has_history: bool
    last_purchase: Optional[PurchaseHistory] = None
    is_fully_used: Optional[bool] = None
    should_add: bool
