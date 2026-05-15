import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('es-EC', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDateShort(date: string | Date) {
  return new Date(date).toLocaleDateString('es-EC', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function getInitials(nombre: string, apellido: string) {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase()
}

export const CARRERAS = [
  'Tecnología en Desarrollo de Software',
  'Tecnología en Electrónica y Automatización',
  'Tecnología en Redes y Telecomunicaciones',
  'Tecnología en Electromecánica',
  'Tecnología en Agua y Saneamiento Ambiental',
  'Tecnología en Procesamiento de Alimentos',
]

export const CATEGORIAS = ['academico', 'extracurricular'] as const

export const ESTADOS = ['pendiente', 'aprobado', 'rechazado'] as const

export const ROLES = ['estudiante', 'docente', 'admin'] as const
