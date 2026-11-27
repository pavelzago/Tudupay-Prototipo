import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Level = 'primary' | 'outline' | 'tertiary'

const base =
  'relative inline-flex min-h-12 items-center justify-center gap-[10px] rounded-md px-4 py-2 text-body2 font-medium whitespace-nowrap transition-colors'

const levels: Record<Level, string> = {
  primary:
    'border border-primary bg-primary text-primary-text active:brightness-95 disabled:cursor-default disabled:border-primary-disabled disabled:bg-primary-disabled disabled:text-primary-disabled-text',
  outline: 'border border-outline text-muted active:bg-white/5',
  tertiary: 'text-primary active:opacity-70',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  level?: Level
  icon?: string
  children: ReactNode
}

/** Botón (Buttons · size m = 48px). */
export function Button({ level = 'primary', icon, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={`${base} ${levels[level]} ${className}`} {...rest}>
      {icon && (
        <span className="relative size-6 shrink-0">
          <img alt="" className="absolute inset-0 block size-full max-w-none" src={icon} />
        </span>
      )}
      {children}
    </button>
  )
}
