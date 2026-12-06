
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      if (!window.location.pathname.includes('/login') &&
          !window.location.pathname.includes('/signup')) {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

export function getApiError(error, fallback = 'Something went wrong') {
  const status = error.response?.status
  const data = error.response?.data

  if (!error.response) {
    return 'Unable to connect to the server. Please check your connection and try again.'
  }

  if (status === 429) {
    return 'Too many authentication attempts. Please try again in 15 minutes.'
  }

  if (status === 401) {
    return data?.message || 'Invalid username or password.'
  }

  if (status === 409) {
    return data?.message || 'An account with these details already exists.'
  }

  if (status === 400) {
    if (Array.isArray(data?.errors)) {
      return data.errors.map((item) => item.message).join(' ')
    }

    return data?.message || 'Please check your information and try again.'
  }

  if (data?.message) return data.message

  return fallback
}

export default api
