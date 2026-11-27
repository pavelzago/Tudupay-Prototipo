import type { ReactNode } from 'react'
import { Icon } from './MaskIcon'
import chevron from '../assets/icons/chevron-right-white.svg'

/** Tarjeta de lista (Surface/Card, p 16, radio 8, gap 16). */
export function SettingsCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex w-full flex-col items-start gap-4 overflow-clip rounded-[8px] bg-[#4c556e33] p-4 ${className}`}>{children}</div>
  )
}

/** Fila con ícono 24, texto 14 Text/Default/Body y flecha o elemento al final. */
export function SettingsRow({
  icon,
  label,
  onClick,
  trailing,
}: {
  icon?: ReactNode
  label: ReactNode
  onClick?: () => void
  trailing?: ReactNode | false
}) {
  const content = (
    <>
      <span className="flex items-start gap-2">
        {icon}
        <span className="text-body2 whitespace-nowrap text-body">{label}</span>
      </span>
      {trailing === undefined ? <Icon src={chevron} /> : trailing}
    </>
  )
  return onClick ? (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between text-left active:opacity-70">
      {content}
    </button>
  ) : (
    <div className="flex w-full items-center justify-between">{content}</div>
  )
}

/** Interruptor (Contenedor 40 × 20). */
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-10 shrink-0 rounded-[10px] transition-colors ${on ? 'bg-[#0eb5994d]' : 'bg-[#4c556e66]'}`}
    >
      <span className={`absolute top-[1.5px] size-[17px] rounded-full transition-all ${on ? 'left-[21px] bg-primary' : 'left-[1.5px] bg-[#8891a7]'}`} />
    </button>
  )
}
