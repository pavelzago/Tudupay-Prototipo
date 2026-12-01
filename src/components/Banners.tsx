import { Icon, MaskIcon } from './MaskIcon'
import telegram from '../assets/home/telegram.svg'
import diamond from '../assets/icons/diamond.svg'
import arrowRight from '../assets/icons/arrow-right.svg'

/** Molecule · BannerFriend: "Invita a un amigo". */
export function BannerFriend({ onInvite }: { onInvite?: () => void }) {
  return (
    <div className="banner-friend flex w-full flex-col items-start rounded-[8px] bg-[#4c556e33] px-6 py-4 backdrop-blur-[6px]">
      <div className="flex items-center gap-[7px]">
        <div className="flex w-[224px] flex-col items-start gap-2">
          <p className="w-full text-body2 font-semibold text-white">Invita a un amigo</p>
          <div className="flex w-full flex-col items-start">
            <p className="w-full text-[12px] leading-4 text-body">
              Comparte Tudupay con tus amigos para que también puedan realizar sus transacciones de forma fácil y segura.
            </p>
            <button
              type="button"
              onClick={onInvite}
              className="flex w-[90px] items-center justify-center gap-[10px] rounded-md px-4 py-2 text-[12px] leading-4 whitespace-nowrap text-primary active:opacity-70"
            >
              Enviar invitación
            </button>
          </div>
        </div>
        <Icon src={telegram} className="size-[66px]" />
      </div>
    </div>
  )
}

/** Banner de puntos y nivel del comerciante — glassmorphism con orbes animados. */
export function MerchantPointsBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex w-full items-center gap-4 overflow-clip rounded-[16px] border border-[rgba(14,181,153,0.22)] bg-[rgba(14,181,153,0.07)] px-4 py-4 text-left backdrop-blur-sm active:bg-[rgba(14,181,153,0.12)]"
    >
      {/* Orbe principal — derecha */}
      <div className="pointer-events-none absolute -top-6 -right-4 size-28 rounded-full bg-[#0eb599] opacity-[0.35] blur-[32px]"
        style={{ animation: 'orb-drift 7s ease-in-out infinite' }} />
      {/* Orbe secundario — izquierda abajo */}
      <div className="pointer-events-none absolute -bottom-4 left-8 size-24 rounded-full bg-[#2eefcf] opacity-[0.28] blur-[24px]"
        style={{ animation: 'orb-drift 5s ease-in-out 1s infinite reverse' }} />
      {/* Orbe terciario — centro */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0eb599] opacity-[0.14] blur-[20px]"
        style={{ animation: 'orb-drift 9s ease-in-out 2.5s infinite' }} />

      {/* Icono diamante con glow */}
      <span
        className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(14,181,153,0.18)]"
        style={{ boxShadow: '0 0 18px rgba(14,181,153,0.35)' }}
      >
        <MaskIcon src={diamond} className="size-6" color="#d4fdfc" />
      </span>

      {/* Texto + dos totales */}
      <div className="relative flex min-w-px flex-1 flex-col gap-[6px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.9px] text-primary">Mis puntos</p>
        <div className="flex items-center gap-3">
          {/* Comerciante */}
          <div className="flex flex-col gap-[1px]">
            <div className="flex items-end gap-[3px]">
              <p className="text-[22px] leading-[26px] font-bold tracking-tight text-title tabular-nums">240</p>
              <p className="mb-[2px] text-[11px] font-medium text-primary">pts</p>
            </div>
            <p className="text-[9px] leading-3 text-muted">Comerciante</p>
          </div>
          <div className="h-7 w-px bg-[rgba(14,181,153,0.25)]" />
          {/* Personal */}
          <div className="flex flex-col gap-[1px]">
            <div className="flex items-end gap-[3px]">
              <p className="text-[22px] leading-[26px] font-bold tracking-tight text-title tabular-nums">2.500</p>
              <p className="mb-[2px] text-[11px] font-medium text-primary">pts</p>
            </div>
            <p className="text-[9px] leading-3 text-muted">Personal</p>
          </div>
          <Icon src={arrowRight} className="ml-auto size-5 opacity-50" />
        </div>
        <div className="flex flex-col gap-[4px]">
          <div className="h-[2px] w-full overflow-clip rounded-full bg-[rgba(14,181,153,0.15)]">
            <div className="h-full w-[48%] rounded-full bg-gradient-to-r from-[#0eb599] to-[#2eefcf]" />
          </div>
          <p className="text-[9px] leading-3 text-muted">260 pts para Plata · comisión baja a 0.25 %</p>
        </div>
      </div>
    </button>
  )
}

