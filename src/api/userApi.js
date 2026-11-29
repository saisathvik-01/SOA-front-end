import { apiRequest } from './http'

const mapUser = (user) => ({
  ...user,
  status: user.active ? 'Active' : 'Inactive',
})

export const userApi = {
  async getMe() {
    return apiRequest('/api/users/me')
  },

  async updateMe(profile) {
    const response = await apiRequest('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(profile),
    })
    return response
  },

  async list() {
    return (await apiRequest('/api/users')).map(mapUser)
  },

  async create(user) {
    return mapUser(await apiRequest('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }))
  },

  async update(id, user) {
    return mapUser(await apiRequest(`/api/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    }))
  },

  async remove(id) {
    return apiRequest(`/api/users/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
}

export default userApi