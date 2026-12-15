import { AlertTriangle, RefreshCw, CheckCircle } from 'lucide-react'

function alertStyle(days) {
  if (days < 0) return 'bg-red-50 border-red-200'
  if (days <= 3) return 'bg-orange-50 border-orange-200'
  return 'bg-yellow-50 border-yellow-200'
}

function alertTextStyle(days) {
  if (days < 0) return 'text-red-600'
  if (days <= 3) return 'text-orange-600'
  return 'text-yellow-700'
}

function statusLabel(days) {
  if (days < 0) return `❌ ${Math.abs(days)}일 전 만료`
  if (days === 0) return '⚠️ 오늘 만료!'
  if (days <= 3) return `🔴 ${days}일 후 만료`
  return `🟡 ${days}일 후 만료`
}

export default function ExpiryAlerts({ alerts, onRefresh }) {
  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <CheckCircle size={56} className="mb-4 text-gray-200" />
        <p className="text-lg font-semibold text-gray-300">유통기한 임박 품목 없음</p>
        <p className="text-sm mt-1">모든 품목의 유통기한이 넉넉합니다</p>
        <button
          onClick={onRefresh}
          className="mt-5 flex items-center gap-2 text-sm text-blue-500 hover:text-blue-600"
        >
          <RefreshCw size={14} />
          새로고침
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {alerts.length}개 품목 주의 필요
        </p>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600"
        >
          <RefreshCw size={13} />
          새로고침
        </button>
      </div>

      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`border rounded-2xl p-4 ${alertStyle(alert.days_until)}`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={20}
              className={`mt-0.5 flex-shrink-0 ${alertTextStyle(alert.days_until)}`}
            />
            <div className="flex-1">
              <p className={`font-semibold ${alertTextStyle(alert.days_until)}`}>
                {alert.name}
              </p>
              <p className={`text-sm mt-0.5 ${alertTextStyle(alert.days_until)}`}>
                유통기한: {alert.expiry_date}
              </p>
              <p className={`text-sm font-semibold mt-1 ${alertTextStyle(alert.days_until)}`}>
                {statusLabel(alert.days_until)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
