import { apiRequest } from './http'

export const verificationApi = {
  async list() {
    return { data: await apiRequest('/api/verification-history') }
  },

  async getById(id) {
    return { data: (await apiRequest('/api/verification-history')).find((entry) => entry.id === id) || null }
  },
}

export default verificationApi
