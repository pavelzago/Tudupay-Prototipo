import type { ReactNode } from 'react'
import { Icon } from './MaskIcon'
import chevron from '../assets/icons/chevron-right-light.svg'

/** ListItem · Container Plain, trailing flecha, divisor fuerte opcional. */
export function ListItem({
  leading,
  title,
  subtitle,
  divider = true,
  onClick,
}: {
  leading?: ReactNode
  title: string
  subtitle?: string
  divider?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" onClick={onClick} className="relative flex w-full items-center gap-2 py-3 text-left active:opacity-80">
      {leading}
      <div className="flex min-w-px flex-1 flex-col items-start gap-1 overflow-clip">
        <p className="w-full text-body2 text-strong">{title}</p>
        {subtitle && <p className="w-full text-[12px] leading-4 text-body">{subtitle}</p>}
      </div>
      <Icon src={chevron} />
      {divider && <div className="absolute right-0 bottom-0 left-0 h-px bg-divider" />}
    </button>
  )
}
