import { useState } from 'react'
import { useLocation } from 'wouter'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { proyectosApi, iaApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { CARRERAS } from '@/lib/utils'
import { ArrowLeft, Plus, X, Sparkles, Upload, ImageIcon } from 'lucide-react'
import { Link } from 'wouter'

const schema = z.object({
  titulo: z.string().min(3, 'El título debe tener al menos 3 caracteres').max(200),
  descripcion: z.string().min(20, 'La descripción debe tener al menos 20 caracteres').max(2000),
  categoria: z.enum(['academico', 'extracurricular']),
  carrera: z.string().min(1, 'Selecciona una carrera'),
  fechaInicio: z.string().min(1, 'La fecha de inicio es requerida'),
  fechaFin: z.string().optional(),
  asignatura: z.string().optional(),
  repositorio: z.string().url('URL inválida').optional().or(z.literal('')),
  enlaceDemo: z.string().url('URL inválida').optional().or(z.literal('')),
  nivel: z.number().min(1).max(6).optional(),
})

type FormData = z.infer<typeof schema>

export function CreateProjectPage() {
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  const [tecnologias, setTecnologias] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [tecnInput, setTecnInput] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [generatingTitle, setGeneratingTitle] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { categoria: 'academico' },
  })

  const hasErrors = Object.keys(errors).length > 0

  const descripcion = watch('descripcion')

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (files.length > 0) {
        const formData = new window.FormData()
        Object.entries(data).forEach(([k, v]) => {
          if (v !== undefined && v !== '' && !Number.isNaN(v)) formData.append(k, String(v))
        })
        if (tecnologias.length) formData.append('tecnologias', tecnologias.join(','))
        if (tags.length) formData.append('tags', tags.join(','))
        files.forEach(f => formData.append('imagen', f))
        return proyectosApi.crear(formData)
      } else {
        const payload: any = { ...data }
        if (tecnologias.length) payload.tecnologias = tecnologias.join(',')
        if (tags.length) payload.tags = tags.join(',')
        return proyectosApi.crear(payload)
      }
    },
    onSuccess: (res) => {
      const id = res.data?.data?._id || res.data?.proyecto?._id || res.data?._id
      toast({ title: 'Proyecto creado exitosamente' })
      setLocation(id ? `/proyectos/${id}` : '/mis-proyectos')
    },
    onError: (err: any) => {
      const msg = err.response?.data?.msg || 'Error al crear el proyecto'
      toast({ title: 'Error', description: msg, variant: 'destructive' })
    },
  })

  const handleGenerateTitle = async () => {
    if (!descripcion || descripcion.length < 20) {
      toast({ title: 'Escribe la descripción primero', description: 'Necesitas al menos 20 caracteres', variant: 'destructive' })
      return
    }
    setGeneratingTitle(true)
    try {
      const res = await iaApi.generarTitulo({ descripcion })
      const titulo = res.data?.data?.titulo || res.data?.titulo
      if (titulo) setValue('titulo', titulo)
    } catch {
      toast({ title: 'Error al generar título', variant: 'destructive' })
    } finally {
      setGeneratingTitle(false)
    }
  }

  const addTecnologia = () => {
    if (tecnInput.trim() && !tecnologias.includes(tecnInput.trim())) {
      setTecnologias(prev => [...prev, tecnInput.trim()])
      setTecnInput('')
    }
  }

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim().toLowerCase())) {
      setTags(prev => [...prev, tagInput.trim().toLowerCase()])
      setTagInput('')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || [])
    setFiles(prev => [...prev, ...newFiles].slice(0, 5))
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link href="/mis-proyectos" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Volver a mis proyectos
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans']">Crear proyecto</h1>
        <p className="text-muted-foreground">Comparte tu proyecto con la comunidad ESFOT</p>
      </div>

      <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-6">
        {/* Basic info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Información básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="descripcion-first">Descripción</Label>
              <Textarea
                id="descripcion-first"
                placeholder="Describe tu proyecto en detalle..."
                rows={4}
                {...register('descripcion')}
                data-testid="input-descripcion"
              />
              {errors.descripcion && <p className="text-xs text-destructive">{errors.descripcion.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="titulo">Título del proyecto</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateTitle}
                  disabled={generatingTitle}
                  className="gap-1.5 text-xs h-7"
                  data-testid="button-generate-title"
                >
                  <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                  {generatingTitle ? 'Generando...' : 'Sugerir con IA'}
                </Button>
              </div>
              <Input id="titulo" placeholder="Nombre de tu proyecto" {...register('titulo')} data-testid="input-titulo" />
              {errors.titulo && <p className="text-xs text-destructive">{errors.titulo.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Categoría</Label>
                <Select onValueChange={(v) => setValue('categoria', v as any)} defaultValue="academico">
                  <SelectTrigger data-testid="select-categoria">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="academico">Académico</SelectItem>
                    <SelectItem value="extracurricular">Extracurricular</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Nivel (1-6)</Label>
                <Input
                  type="number"
                  min="1"
                  max="6"
                  placeholder="Ej: 3"
                  onChange={e => {
                    const v = parseInt(e.target.value)
                    if (!isNaN(v)) setValue('nivel', v)
                    else setValue('nivel', undefined as any)
                  }}
                  data-testid="input-nivel"
                />
                {errors.nivel && <p className="text-xs text-destructive">{errors.nivel.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Carrera</Label>
              <Select onValueChange={(v) => setValue('carrera', v)}>
                <SelectTrigger data-testid="select-carrera">
                  <SelectValue placeholder="Selecciona tu carrera" />
                </SelectTrigger>
                <SelectContent>
                  {CARRERAS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.carrera && <p className="text-xs text-destructive">{errors.carrera.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="asignatura">Asignatura (opcional)</Label>
              <Input id="asignatura" placeholder="Ej: Programación Web" {...register('asignatura')} data-testid="input-asignatura" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fechaInicio">Fecha de inicio</Label>
                <Input id="fechaInicio" type="date" {...register('fechaInicio')} data-testid="input-fecha-inicio" />
                {errors.fechaInicio && <p className="text-xs text-destructive">{errors.fechaInicio.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fechaFin">Fecha de fin (opcional)</Label>
                <Input id="fechaFin" type="date" {...register('fechaFin')} data-testid="input-fecha-fin" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technologies */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Tecnologías y etiquetas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tecnologías utilizadas</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Ej: React, Python, Arduino..."
                  value={tecnInput}
                  onChange={e => setTecnInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTecnologia() } }}
                  data-testid="input-tecnologia"
                />
                <Button type="button" variant="outline" size="sm" onClick={addTecnologia}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tecnologias.map(t => (
                  <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs">
                    {t}
                    <button type="button" onClick={() => setTecnologias(prev => prev.filter(x => x !== t))}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Etiquetas (tags)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Ej: iot, machine-learning, web..."
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                  data-testid="input-tag"
                />
                <Button type="button" variant="outline" size="sm" onClick={addTag}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs">
                    #{t}
                    <button type="button" onClick={() => setTags(prev => prev.filter(x => x !== t))}><X className="h-3 w-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Links */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Enlaces externos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="repositorio">Repositorio (GitHub/GitLab)</Label>
              <Input id="repositorio" placeholder="https://github.com/..." {...register('repositorio')} data-testid="input-repositorio" />
              {errors.repositorio && <p className="text-xs text-destructive">{errors.repositorio.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enlaceDemo">Demo en vivo</Label>
              <Input id="enlaceDemo" placeholder="https://mi-proyecto.vercel.app" {...register('enlaceDemo')} data-testid="input-demo" />
              {errors.enlaceDemo && <p className="text-xs text-destructive">{errors.enlaceDemo.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Images */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-['Plus_Jakarta_Sans']">Imágenes del proyecto</CardTitle>
            <CardDescription>Agrega hasta 5 imágenes para mostrar tu proyecto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                data-testid="input-imagenes"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <ImageIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Haz clic para subir imágenes</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP hasta 5MB c/u</p>
              </label>
            </div>
            {files.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {files.map((f, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden border">
                    <img src={URL.createObjectURL(f)} alt="" className="w-full h-20 object-cover" />
                    <button
                      type="button"
                      onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/50 flex items-center justify-center text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Validation errors summary */}
        {hasErrors && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            Por favor completa los campos obligatorios antes de continuar.
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3 pb-8">
          <Button type="submit" variant="gradient" disabled={createMutation.isPending || isSubmitting} className="flex-1" data-testid="button-submit-create">
            {createMutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Creando proyecto...
              </span>
            ) : 'Crear proyecto'}
          </Button>
          <Link href="/mis-proyectos">
            <Button type="button" variant="outline">Cancelar</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
