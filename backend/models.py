from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Text
from sqlalchemy.sql import func
from database import Base


class ShoppingItem(Base):
    __tablename__ = "shopping_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, default="기타")
    quantity = Column(String, default="1개")
    status = Column(String, default="pending")       # pending | purchased
    purchase_type = Column(String, nullable=True)    # online | offline
    due_date = Column(String, nullable=True)         # 구매 마감일 YYYY-MM-DD
    expiry_date = Column(String, nullable=True)      # 유통기한 YYYY-MM-DD
    expiry_reminder_days = Column(Integer, default=7)
    price = Column(Float, nullable=True)
    store = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    purchased_at = Column(DateTime(timezone=True), nullable=True)


class PurchaseHistory(Base):
    __tablename__ = "purchase_history"

    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String, nullable=False)
    category = Column(String, nullable=True)
    purchased_at = Column(DateTime(timezone=True), server_default=func.now())
    is_fully_used = Column(Boolean, default=False)
    expiry_date = Column(String, nullable=True)
    price = Column(Float, nullable=True)
    store = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
