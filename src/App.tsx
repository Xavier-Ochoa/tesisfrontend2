import { useEffect } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { Toaster } from '@/components/ui/toaster'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ProjectDetailPage } from '@/pages/ProjectDetailPage'
import { SearchPage } from '@/pages/SearchPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { MyProjectsPage } from '@/pages/MyProjectsPage'
import { CreateProjectPage } from '@/pages/CreateProjectPage'
import { EditProjectPage } from '@/pages/EditProjectPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { DonacionPage } from '@/pages/DonacionPage'
import { RecoverPasswordPage, NewPasswordPage, ConfirmEmailPage } from '@/pages/RecoverPasswordPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth()
  const [, setLocation] = useLocation()

  // Only redirect when we are sure there is no session (no token + no user)
  const hasToken = !!localStorage.getItem('token')

  useEffect(() => {
    // If not loading, no user, and no token in storage → definitely not authenticated
    if (!loading && !user && !hasToken) {
      setLocation('/login')
    }
    if (!loading && user && adminOnly && user.rol !== 'admin') {
      setLocation('/')
    }
  }, [user, loading, hasToken, adminOnly, setLocation])

  // Still initialising auth from stored token
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Token exists but user state hasn't propagated yet (race condition window)
  if (!user && hasToken) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // No user, no token → will redirect via effect; show nothing in the meantime
  if (!user) return null

  if (adminOnly && user.rol !== 'admin') return null

  return <>{children}</>
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}

function AppRoutes() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={() => <AppLayout><HomePage /></AppLayout>} />
      <Route path="/proyectos" component={() => <AppLayout><ProjectsPage /></AppLayout>} />
      <Route path="/buscar" component={() => <AppLayout><SearchPage /></AppLayout>} />
      <Route path="/donacion" component={() => <AppLayout><DonacionPage /></AppLayout>} />

      {/* Auth routes (no navbar/footer) */}
      <Route path="/login" component={LoginPage} />
      <Route path="/registro" component={RegisterPage} />
      <Route path="/recuperar-password" component={RecoverPasswordPage} />
      <Route path="/recuperar-password/:token" component={NewPasswordPage} />
      <Route path="/confirmar/:token" component={ConfirmEmailPage} />

      {/* Protected user routes — /proyectos/nuevo MUST be before /proyectos/:id */}
      <Route path="/proyectos/nuevo" component={() => <AppLayout><ProtectedRoute><CreateProjectPage /></ProtectedRoute></AppLayout>} />
      <Route path="/proyectos/:id/editar" component={() => <AppLayout><ProtectedRoute><EditProjectPage /></ProtectedRoute></AppLayout>} />
      <Route path="/proyectos/:id" component={() => <AppLayout><ProjectDetailPage /></AppLayout>} />

      <Route path="/dashboard" component={() => <AppLayout><ProtectedRoute><DashboardPage /></ProtectedRoute></AppLayout>} />
      <Route path="/mis-proyectos" component={() => <AppLayout><ProtectedRoute><MyProjectsPage /></ProtectedRoute></AppLayout>} />
      <Route path="/perfil" component={() => <AppLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></AppLayout>} />

      {/* Admin routes */}
      <Route path="/admin" component={() => <AppLayout><ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute></AppLayout>} />
      <Route path="/admin/proyectos" component={() => <AppLayout><ProtectedRoute adminOnly><AdminProjectsPage /></ProtectedRoute></AppLayout>} />
      <Route path="/admin/usuarios" component={() => <AppLayout><ProtectedRoute adminOnly><AdminUsersPage /></ProtectedRoute></AppLayout>} />

      {/* 404 */}
      <Route component={() => (
        <AppLayout>
          <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-4">
            <h1 className="text-8xl font-bold gradient-text mb-4 font-['Plus_Jakarta_Sans']">404</h1>
            <h2 className="text-2xl font-bold mb-3 font-['Plus_Jakarta_Sans']">Página no encontrada</h2>
            <p className="text-muted-foreground mb-8">La página que buscas no existe o fue removida.</p>
            <a href="/" className="inline-flex items-center justify-center px-6 py-3 rounded-xl gradient-primary text-white font-medium text-sm">
              Volver al inicio
            </a>
          </div>
        </AppLayout>
      )} />
    </Switch>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster />
    </AuthProvider>
  )
}
