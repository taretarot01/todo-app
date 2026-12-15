import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// 모든 요청에 JWT 자동 첨부
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 토큰 만료(401) 시 로그인 화면으로
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const r = await axios.post('/api/auth/refresh', { refresh_token: refresh })
          localStorage.setItem('access_token', r.data.access_token)
          localStorage.setItem('refresh_token', r.data.refresh_token)
          err.config.headers.Authorization = `Bearer ${r.data.access_token}`
          return api.request(err.config)
        } catch {
          // refresh 실패 → 로그인 화면
        }
      }
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_email')
      window.dispatchEvent(new Event('auth:logout'))
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  signup: (email, password) => api.post('/auth/signup', { email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
}

export const itemsApi = {
  getAll: (params) => api.get('/items', { params }),
  create: (data) => api.post('/items', data),
  update: (id, data) => api.put(`/items/${id}`, data),
  delete: (id) => api.delete(`/items/${id}`),
  purchase: (id, purchaseType) =>
    api.post(`/items/${id}/purchase`, null, {
      params: { purchase_type: purchaseType },
    }),
}

export const historyApi = {
  getAll: () => api.get('/history'),
  check: (name) => api.get(`/history/check/${encodeURIComponent(name)}`),
  markUsed: (id, isUsed) =>
    api.put(`/history/${id}/mark-used`, null, {
      params: { is_fully_used: isUsed },
    }),
}

export const expiryApi = {
  getAlerts: (days = 14) => api.get('/expiry/alerts', { params: { days } }),
}
