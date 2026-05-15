import { Link } from 'wouter'
import { BookOpen, Heart } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
                <BookOpen className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-bold text-sm font-['Plus_Jakarta_Sans']">PoliExpo ESFOT</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Plataforma digital para centralizar y publicar proyectos académicos y extracurriculares de la Escuela de Formación de Tecnólogos - EPN.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Explorar</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/proyectos" className="hover:text-foreground transition-colors">Todos los proyectos</Link></li>
              <li><Link href="/proyectos?categoria=academico" className="hover:text-foreground transition-colors">Proyectos académicos</Link></li>
              <li><Link href="/proyectos?categoria=extracurricular" className="hover:text-foreground transition-colors">Proyectos extracurriculares</Link></li>
              <li><Link href="/buscar" className="hover:text-foreground transition-colors">Buscar proyectos</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Comunidad</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/registro" className="hover:text-foreground transition-colors">Registrarse</Link></li>
              <li><Link href="/login" className="hover:text-foreground transition-colors">Iniciar sesión</Link></li>
              <li><Link href="/donacion" className="hover:text-foreground transition-colors">Apoyar la plataforma</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © 2025 PoliExpo ESFOT - EPN. Todos los derechos reservados.
          </p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            Hecho con <Heart className="h-3 w-3 text-red-500 fill-red-500" /> para la comunidad ESFOT
          </p>
        </div>
      </div>
    </footer>
  )
}
