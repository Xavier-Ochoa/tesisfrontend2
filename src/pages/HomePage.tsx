import { useState, useEffect } from 'react'
import { Link } from 'wouter'
import { useQuery } from '@tanstack/react-query'
import { proyectosApi, authApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProjectCard } from '@/components/shared/ProjectCard'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { BookOpen, Star, Users, TrendingUp, ArrowRight, Search, Sparkles } from 'lucide-react'

export function HomePage() {
  const { user } = useAuth()
  const [bgImage, setBgImage] = useState<string>('')
  const [quote, setQuote] = useState<{ text: string; author: string } | null>(null)

  const { data: destacados, isLoading } = useQuery({
    queryKey: ['proyectos-destacados'],
    queryFn: () => proyectosApi.destacados().then(r => r.data),
  })

  const { data: recientes } = useQuery({
    queryKey: ['proyectos-recientes'],
    queryFn: () => proyectosApi.listar({ limit: 6, sort: '-createdAt' }).then(r => r.data),
  })

  useEffect(() => {
    authApi.randomImage('technology university').then(r => setBgImage(r.data.imageUrl)).catch(() => {})
    authApi.frases().then(r => setQuote(r.data)).catch(() => {})
  }, [])

  const stats = [
    { label: 'Proyectos publicados', value: '100+', icon: BookOpen },
    { label: 'Estudiantes activos', value: '500+', icon: Users },
    { label: 'Tecnologías usadas', value: '50+', icon: Sparkles },
    { label: 'Vistas totales', value: '10K+', icon: TrendingUp },
  ]

  const proyectos = destacados?.data || destacados || []
  const recientesData = recientes?.data || recientes || []

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: bgImage ? `url(${bgImage})` : undefined }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-accent/70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="max-w-3xl animate-fade-in">
            <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-white/30 text-xs">
              Escuela de Formación de Tecnólogos - EPN
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight font-['Plus_Jakarta_Sans']">
              Proyectos que{' '}
              <span className="text-accent-foreground opacity-90">transforman</span>{' '}
              el futuro
            </h1>
            <p className="text-lg text-white/85 mb-8 max-w-xl leading-relaxed">
              Descubre los proyectos académicos y extracurriculares de los estudiantes de la ESFOT. Comparte, colabora e inspira a la próxima generación de tecnólogos.
            </p>
            {quote && (
              <div className="mb-8 p-3 rounded-lg bg-white/10 border border-white/20 max-w-lg">
                <p className="text-sm text-white/90 italic">"{quote.text}"</p>
                {quote.author && <p className="text-xs text-white/60 mt-1">— {quote.author}</p>}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href="/proyectos">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg" data-testid="button-explore">
                  Explorar proyectos <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
              {!user && (
                <Link href="/registro">
                  <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-join">
                    Únete ahora
                  </Button>
                </Link>
              )}
              {user && (
                <Link href="/proyectos/nuevo">
                  <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-create-project">
                    Publicar proyecto
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
        {/* Search bar floating */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <Link href="/buscar">
            <div className="flex items-center gap-3 bg-white rounded-xl shadow-xl px-5 py-3.5 max-w-2xl cursor-pointer hover:shadow-2xl transition-shadow border border-border/20">
              <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground text-sm">Buscar proyectos por título, tecnología, carrera...</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card border-b py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold font-['Plus_Jakarta_Sans']">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Proyectos destacados</h2>
              </div>
              <p className="text-muted-foreground text-sm">Los proyectos con más vistas e interacciones</p>
            </div>
            <Link href="/proyectos">
              <Button variant="outline" size="sm" className="hidden sm:flex gap-1">
                Ver todos <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {isLoading ? (
            <PageLoader />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {proyectos.slice(0, 6).map((project: any) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-14 bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans'] mb-8">Explorar por categoría</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Link href="/proyectos?categoria=academico">
              <div className="group rounded-xl border bg-card p-6 card-hover cursor-pointer">
                <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold font-['Plus_Jakarta_Sans'] mb-1">Proyectos Académicos</h3>
                <p className="text-sm text-muted-foreground">Trabajos de investigación, tesis, proyectos de asignatura y más.</p>
                <div className="flex items-center gap-1 mt-3 text-primary text-sm font-medium">
                  Explorar <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
            <Link href="/proyectos?categoria=extracurricular">
              <div className="group rounded-xl border bg-card p-6 card-hover cursor-pointer">
                <div className="h-12 w-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold font-['Plus_Jakarta_Sans'] mb-1">Proyectos Extracurriculares</h3>
                <p className="text-sm text-muted-foreground">Iniciativas personales, startups, proyectos de innovación y emprendimiento.</p>
                <div className="flex items-center gap-1 mt-3 text-primary text-sm font-medium">
                  Explorar <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Projects */}
      {recientesData.length > 0 && (
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Proyectos recientes</h2>
                <p className="text-muted-foreground text-sm">Los últimos proyectos publicados</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {recientesData.slice(0, 6).map((project: any) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {!user && (
        <section className="py-16 gradient-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4 font-['Plus_Jakarta_Sans']">
              ¿Eres estudiante de la ESFOT?
            </h2>
            <p className="text-white/85 mb-8 max-w-lg mx-auto">
              Registra tu cuenta institucional y comienza a compartir tus proyectos con la comunidad.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/registro">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90" data-testid="button-cta-register">
                  Crear cuenta institucional
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-cta-login">
                  Iniciar sesión
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
