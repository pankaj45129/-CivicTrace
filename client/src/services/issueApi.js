import { apiRequest } from './apiClient'

export function createIssue(formData) {
  return apiRequest('/api/issues', {
    method: 'POST',
    body: formData,
  })
}
