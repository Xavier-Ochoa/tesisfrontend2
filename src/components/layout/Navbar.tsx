import { useState } from 'react'
import { Link, useLocation } from 'wouter'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import {
  LayoutDashboard, LogOut, User, BookOpen, Plus, Menu, X,
  Shield, Home, Search, FolderOpen, ChevronDown,
} from 'lucide-react'

export function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const [location] = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const publicLinks = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/proyectos', label: 'Proyectos', icon: BookOpen },
    { href: '/buscar', label: 'Buscar', icon: Search },
  ]

  const isActive = (href: string) =>
    href === '/' ? location === '/' : location.startsWith(href)

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-base text-foreground font-['Plus_Jakarta_Sans']">PoliExpo</span>
              <span className="text-xs text-muted-foreground block leading-none">ESFOT - EPN</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {publicLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {label}
              </Link>
            ))}
            {user && (
              <>
                <Link
                  href="/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/mis-proyectos"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/mis-proyectos')
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  Mis proyectos
                </Link>
              </>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link href="/proyectos/nuevo">
                  <Button size="sm" variant="gradient" className="hidden sm:flex gap-1.5" data-testid="button-new-project">
                    <Plus className="h-4 w-4" />
                    Nuevo proyecto
                  </Button>
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-muted transition-colors"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.fotoPerfil?.url} alt={user.nombre} />
                      <AvatarFallback className="text-xs">
                        {getInitials(user.nombre, user.apellido)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">{user.nombre}</span>
                    <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-muted-foreground" />
                  </button>

                  {userMenuOpen && (
                    <>
                      {/* Backdrop */}
                      <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-card shadow-lg py-1 z-50">
                        <div className="px-3 py-2.5 border-b mb-1">
                          <p className="text-sm font-semibold truncate">{user.nombre} {user.apellido}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.correoInstitucional}</p>
                          <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary capitalize font-medium">
                            {user.rol}
                          </span>
                        </div>
                        <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <LayoutDashboard className="h-4 w-4 text-muted-foreground" /> Dashboard
                        </Link>
                        <Link href="/mis-proyectos" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <FolderOpen className="h-4 w-4 text-muted-foreground" /> Mis proyectos
                        </Link>
                        <Link href="/perfil" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <User className="h-4 w-4 text-muted-foreground" /> Mi perfil
                        </Link>
                        {isAdmin && (
                          <Link href="/admin" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-primary font-medium" onClick={() => setUserMenuOpen(false)}>
                            <Shield className="h-4 w-4" /> Panel Admin
                          </Link>
                        )}
                        <div className="border-t mt-1 pt-1">
                          <button
                            onClick={() => { logout(); setUserMenuOpen(false) }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-destructive/10 hover:text-destructive transition-colors"
                            data-testid="button-logout"
                          >
                            <LogOut className="h-4 w-4" /> Cerrar sesión
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" data-testid="link-login">Iniciar sesión</Button>
                </Link>
                <Link href="/registro">
                  <Button variant="gradient" size="sm" data-testid="link-register">Registrarse</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t py-3 space-y-1 animate-fade-in">
            {publicLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(href) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
            {user && (
              <>
                <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted" onClick={() => setMobileOpen(false)}>
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                <Link href="/mis-proyectos" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted" onClick={() => setMobileOpen(false)}>
                  <FolderOpen className="h-4 w-4" /> Mis proyectos
                </Link>
                <Link href="/perfil" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted" onClick={() => setMobileOpen(false)}>
                  <User className="h-4 w-4" /> Mi perfil
                </Link>
                <Link href="/proyectos/nuevo" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-primary" onClick={() => setMobileOpen(false)}>
                  <Plus className="h-4 w-4" /> Nuevo proyecto
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
