import type { ReactNode } from 'react'
import { Screen } from './Screen'
import { Logo } from './Logo'

/**
 * Plantilla de las pantallas de autenticación (frame de 402 × 874):
 * logo centrado arriba y contenido de 338px centrado verticalmente, como en Figma.
 */
export function AuthLayout({ logoTop = 117, children }: { logoTop?: number; children: ReactNode }) {
  return (
    <Screen>
      <div className="relative min-h-[874px]">
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: logoTop }}>
          <Logo />
        </div>
        <div className="absolute top-1/2 left-8 flex w-[338px] -translate-y-1/2 flex-col items-start gap-10">
          {children}
        </div>
      </div>
    </Screen>
  )
}

export function TextBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <p className="text-[18px] leading-6 font-semibold text-title">{title}</p>
      <p className="text-body2 text-subtitle">{children}</p>
    </div>
  )
}
