import { useState, useEffect } from 'react'
import { X, AlertTriangle, CheckCircle, Mic, MicOff } from 'lucide-react'
import { historyApi } from '../api/api'
import { extractKoreanDate } from '../utils/parseVoice'

function VoiceDateButton({ onDate }) {
  const [listening, setListening] = useState(false)

  const handleClick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const sr = new SR()
    sr.lang = 'ko-KR'
    sr.interimResults = false
    setListening(true)
    sr.start()
    sr.onresult = (e) => {
      const text = e.results[0][0].transcript
      const result = extractKoreanDate(text)
      if (result) onDate(result.date)
      setListening(false)
    }
    sr.onerror = () => setListening(false)
    sr.onend = () => setListening(false)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="음성으로 날짜 입력"
      className={`shrink-0 p-2 rounded-lg transition-colors ${
        listening
          ? 'bg-red-100 text-red-500 animate-pulse'
          : 'bg-gray-100 text-gray-400 hover:bg-indigo-100 hover:text-indigo-600'
      }`}
    >
      {listening ? <MicOff size={15} /> : <Mic size={15} />}
    </button>
  )
}

const DEFAULT_FORM = {
  name: '',
  category: '기타',
  quantity: '1개',
  due_date: '',
  expiry_date: '',
  expiry_reminder_days: 7,
  price: '',
  store: '',
  notes: '',
}

export default function AddItemModal({ item, initialName, initialStore, initialDueDate, initialCategory, categories, onSubmit, onClose }) {
  const [form, setForm] = useState(DEFAULT_FORM)
  const [historyCheck, setHistoryCheck] = useState(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name ?? '',
        category: item.category ?? '기타',
        quantity: item.quantity ?? '1개',
        due_date: item.due_date ?? '',
        expiry_date: item.expiry_date ?? '',
        expiry_reminder_days: item.expiry_reminder_days ?? 7,
        price: item.price != null ? String(item.price) : '',
        store: item.store ?? '',
        notes: item.notes ?? '',
      })
    } else if (initialName) {
      setForm((p) => ({
        ...p,
        name: initialName,
        store: initialStore || p.store,
        due_date: initialDueDate || p.due_date,
        category: initialCategory || p.category,
      }))
      runHistoryCheck(initialName)
    }
  }, [item, initialName, initialStore, initialDueDate, initialCategory])

  const runHistoryCheck = async (name) => {
    if (!name?.trim()) return
    setChecking(true)
    try {
      const res = await historyApi.check(name.trim())
      setHistoryCheck(res.data)
    } catch {
      // ignore
    } finally {
      setChecking(false)
    }
  }

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...form,
      price: form.price !== '' ? parseFloat(form.price) : null,
      expiry_reminder_days: parseInt(form.expiry_reminder_days) || 7,
      due_date: form.due_date || null,
      expiry_date: form.expiry_date || null,
      store: form.store || null,
      notes: form.notes || null,
    }
    onSubmit(data)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-lg font-bold">{item ? '품목 수정' : '품목 추가'}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full">
            <X size={18} />
          </button>
        </div>

        {/* History warning */}
        {historyCheck?.has_history && (
          <div
            className={`mx-4 mt-4 p-3 rounded-xl text-sm flex gap-2 ${
              historyCheck.is_fully_used
                ? 'bg-blue-50 text-blue-700'
                : 'bg-orange-50 text-orange-700'
            }`}
          >
            {historyCheck.is_fully_used ? (
              <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
            ) : (
              <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
            )}
            <span>
              {historyCheck.is_fully_used
                ? `이전에 구매한 "${historyCheck.item_name}"을 모두 사용했군요! 다시 추가합니다.`
                : `"${historyCheck.item_name}"을 이전에 구매한 기록이 있습니다. 아직 사용 중인 것 같아요.`}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Name */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              품목명 <span className="text-red-400">*</span>
            </label>
            <input
              required
              type="text"
              value={form.name}
              onChange={set('name')}
              onBlur={() => !item && runHistoryCheck(form.name)}
              placeholder="예: 우유, 치약, 세제..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
            />
          </div>

          {/* Category + Quantity */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">카테고리</label>
              <select
                value={form.category}
                onChange={set('category')}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
              >
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">수량</label>
              <input
                type="text"
                value={form.quantity}
                onChange={set('quantity')}
                placeholder="예: 2개, 1봉지"
                className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
              />
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              구매 마감일 <span className="text-gray-400 font-normal">(언제까지 사야 하나요?)</span>
            </label>
            <input
              type="date"
              value={form.due_date}
              onChange={set('due_date')}
              className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
            />
          </div>

          {/* Expiry Date */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              유통기한 <span className="text-gray-400 font-normal">(식품·개인위생용품 등)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={form.expiry_date}
                onChange={set('expiry_date')}
                className="flex-1 border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
              />
              <VoiceDateButton onDate={(d) => setForm((p) => ({ ...p, expiry_date: d }))} />
            </div>
            {form.expiry_date && (
              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                <span>만료</span>
                <input
                  type="number"
                  value={form.expiry_reminder_days}
                  onChange={set('expiry_reminder_days')}
                  min="1"
                  max="90"
                  className="w-14 border rounded-lg px-2 py-1 text-xs text-center"
                />
                <span>일 전부터 알림</span>
              </div>
            )}
          </div>

          {/* Price + Store */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">가격 (₩)</label>
              <input
                type="number"
                value={form.price}
                onChange={set('price')}
                placeholder="0"
                min="0"
                className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-1">구매처</label>
              <input
                type="text"
                value={form.store}
                onChange={set('store')}
                placeholder="예: 마트, 쿠팡"
                className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-gray-50"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">메모</label>
            <textarea
              value={form.notes}
              onChange={set('notes')}
              placeholder="추가 메모..."
              rows={2}
              className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              {item ? '수정 완료' : '추가하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
