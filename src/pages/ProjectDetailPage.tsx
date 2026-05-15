import { useState } from 'react'
import { useParams, Link } from 'wouter'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { proyectosApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { useToast } from '@/hooks/use-toast'
import { formatDate, getInitials } from '@/lib/utils'
import {
  Heart, Eye, MessageCircle, Calendar, ExternalLink, Github, Tag,
  GraduationCap, Trash2, ArrowLeft, Share2, BookOpen
} from 'lucide-react'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [comentario, setComentario] = useState('')
  const [hasLiked, setHasLiked] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['proyecto', id],
    queryFn: () => proyectosApi.obtener(id!).then(r => r.data),
    enabled: !!id,
  })

  const proyecto = data?.proyecto || data

  const likeMutation = useMutation({
    mutationFn: () => hasLiked ? proyectosApi.quitarLike(id!) : proyectosApi.agregarLike(id!),
    onSuccess: () => {
      setHasLiked(!hasLiked)
      queryClient.invalidateQueries({ queryKey: ['proyecto', id] })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo procesar el like', variant: 'destructive' }),
  })

  const comentarioMutation = useMutation({
    mutationFn: () => proyectosApi.agregarComentario(id!, { texto: comentario }),
    onSuccess: () => {
      setComentario('')
      queryClient.invalidateQueries({ queryKey: ['proyecto', id] })
      toast({ title: 'Comentario agregado', variant: 'default' })
    },
    onError: () => toast({ title: 'Error', description: 'No se pudo agregar el comentario', variant: 'destructive' }),
  })

  const deleteComentarioMutation = useMutation({
    mutationFn: (comentarioId: string) => proyectosApi.eliminarComentario(id!, comentarioId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proyecto', id] })
      toast({ title: 'Comentario eliminado', variant: 'default' })
    },
  })

  if (isLoading) return <PageLoader />
  if (!proyecto) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <h2 className="text-2xl font-bold mb-4">Proyecto no encontrado</h2>
      <Link href="/proyectos"><Button variant="outline">Volver a proyectos</Button></Link>
    </div>
  )

  const autor = proyecto.autor
  const likesCount = proyecto.likes?.length || 0
  const isAuthor = user && autor && user._id === (typeof autor === 'object' ? autor._id : autor)
  const categoriaColor = proyecto.categoria === 'academico' ? 'info' : 'success'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back */}
      <Link href="/proyectos" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Volver a proyectos
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant={categoriaColor as any} className="capitalize">{proyecto.categoria}</Badge>
          {proyecto.carrera && <Badge variant="outline" className="text-xs">{proyecto.carrera.replace('Tecnología en ', '')}</Badge>}
          {proyecto.nivel && <Badge variant="outline" className="text-xs">Nivel {proyecto.nivel}</Badge>}
          {proyecto.asignatura && <Badge variant="outline" className="text-xs">{proyecto.asignatura}</Badge>}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-['Plus_Jakarta_Sans'] mb-4 leading-tight">{proyecto.titulo}</h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
          <span className="flex items-center gap-1.5">
            <Eye className="h-4 w-4" /> {proyecto.vistas || 0} vistas
          </span>
          <span className="flex items-center gap-1.5">
            <Heart className={`h-4 w-4 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} /> {likesCount} likes
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle className="h-4 w-4" /> {proyecto.comentarios?.length || 0} comentarios
          </span>
          {proyecto.fechaInicio && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> {formatDate(proyecto.fechaInicio)}
            </span>
          )}
        </div>
      </div>

      {/* Images */}
      {proyecto.imagenes?.length > 0 && (
        <div className="mb-8 rounded-xl overflow-hidden border">
          <img
            src={proyecto.imagenes[0]}
            alt={proyecto.titulo}
            className="w-full max-h-96 object-cover"
          />
          {proyecto.imagenes.length > 1 && (
            <div className="grid grid-cols-3 gap-1 mt-1">
              {proyecto.imagenes.slice(1, 4).map((img: string, i: number) => (
                <img key={i} src={img} alt="" className="w-full h-24 object-cover" />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold font-['Plus_Jakarta_Sans'] mb-3">Descripción</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{proyecto.descripcion}</p>
          </div>

          {/* Technologies */}
          {proyecto.tecnologias?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold font-['Plus_Jakarta_Sans'] mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4" /> Tecnologías
              </h2>
              <div className="flex flex-wrap gap-2">
                {proyecto.tecnologias.map((tec: string) => (
                  <span key={tec} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    {tec}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {proyecto.tags?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold font-['Plus_Jakarta_Sans'] mb-3">Etiquetas</h2>
              <div className="flex flex-wrap gap-2">
                {proyecto.tags.map((tag: string) => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {proyecto.documentos?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold font-['Plus_Jakarta_Sans'] mb-3">Documentos</h2>
              <div className="space-y-2">
                {proyecto.documentos.map((doc: any, i: number) => (
                  <a
                    key={i}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 rounded-lg border hover:bg-muted transition-colors text-sm"
                  >
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    {doc.nombre || 'Documento'}
                    <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3 py-4 border-t border-b">
            <Button
              variant={hasLiked ? 'destructive' : 'outline'}
              size="sm"
              onClick={() => {
                if (!user) { toast({ title: 'Inicia sesión para dar like', variant: 'destructive' }); return }
                likeMutation.mutate()
              }}
              className="gap-2"
              data-testid="button-like"
            >
              <Heart className={`h-4 w-4 ${hasLiked ? 'fill-white' : ''}`} />
              {hasLiked ? 'Quitar like' : 'Me gusta'} ({likesCount})
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { navigator.clipboard.writeText(window.location.href); toast({ title: 'Enlace copiado' }) }}
              className="gap-2"
              data-testid="button-share"
            >
              <Share2 className="h-4 w-4" /> Compartir
            </Button>
            {isAuthor && (
              <Link href={`/proyectos/${id}/editar`}>
                <Button variant="outline" size="sm" data-testid="button-edit-project">Editar proyecto</Button>
              </Link>
            )}
          </div>

          {/* Comments */}
          <div>
            <h2 className="text-lg font-semibold font-['Plus_Jakarta_Sans'] mb-4 flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Comentarios ({proyecto.comentarios?.length || 0})
            </h2>
            {user && (
              <div className="mb-6 space-y-2">
                <Textarea
                  placeholder="Escribe un comentario..."
                  value={comentario}
                  onChange={e => setComentario(e.target.value)}
                  rows={3}
                  data-testid="input-comentario"
                />
                <Button
                  size="sm"
                  variant="gradient"
                  onClick={() => comentario.trim() && comentarioMutation.mutate()}
                  disabled={!comentario.trim() || comentarioMutation.isPending}
                  data-testid="button-submit-comentario"
                >
                  Comentar
                </Button>
              </div>
            )}
            <div className="space-y-4">
              {proyecto.comentarios?.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">No hay comentarios aún. ¡Sé el primero!</p>
              )}
              {proyecto.comentarios?.map((com: any) => (
                <div key={com._id} className="flex gap-3 p-3 rounded-lg bg-muted/40" data-testid={`comentario-${com._id}`}>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={com.estudiante?.fotoPerfil?.url} />
                    <AvatarFallback className="text-xs">
                      {com.estudiante ? getInitials(com.estudiante.nombre || '', com.estudiante.apellido || '') : '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-medium">
                        {com.estudiante ? `${com.estudiante.nombre} ${com.estudiante.apellido}` : 'Usuario'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{formatDate(com.fecha)}</span>
                        {(user?._id === com.estudiante?._id || isAuthor) && (
                          <button
                            onClick={() => deleteComentarioMutation.mutate(com._id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                            data-testid={`button-delete-comentario-${com._id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{com.texto}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Author */}
          <div className="rounded-xl border bg-card p-4">
            <h3 className="text-sm font-semibold mb-3">Autor</h3>
            {autor && typeof autor === 'object' ? (
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={autor.fotoPerfil?.url} />
                  <AvatarFallback>{getInitials(autor.nombre || '', autor.apellido || '')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{autor.nombre} {autor.apellido}</p>
                  <p className="text-xs text-muted-foreground capitalize">{autor.rol}</p>
                  {autor.carrera && <p className="text-xs text-muted-foreground">{autor.carrera.replace('Tecnología en ', '')}</p>}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Información no disponible</p>
            )}
          </div>

          {/* Collaborators */}
          {proyecto.colaboradores?.length > 0 && (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <GraduationCap className="h-4 w-4" /> Colaboradores
              </h3>
              <div className="space-y-2">
                {proyecto.colaboradores.map((col: any) => (
                  typeof col === 'object' && (
                    <div key={col._id} className="flex items-center gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={col.fotoPerfil?.url} />
                        <AvatarFallback className="text-xs">{getInitials(col.nombre || '', col.apellido || '')}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{col.nombre} {col.apellido}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {/* Links */}
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <h3 className="text-sm font-semibold mb-3">Enlaces</h3>
            {proyecto.repositorio && (
              <a href={proyecto.repositorio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                <Github className="h-4 w-4" /> Repositorio
              </a>
            )}
            {proyecto.enlaceDemo && (
              <a href={proyecto.enlaceDemo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                <ExternalLink className="h-4 w-4" /> Demo en vivo
              </a>
            )}
            {!proyecto.repositorio && !proyecto.enlaceDemo && (
              <p className="text-xs text-muted-foreground">Sin enlaces externos</p>
            )}
          </div>

          {/* Dates */}
          <div className="rounded-xl border bg-card p-4">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Fechas
            </h3>
            {proyecto.fechaInicio && <p className="text-xs text-muted-foreground">Inicio: {formatDate(proyecto.fechaInicio)}</p>}
            {proyecto.fechaFin && <p className="text-xs text-muted-foreground">Fin: {formatDate(proyecto.fechaFin)}</p>}
            <p className="text-xs text-muted-foreground mt-1">Publicado: {formatDate(proyecto.createdAt)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
