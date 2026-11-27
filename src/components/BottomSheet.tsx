import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Hoja inferior: fondo oscurecido (rgba(0,14,53,0.28) + blur 2) y panel con
 * "Background Modal" y esquinas superiores de 16px.
 * variant "menu" = px 32 / py 24 / blur 60 (Depósito, Enviar)
 * variant "confirm" = px 24 / py 32 / blur 200 (confirmaciones)
 */
export function BottomSheet({
  open,
  onClose,
  children,
  variant = 'menu',
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  variant?: 'menu' | 'confirm' | 'form' | 'request'
}) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => setTarget(document.getElementById('phone-overlay')), [])
  useEffect(() => {
    if (!open) return setShown(false)
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [open])

  if (!open || !target) return null

  const panel =
    variant === 'request'
      ? { pad: 'p-8 gap-6', blur: 'backdrop-blur-[60px]', shadow: 'shadow-[0_-4px_4px_#041225]', inner: 'gap-6' }
      : variant === 'menu'
      ? { pad: 'px-8 py-6 gap-4', blur: 'backdrop-blur-[60px]', shadow: 'shadow-[0_-4px_4px_#041225]', inner: 'gap-4' }
      : variant === 'form'
        ? { pad: 'px-8 py-6 gap-4', blur: 'backdrop-blur-[200px]', shadow: 'shadow-[0_-4px_4px_#041225]', inner: 'gap-4' }
        : { pad: 'px-6 py-8 gap-[10px]', blur: 'backdrop-blur-[200px]', shadow: 'shadow-[0_16px_16px_#041225]', inner: 'gap-4' }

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
        className={`absolute bottom-0 left-0 flex w-full flex-col items-start justify-center overflow-clip rounded-t-[16px] transition-transform duration-300 ease-out ${panel.pad} ${panel.shadow} ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className={`absolute inset-0 bg-[#4c556e1a] ${panel.blur}`} />
        <div className={`relative flex w-full flex-col items-start ${panel.inner}`}>{children}</div>
      </div>
    </div>,
    target,
  )
}
