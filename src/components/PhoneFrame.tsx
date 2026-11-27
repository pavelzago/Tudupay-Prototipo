import type { ReactNode } from 'react'

/**
 * El diseño mobile mide 402 × 874.
 * - En un celular: ocupa toda la pantalla.
 * - En computador: se muestra centrado dentro de un marco de teléfono para presentar.
 * `#phone-overlay` es la capa donde se montan los paneles inferiores y modales (fija al "teléfono", no al scroll).
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full items-center justify-center sm:py-8">
      <div className="relative h-dvh w-full overflow-hidden sm:h-[874px] sm:w-[402px] sm:rounded-[48px] sm:shadow-[0_0_0_10px_#0b1526,0_0_0_11px_#24314a,0_30px_80px_rgba(0,0,0,0.6)]">
        <div className="h-full w-full overflow-x-hidden overflow-y-auto [scrollbar-width:none]">{children}</div>
        <div id="phone-overlay" className="pointer-events-none absolute inset-0 z-50 [&>*]:pointer-events-auto" />
      </div>
    </div>
  )
}
