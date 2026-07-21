/**
 * useAuthStore.ts — Zustand store for auth state (persisted in localStorage)
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  email: string
  name?: string | null
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  isAuthenticated: () => boolean
  setSession: (token: string, user: AuthUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: () => !!get().token,
      setSession: (token, user) => {
        localStorage.setItem('tm_token', token)
        set({ token, user })
      },
      logout: () => {
        localStorage.removeItem('tm_token')
        set({ token: null, user: null })
      },
    }),
    { name: 'tm-auth' }
  )
)
