import { useQuery } from '@tanstack/react-query'
import { Link } from 'wouter'
import { dashboardApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import {
  BookOpen, Eye, Heart, Plus, TrendingUp, Star, Clock,
  CheckCircle, XCircle, User, FolderOpen, ArrowRight,
} from 'lucide-react'
import { formatDateShort, getInitials } from '@/lib/utils'

const COLORS = ['hsl(221,70%,35%)', 'hsl(199,80%,42%)', 'hsl(142,70%,35%)', 'hsl(38,95%,50%)']

const estadoConfig: Record<string, { label: string; color: string; icon: any }> = {
  pendiente: { label: 'Pendiente', color: 'warning', icon: Clock },
  aprobado: { label: 'Aprobado', color: 'success', icon: CheckCircle },
  rechazado: { label: 'Rechazado', color: 'destructive', icon: XCircle },
}

export function DashboardPage() {
  const { user } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-usuario'],
    queryFn: () => dashboardApi.usuario().then(r => r.data),
  })

  if (isLoading) return <PageLoader />

  const dashboard = data?.data || data || {}
  const { proyectos = [], porCategoria = [], porEstado = [], resumen = {} } = dashboard

  const statsCards = [
    { label: 'Total proyectos', value: resumen.totalProyectos ?? 0, icon: BookOpen, color: 'text-primary bg-primary/10' },
    { label: 'Aprobados', value: resumen.totalPublicados ?? resumen.aprobados ?? 0, icon: Star, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
    { label: 'Vistas totales', value: resumen.totalVistas ?? 0, icon: Eye, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Likes recibidos', value: resumen.totalLikes ?? 0, icon: Heart, color: 'text-rose-500 bg-rose-100 dark:bg-rose-900/30' },
  ]

  const categoriaData = porCategoria.map((c: any) => ({
    name: c._id === 'academico' ? 'Académico' : 'Extracurricular',
    value: c.total,
  }))

  const estadoData = porEstado.map((e: any) => ({
    name: e._id ? e._id.charAt(0).toUpperCase() + e._id.slice(1) : '—',
    total: e.total,
  }))

  const quickActions = [
    { href: '/proyectos/nuevo', icon: Plus, label: 'Nuevo proyecto', description: 'Crea y comparte tu trabajo', color: 'bg-primary text-white hover:bg-primary/90' },
    { href: '/mis-proyectos', icon: FolderOpen, label: 'Mis proyectos', description: 'Gestiona tus proyectos', color: 'bg-card border hover:bg-muted' },
    { href: '/proyectos', icon: BookOpen, label: 'Explorar', description: 'Descubre proyectos', color: 'bg-card border hover:bg-muted' },
    { href: '/perfil', icon: User, label: 'Mi perfil', description: 'Edita tu información', color: 'bg-card border hover:bg-muted' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

      {/* Welcome banner */}
      <div className="rounded-2xl gradient-primary p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Avatar className="h-14 w-14 border-2 border-white/30 flex-shrink-0">
          <AvatarImage src={user?.fotoPerfil?.url} />
          <AvatarFallback className="text-lg bg-white/20 text-white">
            {getInitials(user?.nombre || '', user?.apellido || '')}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white font-['Plus_Jakarta_Sans']">
            Bienvenido, {user?.nombre} {user?.apellido}
          </h1>
          <p className="text-white/80 text-sm mt-0.5">
            {user?.carrera || 'ESFOT - EPN'} · {user?.correoInstitucional}
          </p>
        </div>
        <Link href="/proyectos/nuevo">
          <Button className="bg-white text-primary hover:bg-white/90 gap-2 flex-shrink-0" data-testid="button-new-project">
            <Plus className="h-4 w-4" /> Nuevo proyecto
          </Button>
        </Link>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {quickActions.map(({ href, icon: Icon, label, description, color }) => (
          <Link key={href} href={href}>
            <div className={`rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${color}`}>
              <Icon className="h-5 w-5 mb-2" />
              <p className="text-sm font-semibold">{label}</p>
              <p className="text-xs opacity-70 mt-0.5">{description}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="card-hover">
            <CardContent className="p-5">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold font-['Plus_Jakarta_Sans']">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts — only shown when there's data */}
      {(categoriaData.length > 0 || estadoData.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {categoriaData.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-['Plus_Jakarta_Sans'] flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" /> Por categoría
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={categoriaData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {categoriaData.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
          {estadoData.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-['Plus_Jakarta_Sans'] flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" /> Por estado
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={estadoData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="total" fill="hsl(221,70%,35%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Recent projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Mis proyectos recientes</CardTitle>
          <Link href="/mis-proyectos">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {proyectos.length === 0 ? (
            <div className="text-center py-10">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-7 w-7 text-primary" />
              </div>
              <p className="font-semibold mb-1">Aún no tienes proyectos</p>
              <p className="text-muted-foreground text-sm mb-4">Crea tu primer proyecto y compártelo con la comunidad ESFOT.</p>
              <Link href="/proyectos/nuevo">
                <Button variant="gradient" size="sm" className="gap-2">
                  <Plus className="h-4 w-4" /> Crear mi primer proyecto
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {proyectos.slice(0, 5).map((p: any) => {
                const estadoInfo = estadoConfig[p.estado] || estadoConfig.pendiente
                const EstadoIcon = estadoInfo.icon
                return (
                  <div
                    key={p._id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`project-row-${p._id}`}
                  >
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {p.imagenes?.[0]
                        ? <img src={p.imagenes[0]} alt="" className="w-full h-full object-cover" />
                        : <BookOpen className="h-4 w-4 text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/proyectos/${p._id}`}>
                        <p className="text-sm font-medium truncate hover:text-primary transition-colors cursor-pointer">{p.titulo}</p>
                      </Link>
                      <p className="text-xs text-muted-foreground capitalize">{p.categoria} · {formatDateShort(p.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
                      <span className="hidden sm:flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{p.vistas ?? 0}</span>
                      <span className="hidden sm:flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{p.likes?.length ?? 0}</span>
                      <Badge variant={estadoInfo.color as any} className="text-[10px] gap-1">
                        <EstadoIcon className="h-2.5 w-2.5" />{estadoInfo.label}
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
