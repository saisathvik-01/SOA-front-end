import { apiRequest, AUTH_KEY } from './http'
const USER_KEY = 'cvg-user'

export const authApi = {
  async register({ name, email, password }) {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role: 'USER' }),
    })
  },

  async login({ email, password }) {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(AUTH_KEY, response.token)
    localStorage.setItem(USER_KEY, JSON.stringify(response.user))
    return response
  },

  async logout() {
    localStorage.removeItem(AUTH_KEY)
    localStorage.removeItem(USER_KEY)
    return true
  },

  updateSession(token, user) {
    localStorage.setItem(AUTH_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  isAuthenticated() {
    const token = localStorage.getItem(AUTH_KEY)
    if (!token) return false
    try {
      const encodedPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const payload = JSON.parse(atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, '=')))
      if (payload.exp && payload.exp * 1000 <= Date.now()) {
        localStorage.removeItem(AUTH_KEY)
        localStorage.removeItem(USER_KEY)
        return false
      }
    } catch {
      return false
    }
    return true
  },

  getCurrentUser() {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },

  getHomePath() {
    const role = this.getCurrentUser()?.role
    if (role === 'ISSUER') return '/issuer/dashboard'
    if (role === 'VERIFIER') return '/verify'
    if (role === 'USER') return '/user/dashboard'
    return '/verify'
  },
}

export default authApi
