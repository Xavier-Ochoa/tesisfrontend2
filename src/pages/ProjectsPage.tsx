import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { proyectosApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { ProjectCard } from '@/components/shared/ProjectCard'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { BookOpen, Filter } from 'lucide-react'
import { CARRERAS } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

export function ProjectsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [categoria, setCategoria] = useState<string>('todas')
  const [carreraFilter, setCarreraFilter] = useState<string>('todas')
  const [likedProjects, setLikedProjects] = useState<Set<string>>(new Set())

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['proyectos', categoria, carreraFilter],
    queryFn: async () => {
      if (carreraFilter !== 'todas') {
        const r = await proyectosApi.porCarrera(carreraFilter)
        return r.data
      }
      if (categoria !== 'todas') {
        const r = await proyectosApi.porCategoria(categoria)
        return r.data
      }
      const r = await proyectosApi.listar()
      return r.data
    },
    retry: 1,
  })

  const proyectos = Array.isArray(data) ? data : data?.proyectos || data?.data || []

  const handleLike = async (id: string) => {
    if (!user) {
      toast({ title: 'Inicia sesión', description: 'Debes iniciar sesión para dar like', variant: 'destructive' })
      return
    }
    try {
      if (likedProjects.has(id)) {
        await proyectosApi.quitarLike(id)
        setLikedProjects(prev => { const s = new Set(prev); s.delete(id); return s })
      } else {
        await proyectosApi.agregarLike(id)
        setLikedProjects(prev => new Set([...prev, id]))
      }
      refetch()
    } catch {
      toast({ title: 'Error', description: 'No se pudo procesar el like', variant: 'destructive' })
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans'] mb-2">Proyectos</h1>
        <p className="text-muted-foreground">Descubre los proyectos de la comunidad ESFOT</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8 items-center">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" />
          Filtros:
        </div>
        <div className="flex flex-wrap gap-2">
          {['todas', 'academico', 'extracurricular'].map(cat => (
            <Button
              key={cat}
              size="sm"
              variant={categoria === cat ? 'default' : 'outline'}
              onClick={() => { setCategoria(cat); setCarreraFilter('todas') }}
              className="capitalize"
              data-testid={`filter-categoria-${cat}`}
            >
              {cat === 'todas' ? 'Todas' : cat === 'academico' ? 'Académicos' : 'Extracurriculares'}
            </Button>
          ))}
        </div>
        <Select value={carreraFilter} onValueChange={(v) => { setCarreraFilter(v); setCategoria('todas') }}>
          <SelectTrigger className="w-auto min-w-[180px] h-9 text-sm" data-testid="select-carrera">
            <SelectValue placeholder="Carrera" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las carreras</SelectItem>
            {CARRERAS.map(c => (
              <SelectItem key={c} value={c}>{c.replace('Tecnología en ', '')}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      {!isLoading && (
        <div className="mb-5 flex items-center gap-2">
          <Badge variant="secondary">{proyectos.length} proyectos</Badge>
          {carreraFilter !== 'todas' && <Badge variant="outline">{carreraFilter.replace('Tecnología en ', '')}</Badge>}
          {categoria !== 'todas' && <Badge variant="outline" className="capitalize">{categoria}</Badge>}
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <PageLoader />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
            <BookOpen className="h-8 w-8 text-destructive" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Error al cargar proyectos</h3>
          <p className="text-sm text-muted-foreground mb-6">No se pudo conectar con el servidor. Intenta nuevamente.</p>
          <Button onClick={() => refetch()} variant="outline">Reintentar</Button>
        </div>
      ) : proyectos.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No hay proyectos"
          description="No se encontraron proyectos con los filtros seleccionados."
          action={{ label: 'Ver todos los proyectos', onClick: () => { setCategoria('todas'); setCarreraFilter('todas') } }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
          {proyectos.map((project: any) => (
            <ProjectCard
              key={project._id}
              project={project}
              onLike={handleLike}
              hasLiked={likedProjects.has(project._id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
