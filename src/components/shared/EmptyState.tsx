import type { FC, SVGProps } from 'react'
import { Button } from '@/components/ui/button'
import { Link } from 'wouter'

type LucideIcon = FC<SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }>

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    href?: string
    onClick?: () => void
  }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      {Icon && (
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <h3 className="text-lg font-semibold mb-2 font-['Plus_Jakarta_Sans']">{title}</h3>
      {description && <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>}
      {action && (
        action.href ? (
          <Link href={action.href}>
            <Button variant="gradient">{action.label}</Button>
          </Link>
        ) : (
          <Button variant="gradient" onClick={action.onClick}>{action.label}</Button>
        )
      )}
    </div>
  )
}
