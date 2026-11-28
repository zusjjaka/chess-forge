import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { apiFetch, refreshAccessToken } from '../api/client'
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../api/tokenStorage'

export interface TokenResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

interface AuthContextValue {
  accessToken: string | null
  isInitializing: boolean
  setTokens: (tokens: TokenResponse) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(
    () => getAccessToken(),
  )
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    const syncToken = () => {
      setAccessTokenState(getAccessToken())
    }

    window.addEventListener('auth:token-changed', syncToken)
    window.addEventListener('storage', syncToken)

    return () => {
      window.removeEventListener('auth:token-changed', syncToken)
      window.removeEventListener('storage', syncToken)
    }
  }, [])

  useEffect(() => {
    let active = true

    const initialize = async () => {
      if (!getAccessToken()) {
        await refreshAccessToken()
      }

      if (active) {
        setAccessTokenState(getAccessToken())
        setIsInitializing(false)
      }
    }

    void initialize()

    return () => {
      active = false
    }
  }, [])

  const setTokens = useCallback((tokens: TokenResponse) => {
    setAccessToken(tokens.access_token)
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiFetch('/logout', { method: 'POST' })
    } finally {
      clearAccessToken()
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{ accessToken, isInitializing, setTokens, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
