import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { proyectosApi } from '@/lib/api'
import { ProjectCard } from '@/components/shared/ProjectCard'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Search, X } from 'lucide-react'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['buscar', activeQuery],
    queryFn: () => proyectosApi.buscar({ q: activeQuery }).then(r => r.data),
    enabled: activeQuery.length > 1,
  })

  const proyectos = Array.isArray(data) ? data : data?.proyectos || data?.data || []

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setActiveQuery(query)
  }

  const clearSearch = () => {
    setQuery('')
    setActiveQuery('')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-['Plus_Jakarta_Sans'] mb-2">Buscar proyectos</h1>
        <p className="text-muted-foreground">Encuentra proyectos por título, descripción, tecnología o etiqueta</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar proyectos..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="pl-9 pr-9"
            data-testid="input-search"
          />
          {query && (
            <button type="button" onClick={clearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button type="submit" variant="gradient" data-testid="button-search">Buscar</Button>
      </form>

      {activeQuery && (
        <div className="mb-5">
          <Badge variant="secondary">Resultados para: "{activeQuery}"</Badge>
        </div>
      )}

      {!activeQuery ? (
        <div className="text-center py-16">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2 font-['Plus_Jakarta_Sans']">Escribe para buscar</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Ingresa al menos 2 caracteres para buscar proyectos por título, descripción, tecnologías o etiquetas.
          </p>
        </div>
      ) : isLoading ? (
        <PageLoader />
      ) : proyectos.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Sin resultados"
          description={`No encontramos proyectos para "${activeQuery}". Intenta con otros términos.`}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
          {proyectos.map((project: any) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
