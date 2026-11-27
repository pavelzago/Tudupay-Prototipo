import type { ButtonHTMLAttributes, ReactNode } from 'react'
import loader from '../assets/icons/loader.svg'

type Level = 'primary' | 'secondary' | 'outline' | 'tertiary'

const base =
  'relative inline-flex items-center justify-center gap-[10px] rounded-md px-4 text-body2 font-medium whitespace-nowrap transition-colors'
const sizes = { m: 'min-h-12 py-2', s: 'h-10 min-h-10 py-1' }

const levels: Record<Level, string> = {
  primary:
    'border border-primary bg-primary text-primary-text active:brightness-95 disabled:cursor-default disabled:border-primary-disabled disabled:bg-primary-disabled disabled:text-primary-disabled-text',
  secondary: 'border-[1.5px] border-[#2c2f3a4d] bg-white/5 text-primary active:bg-white/10',
  outline: 'border border-outline text-muted active:bg-white/5',
  tertiary: 'text-primary active:opacity-70',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  level?: Level
  icon?: string
  /** Estado "Loader" de Figma: botón primario con el ícono codex:loader girando */
  loading?: boolean
  /** m = 48px (por defecto), s = 40px */
  size?: 'm' | 's'
  children: ReactNode
}

/** Botón (Buttons · size m = 48px). */
export function Button({
  level = 'primary',
  size = 'm',
  icon,
  loading,
  className = '',
  children,
  type = 'button',
  disabled,
  ...rest
}: Props) {
  const loadingCls = loading ? 'pointer-events-none' : ''
  return (
    <button
      type={type}
      disabled={disabled && !loading}
      aria-busy={loading || undefined}
      className={`${base} ${sizes[size]} ${levels[level]} ${loadingCls} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="relative size-6 shrink-0 animate-spin">
          <img alt="Cargando" className="absolute inset-0 block size-full max-w-none" src={loader} />
        </span>
      ) : (
        <>
          {icon && (
            <span className="relative size-6 shrink-0">
              <img alt="" className="absolute inset-0 block size-full max-w-none" src={icon} />
            </span>
          )}
          {children}
        </>
      )}
    </button>
  )
}