/** Banner de retos semanales del comerciante — card cuadrada con trofeo decorativo. */
export function MerchantRetosBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-1 flex-col gap-[6px] overflow-hidden rounded-[14px] bg-[#4c556e33] p-4 text-left active:brightness-110"
      style={{ minHeight: 120 }}
    >
      {/* Trofeo decorativo — desborda abajo-derecha */}
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute -bottom-3 -right-2 h-24 w-24 select-none"
        fill="none"
        stroke="#fec320"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: 0.22 }}
      >
        <path d="M6 2h12v9a6 6 0 01-12 0V2z" />
        <path d="M6 4H4a2 2 0 000 4h2" />
        <path d="M18 4h2a2 2 0 010 4h-2" />
        <path d="M12 17v2" />
        <rect x="9" y="19" width="6" height="1.5" rx="0.75" />
        <rect x="7" y="20.5" width="10" height="2" rx="1" />
      </svg>
      <div className="flex flex-col gap-[1px]">
        <p className="text-[10px] font-bold uppercase tracking-[0.9px] text-[#fec320]">Retos</p>
        <p className="text-[10px] leading-3 text-muted">+1,400 pts disponibles</p>
      </div>
      <div className="flex flex-col gap-[4px]">
        <p className="text-[26px] font-bold leading-8 text-title tabular-nums">2/5</p>
        <div className="flex gap-[3px]">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`h-[3px] flex-1 rounded-full ${i <= 2 ? 'bg-[#fec320]' : 'bg-[#4c556e80]'}`} />
          ))}
        </div>
        <p className="text-[10px] leading-3 text-muted">completados</p>
      </div>
    </button>
  )
}

/** Banner "Horas pico activas" del comerciante — luz giratoria en el borde. */
export function PeakHoursBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative w-full overflow-clip rounded-[8px] p-px text-left active:brightness-110"
    >
      {/* Luz que gira alrededor del borde */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[300%] -translate-x-1/2 -translate-y-1/2 animate-spin"
        style={{
          background: 'conic-gradient(transparent 0%, transparent 72%, rgba(158,114,205,0.4) 80%, rgba(200,158,240,0.9) 88%, rgba(240,228,255,1) 92%, rgba(200,158,240,0.9) 96%, transparent 100%)',
          animationDuration: '3s',
          animationTimingFunction: 'linear',
        }}
      />
      {/* Interior de la card */}
      <div className="relative flex w-full items-center gap-3 rounded-[7px] bg-bg-down px-4 py-[10px]">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#9e72cd30]">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="#c89ef0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L4.5 13H12L11 22L19.5 11H12L13 2Z" />
          </svg>
        </span>
        <div className="flex flex-col gap-[2px]">
          <div className="flex items-center gap-[6px]">
            <p className="text-body2 font-semibold text-[#c89ef0]">Horas pico activas</p>
            <span className="rounded-[4px] bg-[#9e72cd35] px-[6px] py-[1px] text-[10px] font-bold leading-3 text-[#c89ef0]">2×</span>
          </div>
          <p className="text-[12px] leading-4 text-soft">Alta demanda · ver órdenes disponibles</p>
        </div>
      </div>
    </button>
  )
}

/** Banner de puntos — glassmorphism compacto con icono y orbes animados. */
export function PointsBanner({ points = '2.500', onClick }: { points?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex w-full items-center gap-4 overflow-clip rounded-[16px] border border-[rgba(14,181,153,0.22)] bg-[rgba(14,181,153,0.07)] px-4 py-4 text-left backdrop-blur-sm active:bg-[rgba(14,181,153,0.12)]"
    >
      {/* Orbe 1 — superior derecha */}
      <div className="pointer-events-none absolute -top-6 -right-6 size-24 rounded-full bg-[#0eb599] opacity-[0.18] blur-2xl"
        style={{ animation: 'orb-drift 8s ease-in-out infinite' }} />
      {/* Orbe 2 — inferior izquierda */}
      <div className="pointer-events-none absolute -bottom-5 left-10 size-20 rounded-full bg-[#2eefcf] opacity-[0.12] blur-xl"
        style={{ animation: 'orb-drift 6s ease-in-out 1.5s infinite reverse' }} />

      {/* Icono diamante con glow */}
      <span
        className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(14,181,153,0.18)]"
        style={{ boxShadow: '0 0 18px rgba(14,181,153,0.35)' }}
      >
        <MaskIcon src={diamond} className="size-6" color="#d4fdfc" />
      </span>

      {/* Texto + progreso */}
      <div className="relative flex min-w-px flex-1 flex-col gap-[6px]">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.9px] text-primary">Mis puntos</p>
          <Icon src={arrowRight} className="size-5 opacity-50" />
        </div>
        <div className="flex items-end gap-1">
          <p className="text-[26px] leading-[30px] font-bold tracking-tight text-title tabular-nums">{points}</p>
          <p className="mb-[3px] text-[14px] font-medium text-primary">pts</p>
        </div>
        <div className="flex flex-col gap-[4px]">
          <div className="h-[2px] w-full overflow-clip rounded-full bg-[rgba(14,181,153,0.15)]">
            <div className="h-full w-[48%] rounded-full bg-gradient-to-r from-[#0eb599] to-[#2eefcf]" />
          </div>
          <p className="text-[9px] leading-3 text-muted">Toca para canjear por saldo</p>
        </div>
      </div>
    </button>
  )
}
