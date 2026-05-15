import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminUsuariosApi, authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { useToast } from '@/hooks/use-toast'
import { getInitials, formatDateShort } from '@/lib/utils'
import { Search, Users, Trash2, Shield, GraduationCap, UserCog } from 'lucide-react'

const rolColors: Record<string, any> = {
  estudiante: 'info',
  docente: 'success',
  admin: 'warning',
}

export function AdminUsersPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [rolFilter, setRolFilter] = useState('todos')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-usuarios', rolFilter],
    queryFn: () => adminUsuariosApi.listar(rolFilter !== 'todos' ? { rol: rolFilter } : {}).then(r => r.data),
  })

  const { data: statsData } = useQuery({
    queryKey: ['admin-usuarios-stats'],
    queryFn: () => adminUsuariosApi.estadisticas().then(r => r.data),
  })

  const eliminarMutation = useMutation({
    mutationFn: (id: string) => adminUsuariosApi.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
      toast({ title: 'Usuario eliminado' })
    },
    onError: (err: any) => toast({ title: 'Error', description: err.response?.data?.msg || 'No se pudo eliminar', variant: 'destructive' }),
  })

  const cambiarRolMutation = useMutation({
    mutationFn: ({ id, rol }: { id: string; rol: string }) => authApi.cambiarRol(id, { rol }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-usuarios'] })
      toast({ title: 'Rol actualizado' })
    },
    onError: (err: any) => toast({ title: 'Error', description: err.response?.data?.msg || 'No se pudo cambiar el rol', variant: 'destructive' }),
  })

  const usuarios = Array.isArray(data) ? data : data?.usuarios || data?.data || []
  const stats = statsData?.data || statsData || {}

  const filtered = usuarios.filter((u: any) =>
    search === '' ||
    `${u.nombre} ${u.apellido}`.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.cedula?.includes(search)
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Gestión de usuarios</h1>
        <p className="text-muted-foreground">Administra los usuarios registrados en la plataforma</p>
      </div>

      {/* Stats */}
      {stats.resumen && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total usuarios', value: stats.resumen.total || 0, icon: Users },
            { label: 'Estudiantes', value: stats.resumen.estudiantes || 0, icon: GraduationCap },
            { label: 'Docentes', value: stats.resumen.docentes || 0, icon: UserCog },
            { label: 'Admins', value: stats.resumen.admins || 0, icon: Shield },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold font-['Plus_Jakarta_Sans']">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nombre, correo o cédula..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" data-testid="input-search" />
        </div>
        <Select value={rolFilter} onValueChange={setRolFilter}>
          <SelectTrigger className="w-36 h-10" data-testid="select-rol">
            <SelectValue placeholder="Rol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los roles</SelectItem>
            <SelectItem value="estudiante">Estudiantes</SelectItem>
            <SelectItem value="docente">Docentes</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="h-10 px-4 flex items-center">{filtered.length} usuarios</Badge>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No hay usuarios" description="No se encontraron usuarios con los filtros seleccionados." />
      ) : (
        <div className="space-y-2">
          {filtered.map((u: any) => (
            <Card key={u._id} className="card-hover" data-testid={`user-card-${u._id}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 flex-shrink-0">
                    <AvatarFallback>{getInitials(u.nombre || '', u.apellido || '')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <p className="text-sm font-medium">{u.nombre} {u.apellido}</p>
                      <Badge variant={rolColors[u.rol] || 'secondary'} className="text-[10px] capitalize">{u.rol}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>{u.email}</span>
                      <span>CI: {u.cedula}</span>
                      {u.carrera && <span>{u.carrera.replace('Tecnología en ', '')}</span>}
                      {u.semestre && <span>Sem. {u.semestre}</span>}
                      <span>Registrado: {u.fechaRegistro ? formatDateShort(u.fechaRegistro) : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Select
                      value={u.rol}
                      onValueChange={(newRol) => cambiarRolMutation.mutate({ id: u._id, rol: newRol })}
                    >
                      <SelectTrigger className="w-28 h-8 text-xs" data-testid={`select-rol-${u._id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="estudiante">Estudiante</SelectItem>
                        <SelectItem value="docente">Docente</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive h-8" data-testid={`button-delete-${u._id}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
                          <AlertDialogDescription>Se eliminará a {u.nombre} {u.apellido} ({u.email}) permanentemente.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => eliminarMutation.mutate(u._id)} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
