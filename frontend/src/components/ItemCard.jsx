import { useState } from 'react'
import { X, Edit2, ShoppingBag, Search, ExternalLink, Calendar } from 'lucide-react'

function daysUntil(dateStr) {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000)
}

function DueBadge({ date }) {
  const days = daysUntil(date)
  if (days === null) return null
  const color =
    days < 0 ? 'bg-red-50 text-red-500' :
    days <= 2 ? 'bg-orange-50 text-orange-500' :
    'bg-gray-100 text-gray-500'
  const label =
    days < 0 ? `${Math.abs(days)}일 초과` :
    days === 0 ? '오늘까지' :
    `마감 ${date}`
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${color}`}>
      <Calendar size={10} />
      {label}
    </span>
  )
}

const CAT_COLORS = {
  식품: 'bg-emerald-50 text-emerald-600',
  음료: 'bg-sky-50 text-sky-600',
  개인위생: 'bg-pink-50 text-pink-600',
  생활용품: 'bg-amber-50 text-amber-600',
  청소용품: 'bg-violet-50 text-violet-600',
  기타: 'bg-gray-100 text-gray-500',
}

export default function ItemCard({ item, onDelete, onPurchase, onEdit }) {
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const purchased = item.status === 'purchased'

  const searchSites = [
    { name: '쿠팡', url: `https://www.coupang.com/np/search?keyword=${encodeURIComponent(item.name)}` },
    { name: '네이버쇼핑', url: `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(item.name)}` },
    { name: '다이소', url: `https://www.daiso-sangsa.co.kr/search/search.do?search_keyword=${encodeURIComponent(item.name)}` },
  ]

  return (
    <div className={`flex items-center gap-3 py-3.5 px-1 ${purchased ? 'opacity-50' : ''}`}>
      {/* Status circle */}
      <button
        onClick={() => !purchased && setPurchaseOpen((v) => !v)}
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
          purchased
            ? 'bg-indigo-500 border-indigo-500'
            : 'border-gray-300 hover:border-indigo-400'
        }`}
        title={purchased ? '구매 완료' : '구매 완료로 표시'}
      >
        {purchased && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Purchase dropdown (attached to circle) */}
      {purchaseOpen && (
        <div className="absolute left-10 mt-20 bg-white border rounded-xl shadow-lg z-30 w-40 py-1" style={{position:'fixed', zIndex:50, marginTop:0}}>
          <button onClick={() => { onPurchase(item.id, 'offline'); setPurchaseOpen(false) }}
            className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left">🏪 오프라인 구매</button>
          <button onClick={() => { onPurchase(item.id, 'online'); setPurchaseOpen(false) }}
            className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left">💻 온라인 구매</button>
          <button onClick={() => setPurchaseOpen(false)}
            className="w-full px-4 py-2 text-xs text-gray-400 hover:bg-gray-50 text-left">취소</button>
        </div>
      )}

      {/* Item info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${CAT_COLORS[item.category] ?? CAT_COLORS['기타']}`}>
            {item.category}
          </span>
          <span className={`text-sm font-medium truncate ${purchased ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {item.name}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {item.quantity && <span className="text-xs text-gray-400">{item.quantity}</span>}
          {item.price != null && <span className="text-xs text-gray-400">₩{item.price.toLocaleString()}</span>}
          {item.store && <span className="text-xs text-gray-400">{item.store}</span>}
        </div>
      </div>

      {/* Due badge */}
      {item.due_date && <DueBadge date={item.due_date} />}

      {/* Action buttons */}
      <div className="flex items-center gap-0.5 shrink-0">
        {!purchased && (
          <>
            <button onClick={() => onEdit(item)}
              className="p-1.5 text-gray-300 hover:text-indigo-500 transition-colors" title="수정">
              <Edit2 size={14} />
            </button>

            {/* Search dropdown */}
            <div className="relative">
              <button onClick={() => { setSearchOpen((v) => !v); setPurchaseOpen(false) }}
                className="p-1.5 text-gray-300 hover:text-orange-400 transition-colors" title="가격 비교">
                <Search size={14} />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-8 bg-white border rounded-xl shadow-lg z-30 w-40 py-1">
                  {searchSites.map((s) => (
                    <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer"
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                      <ExternalLink size={11} className="text-gray-400" />
                      {s.name}
                    </a>
                  ))}
                  <button onClick={() => setSearchOpen(false)}
                    className="w-full px-4 py-2 text-xs text-gray-400 hover:bg-gray-50 text-left">닫기</button>
                </div>
              )}
            </div>

            {/* Purchase shortcut */}
            <div className="relative">
              <button onClick={() => { setPurchaseOpen((v) => !v); setSearchOpen(false) }}
                className="p-1.5 text-gray-300 hover:text-emerald-500 transition-colors" title="구매 완료">
                <ShoppingBag size={14} />
              </button>
              {purchaseOpen && (
                <div className="absolute right-0 top-8 bg-white border rounded-xl shadow-lg z-30 w-40 py-1">
                  <button onClick={() => { onPurchase(item.id, 'offline'); setPurchaseOpen(false) }}
                    className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left">🏪 오프라인</button>
                  <button onClick={() => { onPurchase(item.id, 'online'); setPurchaseOpen(false) }}
                    className="w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left">💻 온라인</button>
                  <button onClick={() => setPurchaseOpen(false)}
                    className="w-full px-4 py-2 text-xs text-gray-400 hover:bg-gray-50 text-left">취소</button>
                </div>
              )}
            </div>
          </>
        )}
        <button onClick={() => onDelete(item.id)}
          className="p-1.5 text-gray-300 hover:text-red-400 transition-colors" title="삭제">
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
