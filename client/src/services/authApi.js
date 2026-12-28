import { apiRequest } from './apiClient'

export function registerUser({ name, email, password }) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
  })
}

export function loginUser({ email, password, rememberMe }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password, rememberMe },
  })
}

export function getCurrentUser() {
  return apiRequest('/api/auth/me', {
    method: 'GET',
  })
}
