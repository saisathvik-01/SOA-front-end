import { authApi } from './authApi'
import { API_BASE, AUTH_KEY, apiRequest } from './http'

const mapApplication = (item) => item && ({
  ...item,
  submittedAt: item.submittedDate,
  documents: Array.isArray(item.documents) ? item.documents : (item.documents ? item.documents.split(',').map((document) => document.trim()) : []),
})

export const applicationApi = {
  async list() {
    const path = authApi.getCurrentUser()?.role === 'ISSUER' ? '/api/applications' : '/api/applications/mine'
    return { data: (await apiRequest(path)).map(mapApplication) }
  },

  async getById(id) {
    return { data: mapApplication(await apiRequest(`/api/applications/${id}`)) }
  },

  async updateStatus(id, status, reason) {
    const action = status === 'APPROVED' ? 'approve' : 'reject'
    const response = await apiRequest(`/api/applications/${id}/${action}`, {
      method: 'POST',
      ...(status === 'REJECTED' ? { body: JSON.stringify({ reason }) } : {}),
    })
    return { data: mapApplication(response.application || response) }
  },

  async review(id) {
    return mapApplication(await apiRequest(`/api/applications/${id}/review`, { method: 'POST' }))
  },

  async issue(id) {
    const response = await apiRequest(`/api/applications/${id}/issue`, { method: 'POST' })
    return { application: mapApplication(response.application), certificate: response.certificate }
  },

  async create(application) {
    return mapApplication(await apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify(application),
    }))
  },

  async resubmit(id, application) {
    return mapApplication(await apiRequest(`/api/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(application),
    }))
  },

  async uploadDocument(id, file) {
    const body = new FormData()
    body.append('file', file)
    return apiRequest(`/api/applications/${id}/documents`, { method: 'POST', body })
  },

  async listDocuments(id) {
    return apiRequest(`/api/applications/${id}/documents`)
  },

  async downloadDocument(applicationId, documentId) {
    const token = localStorage.getItem(AUTH_KEY)
    const response = await fetch(`${API_BASE}/api/applications/${applicationId}/documents/${documentId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || response.statusText || 'Document download failed')
    }
    return response.blob()
  },
}

export default applicationApi
