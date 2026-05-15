import { useQuery } from '@tanstack/react-query'
import { Link } from 'wouter'
import { dashboardApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { BookOpen, Eye, DollarSign, Users, TrendingUp, CheckCircle, Clock, XCircle, Shield, ArrowRight } from 'lucide-react'

const COLORS = ['hsl(221,70%,35%)', 'hsl(199,80%,42%)', 'hsl(142,70%,35%)', 'hsl(38,95%,50%)', 'hsl(280,70%,50%)']

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-admin'],
    queryFn: () => dashboardApi.admin().then(r => r.data),
  })

  if (isLoading) return <PageLoader />

  const d = data?.data || {}
  const { porCategoria = [], porCarrera = [], porEstado = [], donacionesPorMes = [], topProyectos = [], resumen = {} } = d

  const statsCards = [
    { label: 'Total proyectos', value: resumen.totalProyectos || 0, icon: BookOpen, color: 'text-primary bg-primary/10' },
    { label: 'Publicados', value: resumen.totalPublicados || 0, icon: CheckCircle, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
    { label: 'Donaciones', value: `$${(resumen.totalDonaciones || 0).toFixed(2)}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30' },
    { label: 'Pendientes de revisión', value: porEstado.find((e: any) => e._id === 'pendiente')?.total || 0, icon: Clock, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' },
  ]

  const categoriaData = porCategoria.map((c: any) => ({
    name: c._id === 'academico' ? 'Académico' : 'Extracurricular',
    value: c.total,
  }))

  const estadoData = porEstado.map((e: any) => ({
    name: e._id.charAt(0).toUpperCase() + e._id.slice(1),
    total: e.total,
  }))

  const donacionesData = donacionesPorMes.map((d: any) => ({
    mes: MESES[(d._id.mes || 1) - 1],
    monto: d.totalMonto,
    cantidad: d.cantidad,
  }))

  const carreraData = porCarrera.slice(0, 6).map((c: any) => ({
    name: (c._id || 'Sin carrera').replace('Tecnología en ', '').split(' ').slice(0, 2).join(' '),
    total: c.total,
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-5 w-5 text-primary" />
            <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Panel de administración</h1>
          </div>
          <p className="text-muted-foreground">Estadísticas globales de la plataforma PoliExpo ESFOT</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/proyectos">
            <Button variant="outline" size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" /> Proyectos
            </Button>
          </Link>
          <Link href="/admin/usuarios">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Users className="h-4 w-4" /> Usuarios
            </Button>
          </Link>
        </div>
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

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Category pie */}
        {categoriaData.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Por categoría</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoriaData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {categoriaData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Estado bar */}
        {estadoData.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Por estado</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={estadoData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="hsl(221,70%,35%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Quick actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Acciones rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/proyectos?estado=pendiente">
              <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span className="text-sm">Proyectos pendientes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="warning" className="text-xs">{porEstado.find((e: any) => e._id === 'pendiente')?.total || 0}</Badge>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            </Link>
            <Link href="/admin/proyectos">
              <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-sm">Todos los proyectos</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="text-xs">{resumen.totalProyectos || 0}</Badge>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            </Link>
            <Link href="/admin/usuarios">
              <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Gestionar usuarios</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Donations chart */}
      {donacionesData.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Donaciones por mes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={donacionesData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v: any) => [`$${v}`, 'Monto']} />
                <Line type="monotone" dataKey="monto" stroke="hsl(199,80%,42%)" strokeWidth={2} dot={{ fill: 'hsl(199,80%,42%)', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Top projects & Carreras */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top projects */}
        {topProyectos.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Top proyectos por vistas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {topProyectos.slice(0, 5).map((p: any, i: number) => (
                  <div key={p._id} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <Link href={`/proyectos/${p._id}`}>
                        <p className="text-xs font-medium truncate hover:text-primary transition-colors">{p.titulo}</p>
                      </Link>
                      <p className="text-xs text-muted-foreground">{p.autor?.nombre} {p.autor?.apellido}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
                      <span className="flex items-center gap-0.5"><Eye className="h-3 w-3" />{p.vistas}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* By career */}
        {carreraData.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-['Plus_Jakarta_Sans']">Proyectos por carrera</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={carreraData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="hsl(199,80%,42%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
