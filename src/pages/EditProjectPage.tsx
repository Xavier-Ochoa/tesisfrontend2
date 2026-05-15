import { useState, useEffect } from 'react'
import { useParams, useLocation, Link } from 'wouter'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { proyectosApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { useToast } from '@/hooks/use-toast'
import { CARRERAS } from '@/lib/utils'
import { ArrowLeft, Plus, X } from 'lucide-react'

const schema = z.object({
  titulo: z.string().min(3).max(200),
  descripcion: z.string().min(20).max(2000),
  categoria: z.enum(['academico', 'extracurricular']),
  carrera: z.string().min(1, 'Selecciona una carrera'),
  fechaInicio: z.string().min(1),
  fechaFin: z.string().optional(),
  asignatura: z.string().optional(),
  repositorio: z.string().url('URL inválida').optional().or(z.literal('')),
  enlaceDemo: z.string().url('URL inválida').optional().or(z.literal('')),
  nivel: z.number().min(1).max(6).optional(),
})

type FormData = z.infer<typeof schema>

export function EditProjectPage() {
  const { id } = useParams<{ id: string }>()
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [tecnologias, setTecnologias] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [tecnInput, setTecnInput] = useState('')
  const [tagInput, setTagInput] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['proyecto', id],
    queryFn: () => proyectosApi.obtener(id!).then(r => r.data),
    enabled: !!id,
  })

  const proyecto = data?.proyecto || data

  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (proyecto) {
      reset({
        titulo: proyecto.titulo,
        descripcion: proyecto.descripcion,
        categoria: proyecto.categoria,
        carrera: proyecto.carrera,
        fechaInicio: proyecto.fechaInicio ? new Date(proyecto.fechaInicio).toISOString().split('T')[0] : '',
        fechaFin: proyecto.fechaFin ? new Date(proyecto.fechaFin).toISOString().split('T')[0] : '',
        asignatura: proyecto.asignatura || '',
        repositorio: proyecto.repositorio || '',
        enlaceDemo: proyecto.enlaceDemo || '',
        nivel: proyecto.nivel,
      })
      setTecnologias(proyecto.tecnologias || [])
      setTags(proyecto.tags || [])
    }
  }, [proyecto, reset])

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload: any = { ...data }
      Object.keys(payload).forEach(k => {
        if (payload[k] === undefined || payload[k] === '' || Number.isNaN(payload[k])) delete payload[k]
      })
      if (tecnologias.length) payload.tecnologias = tecnologias.join(',')
      if (tags.length) payload.tags = tags.join(',')
      return proyectosApi.actualizar(id!, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proyecto', id] })
      queryClient.invalidateQueries({ queryKey: ['mis-proyectos'] })
      toast({ title: 'Proyecto actualizado' })
      setLocation(`/proyectos/${id}`)
    },
    onError: (err: any) => toast({ title: 'Error', description: err.response?.data?.msg || 'Error al actualizar', variant: 'destructive' }),
  })

  if (isLoading) return <PageLoader />

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link href={`/proyectos/${id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Volver al proyecto
      </Link>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Editar proyecto</h1>
        <p className="text-muted-foreground">Modifica los detalles de tu proyecto</p>
      </div>

      <form onSubmit={handleSubmit((d) => updateMutation.mutate(d))} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-base font-['Plus_Jakarta_Sans']">Información básica</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Título</Label>
              <Input {...register('titulo')} data-testid="input-titulo" />
              {errors.titulo && <p className="text-xs text-destructive">{errors.titulo.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Descripción</Label>
              <Textarea {...register('descripcion')} rows={5} data-testid="input-descripcion" />
              {errors.descripcion && <p className="text-xs text-destructive">{errors.descripcion.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Categoría</Label>
                <Select onValueChange={(v) => setValue('categoria', v as any)} defaultValue={proyecto?.categoria}>
                  <SelectTrigger data-testid="select-categoria"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="academico">Académico</SelectItem>
                    <SelectItem value="extracurricular">Extracurricular</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Nivel</Label>
                <Input type="number" min="1" max="6" {...register('nivel', { valueAsNumber: true })} data-testid="input-nivel" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Carrera</Label>
              <Select onValueChange={(v) => setValue('carrera', v)} defaultValue={proyecto?.carrera}>
                <SelectTrigger data-testid="select-carrera"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CARRERAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Asignatura (opcional)</Label>
              <Input {...register('asignatura')} data-testid="input-asignatura" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Fecha de inicio</Label>
                <Input type="date" {...register('fechaInicio')} data-testid="input-fecha-inicio" />
              </div>
              <div className="space-y-1.5">
                <Label>Fecha de fin</Label>
                <Input type="date" {...register('fechaFin')} data-testid="input-fecha-fin" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-['Plus_Jakarta_Sans']">Tecnologías y etiquetas</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tecnologías</Label>
              <div className="flex gap-2">
                <Input placeholder="Agregar tecnología..." value={tecnInput} onChange={e => setTecnInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (tecnInput.trim()) { setTecnologias(prev => [...prev, tecnInput.trim()]); setTecnInput('') } } }} data-testid="input-tecnologia" />
                <Button type="button" variant="outline" size="sm" onClick={() => { if (tecnInput.trim()) { setTecnologias(prev => [...prev, tecnInput.trim()]); setTecnInput('') } }}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tecnologias.map(t => (
                  <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs">
                    {t}<button type="button" onClick={() => setTecnologias(prev => prev.filter(x => x !== t))}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Etiquetas</Label>
              <div className="flex gap-2">
                <Input placeholder="Agregar etiqueta..." value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (tagInput.trim()) { setTags(prev => [...prev, tagInput.trim().toLowerCase()]); setTagInput('') } } }} data-testid="input-tag" />
                <Button type="button" variant="outline" size="sm" onClick={() => { if (tagInput.trim()) { setTags(prev => [...prev, tagInput.trim().toLowerCase()]); setTagInput('') } }}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs">
                    #{t}<button type="button" onClick={() => setTags(prev => prev.filter(x => x !== t))}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base font-['Plus_Jakarta_Sans']">Enlaces</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Repositorio</Label>
              <Input {...register('repositorio')} placeholder="https://github.com/..." data-testid="input-repositorio" />
              {errors.repositorio && <p className="text-xs text-destructive">{errors.repositorio.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Demo en vivo</Label>
              <Input {...register('enlaceDemo')} placeholder="https://..." data-testid="input-demo" />
              {errors.enlaceDemo && <p className="text-xs text-destructive">{errors.enlaceDemo.message}</p>}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 pb-8">
          <Button type="submit" variant="gradient" disabled={updateMutation.isPending} className="flex-1" data-testid="button-submit-update">
            {updateMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
          </Button>
          <Link href={`/proyectos/${id}`}>
            <Button type="button" variant="outline">Cancelar</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
