import { useState } from 'react'
import { useParams, Link } from 'wouter'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { BookOpen, CheckCircle, Eye, EyeOff } from 'lucide-react'

const emailSchema = z.object({
  email: z.string().email('Correo inválido').endsWith('@epn.edu.ec', 'Debe ser un correo institucional'),
})

const passwordSchema = z.object({
  nuevoPassword: z.string().min(6, 'Mínimo 6 caracteres'),
  confirmar: z.string(),
}).refine(d => d.nuevoPassword === d.confirmar, { message: 'Las contraseñas no coinciden', path: ['confirmar'] })

export function RecoverPasswordPage() {
  const { toast } = useToast()
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(emailSchema),
  })

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      await authApi.recuperarPassword({ correoInstitucional: data.email })
      setSent(true)
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.msg || 'Error al enviar correo', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg mb-3">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">PoliExpo ESFOT</h1>
        </div>

        {sent ? (
          <Card className="shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold font-['Plus_Jakarta_Sans'] mb-2">Correo enviado</h2>
              <p className="text-muted-foreground text-sm mb-6">Te hemos enviado un enlace para recuperar tu contraseña. Revisa tu bandeja de entrada.</p>
              <Link href="/login"><Button variant="gradient" className="w-full">Volver al inicio de sesión</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="font-['Plus_Jakarta_Sans']">Recuperar contraseña</CardTitle>
              <CardDescription>Ingresa tu correo institucional para recibir un enlace de recuperación</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Correo institucional</Label>
                  <Input type="email" placeholder="usuario@epn.edu.ec" {...register('email')} data-testid="input-email" />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}
                </div>
                <Button type="submit" variant="gradient" className="w-full" disabled={loading} data-testid="button-submit">
                  {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
                </Button>
              </form>
              <div className="mt-4 text-center">
                <Link href="/login" className="text-sm text-primary hover:underline">Volver al inicio de sesión</Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export function NewPasswordPage() {
  const { token } = useParams<{ token: string }>()
  const { toast } = useToast()
  const [changed, setChanged] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      await authApi.nuevoPassword(token!, { contraseña: data.nuevoPassword })
      setChanged(true)
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.msg || 'Error al cambiar contraseña', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg mb-3">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
        </div>
        {changed ? (
          <Card className="shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold font-['Plus_Jakarta_Sans'] mb-2">Contraseña cambiada</h2>
              <p className="text-muted-foreground text-sm mb-6">Tu contraseña ha sido actualizada exitosamente.</p>
              <Link href="/login"><Button variant="gradient" className="w-full">Iniciar sesión</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="font-['Plus_Jakarta_Sans']">Nueva contraseña</CardTitle>
              <CardDescription>Ingresa tu nueva contraseña</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Nueva contraseña</Label>
                  <div className="relative">
                    <Input type={showPassword ? 'text' : 'password'} {...register('nuevoPassword')} data-testid="input-password" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.nuevoPassword && <p className="text-xs text-destructive">{errors.nuevoPassword.message as string}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Confirmar contraseña</Label>
                  <Input type={showPassword ? 'text' : 'password'} {...register('confirmar')} data-testid="input-confirm-password" />
                  {errors.confirmar && <p className="text-xs text-destructive">{errors.confirmar.message as string}</p>}
                </div>
                <Button type="submit" variant="gradient" className="w-full" disabled={loading} data-testid="button-submit">
                  {loading ? 'Cambiando...' : 'Cambiar contraseña'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export function ConfirmEmailPage() {
  const { token } = useParams<{ token: string }>()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useState(() => {
    authApi.confirmarEmail(token!)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md text-center animate-fade-in">
        {status === 'loading' && (
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-full border-4 border-border border-t-primary animate-spin mx-auto" />
            <p className="text-muted-foreground">Confirmando tu correo...</p>
          </div>
        )}
        {status === 'success' && (
          <Card>
            <CardContent className="p-8">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold font-['Plus_Jakarta_Sans'] mb-2">Correo confirmado</h2>
              <p className="text-muted-foreground text-sm mb-6">Tu correo ha sido verificado. Ya puedes iniciar sesión.</p>
              <Link href="/login"><Button variant="gradient" className="w-full">Iniciar sesión</Button></Link>
            </CardContent>
          </Card>
        )}
        {status === 'error' && (
          <Card>
            <CardContent className="p-8">
              <h2 className="text-xl font-bold text-destructive mb-2">Error de confirmación</h2>
              <p className="text-muted-foreground text-sm mb-6">El enlace es inválido o ha expirado.</p>
              <Link href="/registro"><Button variant="gradient" className="w-full">Volver al registro</Button></Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
