import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { getInitials, CARRERAS } from '@/lib/utils'
import { User, Camera, Lock, Eye, EyeOff } from 'lucide-react'

const perfilSchema = z.object({
  nombre: z.string().min(2, 'Nombre muy corto'),
  apellido: z.string().min(2, 'Apellido muy corto'),
  telefono: z.string().optional(),
  descripcion: z.string().max(500).optional(),
  github: z.string().url('URL inválida').optional().or(z.literal('')),
  carrera: z.string().optional(),
  semestre: z.number().min(1).max(8).optional(),
})

const passwordSchema = z.object({
  passwordActual: z.string().min(1, 'Ingresa tu contraseña actual'),
  nuevoPassword: z.string().min(6, 'Mínimo 6 caracteres'),
  confirmarPassword: z.string(),
}).refine(d => d.nuevoPassword === d.confirmarPassword, {
  message: 'Las contraseñas no coinciden', path: ['confirmarPassword']
})

type PerfilFormData = z.infer<typeof perfilSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string>('')

  const { register: registerPerfil, handleSubmit: handleSubmitPerfil, setValue: setValuePerfil, formState: { errors: errorsPerfil } } = useForm<PerfilFormData>({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nombre: user?.nombre || '',
      apellido: user?.apellido || '',
      telefono: user?.telefono || '',
      descripcion: user?.descripcion || '',
      github: user?.github || '',
      carrera: user?.carrera || '',
      semestre: user?.semestre || undefined,
    },
  })

  const { register: registerPwd, handleSubmit: handleSubmitPwd, reset: resetPwd, formState: { errors: errorsPwd } } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const perfilMutation = useMutation({
    mutationFn: async (data: PerfilFormData) => {
      const formData = new FormData()
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') formData.append(k, String(v)) })
      if (avatarFile) formData.append('fotoPerfil', avatarFile)
      return authApi.actualizarPerfil(formData)
    },
    onSuccess: () => {
      refreshUser()
      toast({ title: 'Perfil actualizado' })
    },
    onError: (err: any) => toast({ title: 'Error', description: err.response?.data?.msg || 'Error al actualizar', variant: 'destructive' }),
  })

  const passwordMutation = useMutation({
    mutationFn: (data: PasswordFormData) => authApi.actualizarPassword({ passwordActual: data.passwordActual, nuevoPassword: data.nuevoPassword }),
    onSuccess: () => {
      resetPwd()
      toast({ title: 'Contraseña actualizada' })
    },
    onError: (err: any) => toast({ title: 'Error', description: err.response?.data?.msg || 'Error al cambiar contraseña', variant: 'destructive' }),
  })

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  if (!user) return null

  const roleColors: Record<string, any> = { estudiante: 'info', docente: 'success', admin: 'warning' }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Mi perfil</h1>
        <p className="text-muted-foreground">Gestiona tu información personal</p>
      </div>

      {/* Profile header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatarPreview || user.fotoPerfil?.url} />
                <AvatarFallback className="text-xl">{getInitials(user.nombre, user.apellido)}</AvatarFallback>
              </Avatar>
              <label htmlFor="avatar-input" className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-primary text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90 transition-colors">
                <Camera className="h-3.5 w-3.5" />
              </label>
              <input id="avatar-input" type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" data-testid="input-avatar" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Plus_Jakarta_Sans']">{user.nombre} {user.apellido}</h2>
              <p className="text-sm text-muted-foreground">{user.correoInstitucional}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={roleColors[user.rol] || 'secondary'} className="capitalize">{user.rol}</Badge>
                {user.carrera && <Badge variant="outline" className="text-xs">{user.carrera.replace('Tecnología en ', '')}</Badge>}
                {user.semestre && <Badge variant="outline" className="text-xs">Semestre {user.semestre}</Badge>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="perfil">
        <TabsList className="mb-6">
          <TabsTrigger value="perfil" className="gap-2"><User className="h-4 w-4" />Datos personales</TabsTrigger>
          <TabsTrigger value="password" className="gap-2"><Lock className="h-4 w-4" />Contraseña</TabsTrigger>
        </TabsList>

        <TabsContent value="perfil">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Información personal</CardTitle>
              <CardDescription>Actualiza tu información de perfil</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitPerfil((d) => perfilMutation.mutate(d))} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Nombre</Label>
                    <Input {...registerPerfil('nombre')} data-testid="input-nombre" />
                    {errorsPerfil.nombre && <p className="text-xs text-destructive">{errorsPerfil.nombre.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Apellido</Label>
                    <Input {...registerPerfil('apellido')} data-testid="input-apellido" />
                    {errorsPerfil.apellido && <p className="text-xs text-destructive">{errorsPerfil.apellido.message}</p>}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Carrera</Label>
                  <Select onValueChange={(v) => setValuePerfil('carrera', v)} defaultValue={user.carrera || ''}>
                    <SelectTrigger data-testid="select-carrera">
                      <SelectValue placeholder="Selecciona tu carrera" />
                    </SelectTrigger>
                    <SelectContent>
                      {CARRERAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {user.rol === 'estudiante' && (
                  <div className="space-y-1.5">
                    <Label>Semestre</Label>
                    <Select onValueChange={(v) => setValuePerfil('semestre', parseInt(v))} defaultValue={user.semestre?.toString() || ''}>
                      <SelectTrigger data-testid="select-semestre">
                        <SelectValue placeholder="Semestre" />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5,6,7,8].map(s => <SelectItem key={s} value={String(s)}>Semestre {s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Teléfono</Label>
                  <Input {...registerPerfil('telefono')} placeholder="+593 99 999 9999" data-testid="input-telefono" />
                </div>
                <div className="space-y-1.5">
                  <Label>GitHub</Label>
                  <Input {...registerPerfil('github')} placeholder="https://github.com/tu-usuario" data-testid="input-github" />
                  {errorsPerfil.github && <p className="text-xs text-destructive">{errorsPerfil.github.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Descripción personal</Label>
                  <Textarea {...registerPerfil('descripcion')} placeholder="Cuéntanos sobre ti..." rows={3} data-testid="input-descripcion" />
                </div>
                <Button type="submit" variant="gradient" disabled={perfilMutation.isPending} data-testid="button-save-perfil">
                  {perfilMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Cambiar contraseña</CardTitle>
              <CardDescription>Actualiza tu contraseña de acceso</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitPwd((d) => passwordMutation.mutate(d))} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Contraseña actual</Label>
                  <div className="relative">
                    <Input type={showPassword ? 'text' : 'password'} {...registerPwd('passwordActual')} data-testid="input-current-password" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errorsPwd.passwordActual && <p className="text-xs text-destructive">{errorsPwd.passwordActual.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Nueva contraseña</Label>
                  <Input type={showPassword ? 'text' : 'password'} {...registerPwd('nuevoPassword')} data-testid="input-new-password" />
                  {errorsPwd.nuevoPassword && <p className="text-xs text-destructive">{errorsPwd.nuevoPassword.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Confirmar nueva contraseña</Label>
                  <Input type={showPassword ? 'text' : 'password'} {...registerPwd('confirmarPassword')} data-testid="input-confirm-password" />
                  {errorsPwd.confirmarPassword && <p className="text-xs text-destructive">{errorsPwd.confirmarPassword.message}</p>}
                </div>
                <Button type="submit" variant="gradient" disabled={passwordMutation.isPending} data-testid="button-change-password">
                  {passwordMutation.isPending ? 'Cambiando...' : 'Cambiar contraseña'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
