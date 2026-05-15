import { Link } from 'wouter'
import { Heart, Eye, MessageCircle, Calendar, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatDateShort, getInitials, truncateText } from '@/lib/utils'

interface ProjectCardProps {
  project: any
  onLike?: (id: string) => void
  hasLiked?: boolean
}

const categoriaColors: Record<string, string> = {
  academico: 'info',
  extracurricular: 'success',
}

const estadoColors: Record<string, string> = {
  pendiente: 'warning',
  aprobado: 'success',
  rechazado: 'destructive',
}

export function ProjectCard({ project, onLike, hasLiked }: ProjectCardProps) {
  const autor = project.autor

  return (
    <div
      className="group rounded-xl border border-border bg-card overflow-hidden card-hover"
      data-testid={`card-project-${project._id}`}
    >
      {/* Image */}
      <div className="relative h-44 bg-gradient-to-br from-primary/10 to-accent/10 overflow-hidden">
        {project.imagenes?.[0] ? (
          <img
            src={project.imagenes[0]}
            alt={project.titulo}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-4xl font-bold gradient-text opacity-30 font-['Plus_Jakarta_Sans']">
              {project.titulo.charAt(0)}
            </div>
          </div>
        )}
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge variant={categoriaColors[project.categoria] as any || 'secondary'} className="text-[10px] capitalize">
            {project.categoria}
          </Badge>
          {project.estado && project.estado !== 'aprobado' && (
            <Badge variant={estadoColors[project.estado] as any || 'secondary'} className="text-[10px] capitalize">
              {project.estado}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Link href={`/proyectos/${project._id}`}>
          <h3 className="font-semibold text-sm leading-snug mb-1.5 group-hover:text-primary transition-colors line-clamp-2 cursor-pointer font-['Plus_Jakarta_Sans']">
            {project.titulo}
          </h3>
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {truncateText(project.descripcion || '', 120)}
        </p>

        {/* Tags */}
        {project.tecnologias?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {project.tecnologias.slice(0, 3).map((tec: string) => (
              <span key={tec} className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
                {tec}
              </span>
            ))}
            {project.tecnologias.length > 3 && (
              <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
                +{project.tecnologias.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div className="flex items-center gap-1.5">
            {autor && (
              <>
                <Avatar className="h-5 w-5">
                  <AvatarImage src={autor.fotoPerfil?.url} />
                  <AvatarFallback className="text-[8px]">
                    {typeof autor === 'object' ? getInitials(autor.nombre || '', autor.apellido || '') : '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground truncate max-w-[80px]">
                  {typeof autor === 'object' ? `${autor.nombre} ${autor.apellido}` : 'Autor'}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <button
              onClick={() => onLike?.(project._id)}
              className={`flex items-center gap-0.5 text-xs hover:text-red-500 transition-colors ${hasLiked ? 'text-red-500' : ''}`}
              data-testid={`button-like-${project._id}`}
            >
              <Heart className={`h-3.5 w-3.5 ${hasLiked ? 'fill-red-500' : ''}`} />
              {project.likes?.length || 0}
            </button>
            <span className="flex items-center gap-0.5 text-xs">
              <Eye className="h-3.5 w-3.5" />
              {project.vistas || 0}
            </span>
            <span className="flex items-center gap-0.5 text-xs">
              <MessageCircle className="h-3.5 w-3.5" />
              {project.comentarios?.length || 0}
            </span>
          </div>
        </div>

        {project.repositorio && (
          <a
            href={project.repositorio}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline mt-2"
          >
            <ExternalLink className="h-3 w-3" /> Repositorio
          </a>
        )}
      </div>
    </div>
  )
}
