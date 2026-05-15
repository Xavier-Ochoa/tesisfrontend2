import { useState } from 'react'
import { Link, useLocation } from 'wouter'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { BookOpen, Eye, EyeOff, UserPlus, CheckCircle } from 'lucide-react'

const schema = z.object({
  nombre: z.string().min(2, 'Nombre muy corto'),
  apellido: z.string().min(2, 'Apellido muy corto'),
  cedula: z.string().length(10, 'La cédula debe tener 10 dígitos'),
  correoInstitucional: z.string().email('Correo inválido').endsWith('@epn.edu.ec', 'Debe ser un correo institucional (@epn.edu.ec)'),
  contraseña: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirmarPassword: z.string(),
  rol: z.enum(['estudiante', 'docente']),
}).refine(d => d.contraseña === d.confirmarPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmarPassword'],
})

type FormData = z.infer<typeof schema>

export function RegisterPage() {
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { rol: 'estudiante' },
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const { confirmarPassword, ...payload } = data
      await authApi.registro(payload)
      setRegistered(true)
    } catch (err: any) {
      const msg = err.response?.data?.msg || 'Error al registrarse'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (registered) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
        <div className="w-full max-w-md text-center animate-fade-in">
          <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans'] mb-3">¡Registro exitoso!</h2>
          <p className="text-muted-foreground mb-6">
            Te hemos enviado un correo de confirmación a tu dirección institucional. Revisa tu bandeja de entrada y confirma tu cuenta para poder iniciar sesión.
          </p>
          <Link href="/login">
            <Button variant="gradient" className="w-full">Ir al inicio de sesión</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex flex-col items-center mb-6">
          <div className="h-12 w-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg mb-3">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Crear cuenta</h1>
          <p className="text-sm text-muted-foreground mt-1">Únete a la comunidad ESFOT</p>
        </div>

        <Card className="shadow-xl border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-['Plus_Jakarta_Sans']">Registro</CardTitle>
            <CardDescription>Completa tus datos para crear tu cuenta institucional</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input id="nombre" placeholder="Juan" {...register('nombre')} data-testid="input-nombre" />
                  {errors.nombre && <p className="text-xs text-destructive">{errors.nombre.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="apellido">Apellido</Label>
                  <Input id="apellido" placeholder="Pérez" {...register('apellido')} data-testid="input-apellido" />
                  {errors.apellido && <p className="text-xs text-destructive">{errors.apellido.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cedula">Cédula</Label>
                <Input id="cedula" placeholder="1234567890" maxLength={10} {...register('cedula')} data-testid="input-cedula" />
                {errors.cedula && <p className="text-xs text-destructive">{errors.cedula.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="correo">Correo institucional</Label>
                <Input id="correo" type="email" placeholder="usuario@epn.edu.ec" {...register('correoInstitucional')} data-testid="input-email" />
                {errors.correoInstitucional && <p className="text-xs text-destructive">{errors.correoInstitucional.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Rol</Label>
                <Select onValueChange={(v) => setValue('rol', v as any)} defaultValue="estudiante">
                  <SelectTrigger data-testid="select-rol">
                    <SelectValue placeholder="Selecciona tu rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="estudiante">Estudiante</SelectItem>
                    <SelectItem value="docente">Docente</SelectItem>
                  </SelectContent>
                </Select>
                {errors.rol && <p className="text-xs text-destructive">{errors.rol.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mínimo 6 caracteres"
                    {...register('contraseña')}
                    data-testid="input-password"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.contraseña && <p className="text-xs text-destructive">{errors.contraseña.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">Confirmar contraseña</Label>
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repite tu contraseña"
                  {...register('confirmarPassword')}
                  data-testid="input-confirm-password"
                />
                {errors.confirmarPassword && <p className="text-xs text-destructive">{errors.confirmarPassword.message}</p>}
              </div>

              <Button type="submit" variant="gradient" className="w-full" disabled={loading} data-testid="button-submit-register">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Registrando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    Crear cuenta
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-5 text-center">
              <p className="text-sm text-muted-foreground">
                ¿Ya tienes cuenta?{' '}
                <Link href="/login" className="text-primary hover:underline font-medium">
                  Inicia sesión
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
