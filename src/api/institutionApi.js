import { apiRequest } from './http'

export const institutionApi = {
  async list() {
    return apiRequest('/api/institutions')
  },

  async create(institution) {
    return apiRequest('/api/institutions', {
      method: 'POST',
      body: JSON.stringify(institution),
    })
  },

  async update(id, institution) {
    return apiRequest(`/api/institutions/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(institution),
    })
  },

  async remove(id) {
    return apiRequest(`/api/institutions/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
}

export default institutionApi