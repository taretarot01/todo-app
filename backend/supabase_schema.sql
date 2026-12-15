-- ============================================================
-- 장보기 ToDo - Supabase Schema
-- Supabase 대시보드 → SQL Editor 에서 실행하세요
-- ============================================================

-- 1. shopping_items 테이블
CREATE TABLE public.shopping_items (
  id                   UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id              UUID        NOT NULL DEFAULT auth.uid(),
  name                 TEXT        NOT NULL,
  category             TEXT        NOT NULL DEFAULT '기타',
  quantity             TEXT        DEFAULT '1개',
  status               TEXT        NOT NULL DEFAULT 'pending'
                         CHECK (status IN ('pending', 'purchased')),
  purchase_type        TEXT,
  due_date             DATE,
  expiry_date          DATE,
  expiry_reminder_days INTEGER     DEFAULT 7,
  price                NUMERIC(10, 2),
  store                TEXT,
  notes                TEXT,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  purchased_at         TIMESTAMPTZ
);

ALTER TABLE public.shopping_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own_items_select" ON public.shopping_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "own_items_insert" ON public.shopping_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "own_items_update" ON public.shopping_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "own_items_delete" ON public.shopping_items
  FOR DELETE USING (auth.uid() = user_id);

-- 2. purchase_history 테이블
CREATE TABLE public.purchase_history (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID        NOT NULL DEFAULT auth.uid(),
  item_name     TEXT        NOT NULL,
  category      TEXT,
  purchased_at  TIMESTAMPTZ DEFAULT NOW(),
  is_fully_used BOOLEAN     DEFAULT FALSE,
  expiry_date   DATE,
  price         NUMERIC(10, 2),
  store         TEXT,
  notes         TEXT
);

ALTER TABLE public.purchase_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own_history_select" ON public.purchase_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "own_history_insert" ON public.purchase_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "own_history_update" ON public.purchase_history
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "own_history_delete" ON public.purchase_history
  FOR DELETE USING (auth.uid() = user_id);
