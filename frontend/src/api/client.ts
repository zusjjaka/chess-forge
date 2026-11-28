import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from './tokenStorage'

const API_URL = '/api/v1/auth'

interface TokenResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

let refreshPromise: Promise<string | null> | null = null

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_URL}/tokens/refresh`, {
        method: 'POST',
        credentials: 'include',
      })

      if (!response.ok) {
        clearAccessToken()
        return null
      }

      const data: TokenResponse = await response.json()
      setAccessToken(data.access_token)

      return data.access_token
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

interface ApiFetchOptions extends RequestInit {
  retryOnUnauthorized?: boolean
}

export async function apiFetch(
  path: string,
  options: ApiFetchOptions = {},
): Promise<Response> {
  const {
    retryOnUnauthorized = true,
    ...init
  } = options

  const url = path.startsWith('/api/v1/')
    ? path
    : `${API_URL}${path.startsWith('/') ? path : `/${path}`}`

  const sendRequest = (token: string | null) => {
    const headers = new Headers(init.headers)

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    } else {
      headers.delete('Authorization')
    }

    return fetch(url, {
      ...init,
      headers,
      credentials: 'include',
    })
  }

  const token = getAccessToken()
  const response = await sendRequest(token)

  const excludedPaths = [
    '/login',
    '/register',
    '/tokens/refresh',
    '/logout',
    '/logout-all',
    '/password/reset/request',
    '/password/reset/confirm',
  ]

  const normalizedPath = url.startsWith(API_URL)
    ? url.slice(API_URL.length)
    : url

  const shouldRefresh =
    response.status === 401 &&
    token !== null &&
    retryOnUnauthorized &&
    !excludedPaths.includes(normalizedPath)

  if (!shouldRefresh) {
    return response
  }

  const newToken = await refreshAccessToken()

  if (!newToken) {
    return response
  }

  return sendRequest(newToken)
}
