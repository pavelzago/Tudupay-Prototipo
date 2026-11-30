import type { ReactNode } from 'react'
import glow from '../assets/brand/glow-bottom.svg'

/** Atom · Background General: degradado + "Brillo de fondo" inferior.
 * layout="fixed" → altura exacta del contenedor (header+scroll+menu fijos). */
export function Screen({ children, glowTop = 843, glow: showGlow = true, layout }: { children: ReactNode; glowTop?: number; glow?: boolean; layout?: 'fixed' }) {
  const h = layout === 'fixed' ? 'h-full' : 'min-h-full'
  return (
    <div className={`relative ${h} w-full overflow-hidden bg-gradient-to-b from-bg-up to-bg-down`}>
      {showGlow && (<div
        className="pointer-events-none absolute left-0 size-[402px]"
        style={{ top: glowTop }}
        aria-hidden
      >
        <div className="absolute inset-[-24.88%]">
          <img alt="" className="block size-full max-w-none" src={glow} />
        </div>
      </div>)}
      <div className={`relative ${h}`}>{children}</div>
    </div>
  )
}
