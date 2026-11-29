const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const AUTH_KEY = 'cvg-auth-token'

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const token = localStorage.getItem(AUTH_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  } catch {
    throw new Error(`Unable to reach the API Gateway at ${API_BASE}. Start Eureka, Auth Service, and API Gateway, then try again.`)
  }
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { message: text }
  }
  if (!response.ok) throw new Error(data?.message || response.statusText || 'Request failed')
  return data
}

export { API_BASE, AUTH_KEY }
