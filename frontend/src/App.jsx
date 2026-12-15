import { useState, useEffect, useCallback } from 'react'
import { ShoppingCart, Bell, History, Plus, LogOut } from 'lucide-react'
import Header from './components/Header'
import ItemList from './components/ItemList'
import AddItemModal from './components/AddItemModal'
import CategoryFilter from './components/CategoryFilter'
import ExpiryAlerts from './components/ExpiryAlerts'
import HistoryPanel from './components/HistoryPanel'
import VoiceInput from './components/VoiceInput'
import LoginModal from './components/LoginModal'
import { itemsApi, expiryApi } from './api/api'

const ALL_CATEGORIES = ['전체', '식품', '음료', '개인위생', '생활용품', '청소용품', '기타']
const FORM_CATEGORIES = ALL_CATEGORIES.filter((c) => c !== '전체')

export default function App() {
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('user_email'))
  const [items, setItems] = useState([])
  const [activeCategory, setActiveCategory] = useState('전체')
  const [activeTab, setActiveTab] = useState('shopping')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('pending')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [expiryAlerts, setExpiryAlerts] = useState([])
  const [loading, setLoading] = useState(false)
  const [voiceText, setVoiceText] = useState('')
  const [voiceStore, setVoiceStore] = useState('')
  const [voiceDueDate, setVoiceDueDate] = useState('')
  const [voiceCategory, setVoiceCategory] = useState('')

  // 토큰 만료 시 로그아웃
  useEffect(() => {
    const handleLogout = () => {
      setUserEmail(null)
      setItems([])
    }
    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [])

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_email')
    setUserEmail(null)
    setItems([])
  }

  // 알림 권한 요청
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  const fetchItems = useCallback(async () => {
    if (!userEmail) return
    setLoading(true)
    try {
      const params = {}
      if (activeCategory !== '전체') params.category = activeCategory
      if (statusFilter !== 'all') params.status = statusFilter
      if (searchQuery) params.search = searchQuery
      const res = await itemsApi.getAll(params)
      setItems(res.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [activeCategory, statusFilter, searchQuery, userEmail])

  const fetchExpiry = useCallback(async () => {
    if (!userEmail) return
    try {
      const res = await expiryApi.getAlerts(14)
      const alerts = res.data
      setExpiryAlerts(alerts)

      if (Notification.permission === 'granted' && alerts.length > 0) {
        const shown = sessionStorage.getItem('notif_shown')
        if (!shown) {
          sessionStorage.setItem('notif_shown', '1')
          alerts
            .filter((a) => a.days_until <= 3)
            .slice(0, 3)
            .forEach((a) => {
              new Notification('🛒 유통기한 알림', {
                body: `${a.name}: ${
                  a.days_until < 0
                    ? `${Math.abs(a.days_until)}일 전 만료`
                    : a.days_until === 0
                    ? '오늘 만료!'
                    : `${a.days_until}일 후 만료`
                }`,
              })
            })
        }
      }
    } catch {
      // ignore
    }
  }, [userEmail])

  useEffect(() => { fetchItems() }, [fetchItems])
  useEffect(() => { fetchExpiry() }, [fetchExpiry])

  const handleAddItem = async (data) => {
    try {
      await itemsApi.create(data)
      await fetchItems()
      closeModal()
    } catch (err) {
      alert('추가 실패: ' + (err.response?.data?.detail ?? err.message))
    }
  }

  const handleUpdateItem = async (id, data) => {
    try {
      await itemsApi.update(id, data)
      await fetchItems()
      closeModal()
    } catch (err) {
      alert('수정 실패: ' + (err.response?.data?.detail ?? err.message))
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('정말 삭제할까요?')) return
    try {
      await itemsApi.delete(id)
      await fetchItems()
    } catch {
      // ignore
    }
  }

  const handlePurchase = async (id, type) => {
    try {
      await itemsApi.purchase(id, type)
      await fetchItems()
      await fetchExpiry()
    } catch {
      // ignore
    }
  }

  const closeModal = () => {
    setShowAddModal(false)
    setEditItem(null)
    setVoiceText('')
    setVoiceStore('')
    setVoiceDueDate('')
    setVoiceCategory('')
  }

  const openAdd = () => {
    setEditItem(null)
    setVoiceText('')
    setShowAddModal(true)
  }

  const openEdit = (item) => {
    setEditItem(item)
    setVoiceText('')
    setShowAddModal(true)
  }

  const handleVoiceResult = ({ name, store, due_date, category }) => {
    setVoiceText(name)
    setVoiceStore(store ?? '')
    setVoiceDueDate(due_date ?? '')
    setVoiceCategory(category ?? '')
    setEditItem(null)
    setShowAddModal(true)
  }

  const tabs = [
    { id: 'shopping', label: '장보기 목록', icon: ShoppingCart },
    {
      id: 'alerts',
      label: '유통기한',
      icon: Bell,
      badge: expiryAlerts.length > 0 ? expiryAlerts.length : null,
    },
    { id: 'history', label: '구매 기록', icon: History },
  ]

  // 로그인하지 않은 경우 로그인 모달만 표시
  if (!userEmail) {
    return <LoginModal onLogin={(email) => setUserEmail(email)} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      >
        {/* 로그아웃 버튼 */}
        <button
          onClick={logout}
          title={`${userEmail} · 로그아웃`}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 flex items-center gap-1 text-xs"
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">{userEmail}</span>
        </button>
      </Header>

      <CategoryFilter
        categories={ALL_CATEGORIES}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      {/* Tab Nav */}
      <div className="flex bg-white border-b max-w-2xl mx-auto">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === id
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} />
            {label}
            {badge && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-px leading-none">
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <main className="max-w-2xl mx-auto pb-28 pt-4">
        {activeTab === 'shopping' && (
          <ItemList
            items={items}
            loading={loading}
            onDelete={handleDelete}
            onPurchase={handlePurchase}
            onEdit={openEdit}
          />
        )}
        {activeTab === 'alerts' && (
          <ExpiryAlerts alerts={expiryAlerts} onRefresh={fetchExpiry} />
        )}
        {activeTab === 'history' && <HistoryPanel />}
      </main>

      {/* FABs */}
      <div className="fixed bottom-6 right-5 flex flex-col items-end gap-3">
        <VoiceInput onResult={handleVoiceResult} />
        <button
          onClick={openAdd}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-xl transition-colors"
          title="품목 추가"
        >
          <Plus size={26} />
        </button>
      </div>

      {showAddModal && (
        <AddItemModal
          item={editItem}
          initialName={voiceText}
          initialStore={voiceStore}
          initialDueDate={voiceDueDate}
          initialCategory={voiceCategory}
          categories={FORM_CATEGORIES}
          onSubmit={editItem ? (data) => handleUpdateItem(editItem.id, data) : handleAddItem}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
