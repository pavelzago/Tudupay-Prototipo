import type { ReactNode } from 'react'
import errorIcon from '../assets/icons/error-outline.svg'

/** Fila de error con ícono material-symbols:error-outline-rounded. */
export function ErrorMessage({ children, size = 'body1', className = '' }: { children: ReactNode; size?: 'body1' | 'body2'; className?: string }) {
  const text = size === 'body1' ? 'text-body1' : 'text-body2'
  return (
    <div className={`flex w-full items-start gap-2 ${className}`} role="alert">
      <span className="relative size-6 shrink-0">
        <img alt="" className="absolute inset-0 block size-full max-w-none" src={errorIcon} />
      </span>
      <p className={`${text} text-error`}>{children}</p>
    </div>
  )
}
