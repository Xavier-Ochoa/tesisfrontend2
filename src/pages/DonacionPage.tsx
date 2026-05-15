import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { donacionesApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Heart, CheckCircle, CreditCard } from 'lucide-react'

const schema = z.object({
  donanteNombre: z.string().optional(),
  monto: z.number().min(1, 'El monto mínimo es $1').max(10000, 'Monto máximo $10,000'),
  mensaje: z.string().max(300).optional(),
  stripePaymentIntentId: z.string().min(1, 'ID de pago requerido'),
})

type FormData = z.infer<typeof schema>

const MONTOS_SUGERIDOS = [1, 5, 10, 25, 50]

export function DonacionPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [selectedMonto, setSelectedMonto] = useState<number | null>(null)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { monto: 5 },
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await donacionesApi.donar(data)
      setSuccess(true)
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.msg || 'No se pudo procesar la donación', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
        <div className="w-full max-w-md text-center animate-fade-in">
          <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans'] mb-3">Gracias por tu apoyo</h2>
          <p className="text-muted-foreground mb-6">Tu donación ayuda a mantener la plataforma PoliExpo ESFOT activa y en crecimiento.</p>
          <Button variant="gradient" onClick={() => setSuccess(false)}>Hacer otra donación</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="h-16 w-16 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
          <Heart className="h-8 w-8 text-red-500 fill-red-500" />
        </div>
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans'] mb-3">Apoya la plataforma</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Tu donación ayuda a mantener PoliExpo funcionando y a mejorar la experiencia para todos los estudiantes de la ESFOT.
        </p>
      </div>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-['Plus_Jakarta_Sans']">Realizar donación</CardTitle>
          <CardDescription>Ingresa los detalles de tu donación</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label>Monto (USD)</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {MONTOS_SUGERIDOS.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setValue('monto', m); setSelectedMonto(m) }}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${selectedMonto === m ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'}`}
                    data-testid={`button-monto-${m}`}
                  >
                    ${m}
                  </button>
                ))}
              </div>
              <Input
                type="number"
                min="1"
                step="0.01"
                placeholder="Monto personalizado"
                {...register('monto', { valueAsNumber: true })}
                onChange={e => { setValue('monto', parseFloat(e.target.value)); setSelectedMonto(null) }}
                data-testid="input-monto"
              />
              {errors.monto && <p className="text-xs text-destructive">{errors.monto.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Tu nombre (opcional)</Label>
              <Input placeholder="Anónimo" {...register('donanteNombre')} data-testid="input-nombre" />
            </div>

            <div className="space-y-1.5">
              <Label>Mensaje (opcional)</Label>
              <Textarea placeholder="Escribe un mensaje de apoyo..." maxLength={300} {...register('mensaje')} rows={3} data-testid="input-mensaje" />
            </div>

            <div className="space-y-1.5">
              <Label>ID de pago Stripe</Label>
              <Input placeholder="pi_..." {...register('stripePaymentIntentId')} data-testid="input-stripe-id" />
              {errors.stripePaymentIntentId && <p className="text-xs text-destructive">{errors.stripePaymentIntentId.message}</p>}
              <p className="text-xs text-muted-foreground">Ingresa el Payment Intent ID generado por Stripe después de completar el pago.</p>
            </div>

            <Button type="submit" variant="gradient" className="w-full gap-2" disabled={loading} data-testid="button-donar">
              <CreditCard className="h-4 w-4" />
              {loading ? 'Procesando...' : `Donar $${watch('monto') || 0}`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
