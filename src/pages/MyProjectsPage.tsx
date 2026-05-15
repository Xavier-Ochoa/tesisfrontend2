import { useState, useMemo } from 'react'
import { Link } from 'wouter'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { proyectosApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { formatDateShort } from '@/lib/utils'
import {
  Plus, BookOpen, Eye, Heart, Pencil, Trash2,
  Clock, CheckCircle, XCircle, Search, Filter,
  BarChart3, TrendingUp,
} from 'lucide-react'

const estadoConfig: Record<string, { label: string; variant: any; icon: any }> = {
  pendiente: { label: 'Pendiente', variant: 'warning', icon: Clock },
  aprobado: { label: 'Aprobado', variant: 'success', icon: CheckCircle },
  rechazado: { label: 'Rechazado', variant: 'destructive', icon: XCircle },
}

const FILTROS_ESTADO = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'aprobado', label: 'Aprobados' },
  { value: 'rechazado', label: 'Rechazados' },
]

const FILTROS_CAT = [
  { value: 'todas', label: 'Todas' },
  { value: 'academico', label: 'Académico' },
  { value: 'extracurricular', label: 'Extracurricular' },
]

export function MyProjectsPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [filtroCategoria, setFiltroCategoria] = useState('todas')

  const { data, isLoading } = useQuery({
    queryKey: ['mis-proyectos'],
    queryFn: () => proyectosApi.misProyectos().then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => proyectosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-proyectos'] })
      toast({ title: 'Proyecto eliminado' })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo eliminar el proyecto', variant: 'destructive' }),
  })

  const todos: any[] = useMemo(() => {
    const raw = Array.isArray(data) ? data : data?.proyectos || data?.data || []
    return raw
  }, [data])

  const proyectos = useMemo(() => {
    return todos.filter(p => {
      const matchEstado = filtroEstado === 'todos' || p.estado === filtroEstado
      const matchCat = filtroCategoria === 'todas' || p.categoria === filtroCategoria
      const matchBusqueda = !busqueda || p.titulo?.toLowerCase().includes(busqueda.toLowerCase())
      return matchEstado && matchCat && matchBusqueda
    })
  }, [todos, filtroEstado, filtroCategoria, busqueda])

  // Stats
  const stats = useMemo(() => ({
    total: todos.length,
    aprobados: todos.filter(p => p.estado === 'aprobado').length,
    pendientes: todos.filter(p => p.estado === 'pendiente').length,
    rechazados: todos.filter(p => p.estado === 'rechazado').length,
    totalVistas: todos.reduce((s, p) => s + (p.vistas ?? 0), 0),
    totalLikes: todos.reduce((s, p) => s + (p.likes?.length ?? 0), 0),
  }), [todos])

  if (isLoading) return <PageLoader />

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Mis proyectos</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Gestiona y analiza tus proyectos</p>
        </div>
        <Link href="/proyectos/nuevo">
          <Button variant="gradient" className="gap-2" data-testid="button-new-project">
            <Plus className="h-4 w-4" /> Nuevo proyecto
          </Button>
        </Link>
      </div>

      {/* Stats summary */}
      {todos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, icon: BookOpen, color: 'text-primary' },
            { label: 'Aprobados', value: stats.aprobados, icon: CheckCircle, color: 'text-green-600' },
            { label: 'Pendientes', value: stats.pendientes, icon: Clock, color: 'text-amber-500' },
            { label: 'Rechazados', value: stats.rechazados, icon: XCircle, color: 'text-red-500' },
            { label: 'Vistas', value: stats.totalVistas, icon: Eye, color: 'text-blue-500' },
            { label: 'Likes', value: stats.totalLikes, icon: Heart, color: 'text-rose-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="text-center">
              <CardContent className="p-3">
                <Icon className={`h-4 w-4 mx-auto mb-1 ${color}`} />
                <p className="text-xl font-bold font-['Plus_Jakarta_Sans']">{value}</p>
                <p className="text-[10px] text-muted-foreground">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="pl-9"
            data-testid="input-busqueda"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          {FILTROS_ESTADO.map(f => (
            <Button
              key={f.value}
              size="sm"
              variant={filtroEstado === f.value ? 'default' : 'outline'}
              onClick={() => setFiltroEstado(f.value)}
              className="h-8 text-xs"
              data-testid={`filter-estado-${f.value}`}
            >
              {f.label}
            </Button>
          ))}
          <div className="w-px h-5 bg-border" />
          {FILTROS_CAT.map(f => (
            <Button
              key={f.value}
              size="sm"
              variant={filtroCategoria === f.value ? 'secondary' : 'outline'}
              onClick={() => setFiltroCategoria(f.value)}
              className="h-8 text-xs capitalize"
              data-testid={`filter-cat-${f.value}`}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Count */}
      {todos.length > 0 && (
        <p className="text-sm text-muted-foreground mb-4">
          Mostrando <span className="font-medium text-foreground">{proyectos.length}</span> de {todos.length} proyectos
        </p>
      )}

      {/* List */}
      {todos.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No tienes proyectos"
          description="Crea tu primer proyecto y compártelo con la comunidad ESFOT."
          action={{ label: 'Crear proyecto', href: '/proyectos/nuevo' }}
        />
      ) : proyectos.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Sin resultados"
          description="No hay proyectos que coincidan con los filtros aplicados."
          action={{ label: 'Limpiar filtros', onClick: () => { setFiltroEstado('todos'); setFiltroCategoria('todas'); setBusqueda('') } }}
        />
      ) : (
        <div className="space-y-3">
          {proyectos.map((p: any) => {
            const estadoInfo = estadoConfig[p.estado] || estadoConfig.pendiente
            const EstadoIcon = estadoInfo.icon
            return (
              <Card key={p._id} className="card-hover" data-testid={`project-card-${p._id}`}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Thumbnail */}
                    <div className="h-16 w-16 rounded-lg bg-primary/10 flex-shrink-0 overflow-hidden">
                      {p.imagenes?.[0] ? (
                        <img src={p.imagenes[0]} alt={p.titulo} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-primary/40" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Link href={`/proyectos/${p._id}`}>
                          <h3 className="text-sm font-semibold hover:text-primary transition-colors cursor-pointer line-clamp-1">
                            {p.titulo}
                          </h3>
                        </Link>
                        <Badge variant={estadoInfo.variant} className="text-[10px] gap-1">
                          <EstadoIcon className="h-2.5 w-2.5" />{estadoInfo.label}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] capitalize">{p.categoria}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>{formatDateShort(p.createdAt)}</span>
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.vistas ?? 0} vistas</span>
                        <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{p.likes?.length ?? 0} likes</span>
                        {p.tecnologias?.length > 0 && (
                          <span className="hidden sm:inline">{p.tecnologias.slice(0, 3).join(', ')}</span>
                        )}
                      </div>
                      {p.motivoRechazo && (
                        <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                          <XCircle className="h-3 w-3" /> {p.motivoRechazo}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link href={`/proyectos/${p._id}`}>
                        <Button variant="ghost" size="sm" className="gap-1.5 text-xs" data-testid={`button-view-${p._id}`}>
                          <Eye className="h-3.5 w-3.5" /> Ver
                        </Button>
                      </Link>
                      <Link href={`/proyectos/${p._id}/editar`}>
                        <Button variant="outline" size="sm" className="gap-1.5" data-testid={`button-edit-${p._id}`}>
                          <Pencil className="h-3.5 w-3.5" /> Editar
                        </Button>
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" data-testid={`button-delete-${p._id}`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar proyecto?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. El proyecto <strong>"{p.titulo}"</strong> será eliminado permanentemente.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate(p._id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Analytics hint for projects with data */}
      {todos.length > 0 && (
        <div className="mt-8 rounded-xl border bg-muted/40 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Analítica detallada</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Revisa vistas, likes por proyecto y tendencias en tu dashboard personal.
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-1.5 flex-shrink-0">
              <TrendingUp className="h-3.5 w-3.5" /> Ver dashboard
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
