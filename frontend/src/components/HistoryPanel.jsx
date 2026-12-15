import { useState, useEffect } from 'react'
import { CheckCircle, Circle, Package, RefreshCw } from 'lucide-react'
import { historyApi } from '../api/api'

export default function HistoryPanel() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await historyApi.getAll()
      setHistory(res.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const toggle = async (id, current) => {
    try {
      await historyApi.markUsed(id, !current)
      setHistory((h) =>
        h.map((item) => item.id === id ? { ...item, is_fully_used: !current } : item)
      )
    } catch {
      // ignore
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Package size={56} className="mb-4 text-gray-200" />
        <p className="text-lg font-semibold text-gray-300">구매 기록 없음</p>
        <p className="text-sm mt-1">구매 완료한 품목이 여기에 기록됩니다</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          총 {history.length}개 기록 •{' '}
          <span className="text-gray-400">✓ 체크하면 "모두 사용 완료"</span>
        </p>
        <button
          onClick={load}
          className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600"
        >
          <RefreshCw size={13} />
        </button>
      </div>

      {history.map((h) => (
        <div key={h.id} className="bg-white rounded-2xl border p-4 flex items-start gap-3">
          <button
            onClick={() => toggle(h.id, h.is_fully_used)}
            className={`mt-0.5 flex-shrink-0 transition-colors ${
              h.is_fully_used ? 'text-green-500' : 'text-gray-200 hover:text-green-400'
            }`}
            title={h.is_fully_used ? '사용 완료 취소' : '모두 사용 완료로 표시'}
          >
            {h.is_fully_used ? <CheckCircle size={22} /> : <Circle size={22} />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              {h.category && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  {h.category}
                </span>
              )}
              <span
                className={`text-xs font-medium ${
                  h.is_fully_used ? 'text-green-600' : 'text-orange-500'
                }`}
              >
                {h.is_fully_used ? '모두 사용 완료' : '사용 중'}
              </span>
            </div>
            <p className="font-semibold text-gray-800 truncate">{h.item_name}</p>
            <div className="text-xs text-gray-400 mt-0.5 space-x-2">
              <span>구매일: {new Date(h.purchased_at).toLocaleDateString('ko-KR')}</span>
              {h.expiry_date && <span>유통기한: {h.expiry_date}</span>}
              {h.price != null && <span>₩{h.price.toLocaleString()}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
