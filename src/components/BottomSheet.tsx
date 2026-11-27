import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Hoja inferior: fondo oscurecido (rgba(0,14,53,0.28) + blur 2) y panel con
 * "Background Modal" (blur 60) y esquinas superiores de 16px.
 */
export function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => setTarget(document.getElementById('phone-overlay')), [])
  useEffect(() => {
    if (!open) return setShown(false)
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [open])

  if (!open || !target) return null

  return createPortal(
    <div className="absolute inset-0">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className={`absolute inset-0 bg-[#000e3547] backdrop-blur-[2px] transition-opacity duration-200 ${shown ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        role="dialog"
        className={`absolute bottom-0 left-0 flex w-full flex-col items-start justify-center gap-4 overflow-clip rounded-t-[16px] px-8 py-6 shadow-[0_-4px_4px_#041225] transition-transform duration-300 ease-out ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="absolute inset-0 bg-[#4c556e1a] backdrop-blur-[60px]" />
        <div className="relative flex w-full flex-col items-start gap-4">{children}</div>
      </div>
    </div>,
    target,
  )
}
