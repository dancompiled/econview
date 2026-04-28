import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { clearToken, getToken, setToken } from '../lib/auth'

export type User = {
  id: number
  email: string
  is_admin: boolean
  created_at: string
}

export type AuthContextValue = {
  user: User | null
  token: string | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(!!getToken())

  const fetchMe = useCallback(async () => {
    const { data } = await api.get<User>('/auth/me')
    setUser(data)
  }, [])

  useEffect(() => {
    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    fetchMe()
      .catch(() => {
        clearToken()
        setTokenState(null)
        setUser(null)
      })
      .finally(() => setIsLoading(false))
  }, [token, fetchMe])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<{ access_token: string }>('/auth/signin', {
        email,
        password,
      })
      setToken(data.access_token)
      setTokenState(data.access_token)
    },
    [],
  )

  const signUp = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<{ access_token: string }>('/auth/signup', {
        email,
        password,
      })
      setToken(data.access_token)
      setTokenState(data.access_token)
    },
    [],
  )

  const signOut = useCallback(() => {
    clearToken()
    setTokenState(null)
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isLoading, signIn, signUp, signOut }),
    [user, token, isLoading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
