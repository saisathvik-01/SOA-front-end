import { authApi } from './authApi'
import { apiRequest } from './http'

const mapCertificate = (item) => item && ({
  ...item,
  issuedAt: item.issueDate,
  verificationUrl: `/verify/${item.id}`,
  verificationCount: 0,
})

export const certificateApi = {
  async list() {
    const path = authApi.getCurrentUser()?.role === 'ISSUER' ? '/api/certificates' : '/api/certificates/mine'
    return { data: (await apiRequest(path)).map(mapCertificate) }
  },

  async getById(id) {
    return { data: mapCertificate(await apiRequest(`/api/certificates/${id}`)) }
  },

  async verify(id, code = '') {
    const response = await apiRequest(`/api/verify/${encodeURIComponent((id || '').trim().toUpperCase())}`)
    return { ...response, data: mapCertificate(response.data) }
  },

  async revoke(id, reason) {
    return mapCertificate(await apiRequest(`/api/certificates/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }))
  },
}

export default certificateApi
