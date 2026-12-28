export async function apiRequest(url, options = {}) {
  const { method = 'GET', body, headers = {} } = options
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const requestHeaders = { ...headers }
  let requestBody = body

  if (body !== undefined && !isFormData && typeof body !== 'string') {
    requestHeaders['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }

  try {
    const response = await fetch(url, {
      method,
      credentials: 'include',
      headers: requestHeaders,
      body: requestBody,
    })

    let data = null
    try {
      data = await response.json()
    } catch {
      data = null
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      isNetworkError: false,
      isBackendUnavailable:
        !response.ok &&
        !data?.message &&
        (response.status === 502 || response.status === 503 || response.status === 504),
    }
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      isNetworkError: true,
      isBackendUnavailable: false,
    }
  }
}
