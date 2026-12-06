import api from './client'

export const signup = (payload) => api.post('/api/v1/user/signup', payload)
export const login = (payload) => api.post('/api/v1/user/login', payload)
