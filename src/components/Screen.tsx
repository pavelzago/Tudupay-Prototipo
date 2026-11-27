import type { ReactNode } from 'react'
import glow from '../assets/brand/glow-bottom.svg'

/** Atom · Background General: degradado + "Brillo de fondo" inferior. */
export function Screen({ children, glowTop = 843, glow: showGlow = true }: { children: ReactNode; glowTop?: number; glow?: boolean }) {
  return (
    <div className="relative min-h-full w-full overflow-hidden bg-gradient-to-b from-bg-up to-bg-down">
      {showGlow && (<div
        className="pointer-events-none absolute left-0 size-[402px]"
        style={{ top: glowTop }}
        aria-hidden
      >
        <div className="absolute inset-[-24.88%]">
          <img alt="" className="block size-full max-w-none" src={glow} />
        </div>
      </div>)}
      <div className="relative min-h-full">{children}</div>
    </div>
  )
}
