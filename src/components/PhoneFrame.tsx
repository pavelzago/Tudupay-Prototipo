import type { ReactNode } from 'react'
import { useSession } from '../lib/session'

/**
 * El diseño mobile mide 402 × 874.
 * - En un celular: ocupa toda la pantalla.
 * - En computador: se muestra centrado dentro de un marco de teléfono para presentar.
 * `#phone-overlay` es la capa donde se montan los paneles inferiores y modales (fija al "teléfono", no al scroll).
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const { theme, setSession } = useSession()
  const light = theme === 'light'
  return (
    <div className="flex min-h-full items-center justify-center sm:py-8">
      {/* Selector de tema para presentar (solo en computador, fuera del teléfono) */}
      <button
        type="button"
        onClick={() => setSession({ theme: light ? 'dark' : 'light' })}
        className={`fixed top-4 right-4 hidden items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium shadow-lg sm:flex ${
          light ? 'bg-[#181a20] text-[#f5f8ff]' : 'bg-[#f5f8ff] text-[#181a20]'
        }`}
      >
        {light ? '☾ Modo oscuro' : '☀ Modo claro'}
      </button>
      <div className="relative h-dvh w-full overflow-hidden sm:h-[874px] sm:w-[402px] sm:rounded-[48px] sm:shadow-[0_0_0_10px_#0b1526,0_0_0_11px_#24314a,0_30px_80px_rgba(0,0,0,0.35)]">
        <div className="h-full w-full overflow-x-hidden overflow-y-auto [scrollbar-width:none]">{children}</div>
        <div id="phone-overlay" className="pointer-events-none absolute inset-0 z-50 [&>*]:pointer-events-auto" />
      </div>
    </div>
  )
}
