import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/** Aviso breve ("Copiado", etc.) que aparece sobre el teléfono. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 1800)
    return () => clearTimeout(t)
  }, [msg])
  const show = useCallback((m: string) => setMsg(m), [])
  const target = typeof document !== 'undefined' ? document.getElementById('phone-overlay') : null
  const node =
    msg && target
      ? createPortal(
          <div className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 rounded-md bg-[#087261] px-4 py-2 text-body2 font-medium whitespace-nowrap text-title shadow-[0_4px_12px_#04122599]">
            {msg}
          </div>,
          target,
        )
      : null
  return { show, node }
}
