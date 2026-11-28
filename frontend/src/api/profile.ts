
import { apiFetch } from './client'

export interface UserProfile {
  email: string
  display_name: string | null
  gender: 'M' | 'F' | null
  country: string | null
  birth_date: string | null
  bio: string | null
  telegram_alias: string | null
  created_at: string
}

export interface ProfileUpdate {
  display_name: string | null
  gender: 'M' | 'F' | null
  country: string | null
  birth_date: string | null
  bio: string | null
  telegram_alias: string | null
}

interface ApiErrorBody {
  detail?: string | { msg?: string }[]
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await apiFetch(path, options)

  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`

    try {
      const data: ApiErrorBody = await response.json()

      if (typeof data.detail === 'string') {
        message = data.detail
      } else if (Array.isArray(data.detail)) {
        message = data.detail
          .map((item) => item.msg)
          .filter(Boolean)
          .join(' ')
      }
    } catch {
      // Ответ может не содержать JSON.
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    ...(body === undefined
      ? {}
      : {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
  })
}

export function getProfile(): Promise<UserProfile> {
  return request<UserProfile>('/me')
}

export function updateProfile(
  data: ProfileUpdate,
): Promise<UserProfile> {
  return request<UserProfile>('/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function changePassword(data: {
  current_password: string
  new_password: string
  new_password_repeat: string
}): Promise<void> {
  return post('/password/change', data)
}

export function requestEmailChange(data: {
  new_email: string
  password: string
}): Promise<void> {
  return post('/email/change/request', data)
}

export function confirmEmailChange(data: {
  code: string
}): Promise<void> {
  return post('/email/change/confirm', data)
}

export function logoutAll(): Promise<void> {
  return post('/logout-all')
}

export function deleteAccount(data: {
  password: string
}): Promise<void> {
  return request('/me', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}
