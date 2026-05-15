import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi } from '@/lib/api'

interface User {
  _id: string
  nombre: string
  apellido: string
  correoInstitucional: string
  cedula: string
  rol: 'estudiante' | 'docente' | 'admin'
  carrera?: string
  semestre?: number
  telefono?: string
  descripcion?: string
  github?: string
  fotoPerfil?: { url: string; publicId: string }
  fechaRegistro?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  isAdmin: boolean
  isDocente: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('token')
      if (savedToken) {
        try {
          const res = await authApi.perfil()
          setUser(res.data)
          setToken(savedToken)
        } catch {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setToken(null)
          setUser(null)
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ correoInstitucional: email, contraseña: password })
    const { token: newToken, usuario } = res.data
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(usuario)
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const refreshUser = async () => {
    try {
      const res = await authApi.perfil()
      setUser(res.data)
    } catch {}
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      refreshUser,
      isAdmin: user?.rol === 'admin',
      isDocente: user?.rol === 'docente' || user?.rol === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
