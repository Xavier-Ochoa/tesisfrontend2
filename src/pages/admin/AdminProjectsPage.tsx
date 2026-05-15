import { useState } from 'react'
import { Link } from 'wouter'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminProyectosApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { useToast } from '@/hooks/use-toast'
import { formatDateShort } from '@/lib/utils'
import { Search, BookOpen, CheckCircle, XCircle, Trash2, Eye, Heart, ExternalLink, Filter } from 'lucide-react'

const estadoConfig: Record<string, { label: string; variant: any }> = {
  pendiente: { label: 'Pendiente', variant: 'warning' },
  aprobado: { label: 'Aprobado', variant: 'success' },
  rechazado: { label: 'Rechazado', variant: 'destructive' },
}

export function AdminProjectsPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [estadoFilter, setEstadoFilter] = useState('todos')
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; id: string; titulo: string }>({ open: false, id: '', titulo: '' })
  const [motivo, setMotivo] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-proyectos', estadoFilter],
    queryFn: () => adminProyectosApi.listar(estadoFilter !== 'todos' ? { estado: estadoFilter } : {}).then(r => r.data),
  })

  const aprobarMutation = useMutation({
    mutationFn: (id: string) => adminProyectosApi.aprobar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-proyectos'] })
      toast({ title: 'Proyecto aprobado' })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo aprobar el proyecto', variant: 'destructive' }),
  })

  const rechazarMutation = useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) => adminProyectosApi.rechazar(id, { motivo }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-proyectos'] })
      setRejectDialog({ open: false, id: '', titulo: '' })
      setMotivo('')
      toast({ title: 'Proyecto rechazado' })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo rechazar el proyecto', variant: 'destructive' }),
  })

  const eliminarMutation = useMutation({
    mutationFn: (id: string) => adminProyectosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-proyectos'] })
      toast({ title: 'Proyecto eliminado' })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo eliminar el proyecto', variant: 'destructive' }),
  })

  const proyectos = Array.isArray(data) ? data : data?.proyectos || data?.data || []

  const filtered = proyectos.filter((p: any) =>
    search === '' ||
    p.titulo?.toLowerCase().includes(search.toLowerCase()) ||
    p.carrera?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Gestión de proyectos</h1>
        <p className="text-muted-foreground">Aprueba, rechaza y administra todos los proyectos de la plataforma</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título o carrera..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={estadoFilter} onValueChange={setEstadoFilter}>
          <SelectTrigger className="w-40 h-10" data-testid="select-estado">
            <Filter className="h-4 w-4 mr-1" />
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="aprobado">Aprobado</SelectItem>
            <SelectItem value="rechazado">Rechazado</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="h-10 px-4 flex items-center">{filtered.length} proyectos</Badge>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={BookOpen} title="No hay proyectos" description="No se encontraron proyectos con los filtros seleccionados." />
      ) : (
        <div className="space-y-3">
          {filtered.map((p: any) => {
            const estadoInfo = estadoConfig[p.estado] || estadoConfig.pendiente
            const autor = p.autor
            return (
              <Card key={p._id} className="card-hover" data-testid={`admin-project-${p._id}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Image */}
                    <div className="h-14 w-14 rounded-lg bg-primary/10 flex-shrink-0 overflow-hidden">
                      {p.imagenes?.[0] ? (
                        <img src={p.imagenes[0]} alt={p.titulo} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="h-5 w-5 text-primary/40" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Link href={`/proyectos/${p._id}`}>
                          <h3 className="text-sm font-semibold hover:text-primary transition-colors cursor-pointer line-clamp-1">{p.titulo}</h3>
                        </Link>
                        <Badge variant={estadoInfo.variant} className="text-[10px]">{estadoInfo.label}</Badge>
                        <Badge variant="outline" className="text-[10px] capitalize">{p.categoria}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {autor && typeof autor === 'object' && (
                          <span>{autor.nombre} {autor.apellido} ({autor.rol})</span>
                        )}
                        {p.carrera && <span>{p.carrera.replace('Tecnología en ', '')}</span>}
                        <span>{formatDateShort(p.createdAt)}</span>
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.vistas}</span>
                        <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{p.likes?.length || 0}</span>
                      </div>
                      {p.motivoRechazo && (
                        <p className="text-xs text-destructive mt-1">Rechazo: {p.motivoRechazo}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                      <Link href={`/proyectos/${p._id}`}>
                        <Button variant="outline" size="sm" className="gap-1" data-testid={`button-view-${p._id}`}>
                          <ExternalLink className="h-3.5 w-3.5" /> Ver
                        </Button>
                      </Link>
                      {p.estado !== 'aprobado' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => aprobarMutation.mutate(p._id)}
                          disabled={aprobarMutation.isPending}
                          className="gap-1 text-green-600 hover:text-green-700 border-green-200"
                          data-testid={`button-approve-${p._id}`}
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Aprobar
                        </Button>
                      )}
                      {p.estado !== 'rechazado' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setRejectDialog({ open: true, id: p._id, titulo: p.titulo })}
                          className="gap-1 text-destructive hover:text-destructive border-destructive/20"
                          data-testid={`button-reject-${p._id}`}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Rechazar
                        </Button>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="gap-1 text-destructive" data-testid={`button-delete-${p._id}`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar proyecto?</AlertDialogTitle>
                            <AlertDialogDescription>Esta acción eliminará permanentemente "{p.titulo}".</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => eliminarMutation.mutate(p._id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction>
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

      {/* Reject dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(o) => setRejectDialog(prev => ({ ...prev, open: o }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar proyecto</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mb-2">Proyecto: <strong>{rejectDialog.titulo}</strong></p>
          <div className="space-y-1.5">
            <Label>Motivo del rechazo</Label>
            <Textarea
              placeholder="Explica por qué se rechaza este proyecto..."
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              rows={4}
              data-testid="input-motivo-rechazo"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, id: '', titulo: '' })}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => rechazarMutation.mutate({ id: rejectDialog.id, motivo })}
              disabled={rechazarMutation.isPending}
              data-testid="button-confirm-reject"
            >
              {rechazarMutation.isPending ? 'Rechazando...' : 'Confirmar rechazo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
