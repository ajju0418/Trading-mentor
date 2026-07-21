/**
 * useAuth.ts — Auth helper hooks (signup, login, logout, current user)
 */
import { useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'
import { useAuthStore, type AuthUser } from '../store/useAuthStore'

interface TokenResponse {
  access_token: string
  token_type: string
  user: AuthUser
}

export function useAuth() {
  const { token, user, setSession, logout, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(false)

  const signup = async (email: string, password: string, name?: string) => {
    setLoading(true)
    try {
      const { data } = await api.post<TokenResponse>('/api/auth/signup', { email, password, name })
      setSession(data.access_token, data.user)
      toast.success(`Welcome, ${data.user.name || data.user.email}!`)
      return true
    } catch (e: any) {
      toast.error(e.message || 'Signup failed')
      return false
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { data } = await api.post<TokenResponse>('/api/auth/login', { email, password })
      setSession(data.access_token, data.user)
      toast.success(`Welcome back, ${data.user.name || data.user.email}!`)
      return true
    } catch (e: any) {
      toast.error(e.message || 'Login failed')
      return false
    } finally {
      setLoading(false)
    }
  }

  return { token, user, loading, isAuthenticated: isAuthenticated(), signup, login, logout }
}
