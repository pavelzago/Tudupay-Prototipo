import { Icon } from './MaskIcon'
import telegram from '../assets/home/telegram.svg'
import confetti from '../assets/home/confetti.webp'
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

/** Banner de puntos y nivel del comerciante — progreso hacia Plata. */
export function MerchantPointsBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-[8px] bg-[#0eb59933] px-4 py-3 text-left active:bg-[#0eb5994d]"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#0eb5994d]">
        <Icon src={diamond} />
      </span>
      <div className="flex min-w-px flex-1 flex-col gap-1">
        <div className="flex items-center justify-between">
          <p className="text-body2 font-medium text-title">240 pts · Nivel Bronce</p>
          <Icon src={arrowRight} />
        </div>
        <div className="h-[5px] w-full overflow-clip rounded-[16px] bg-[#4c556e80]">
          <div className="h-[5px] rounded-[16px] bg-logo" style={{ width: '48%' }} />
        </div>
        <p className="text-[10px] leading-3 text-soft">260 pts para Plata · comisión baja a 0.25 %</p>
      </div>
    </button>
  )
}

/** Banner de retos semanales del comerciante. */
export function MerchantRetosBanner({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-[8px] bg-[#4c556e33] px-4 py-3 text-left active:brightness-110"
    >
      <div className="flex flex-col gap-[2px]">
        <p className="text-body2 font-medium text-title">Retos semanales</p>
        <p className="text-[12px] leading-4 text-soft">2 de 5 completados · +1,400 pts disponibles</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-[3px]">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`size-2 rounded-full ${i <= 2 ? 'bg-primary' : 'bg-[#4c556e80]'}`} />
          ))}
        </div>
        <Icon src={arrowRight} />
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

/** Banner de puntos con fondo de confeti. */
export function PointsBanner({ points = '2.500', onClick }: { points?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex w-full items-center gap-[10px] overflow-clip rounded-[8px] bg-logo px-4 py-2 text-left"
    >
      <div className="pointer-events-none absolute top-[-83px] left-1/2 size-[354px] -translate-x-1/2 opacity-90">
        <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={confetti} />
      </div>
      <div className="relative flex min-w-px flex-1 items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon src={diamond} />
          <div className="flex flex-col items-start justify-center whitespace-nowrap text-bg-down">
            <div className="mb-[-5px] flex items-center gap-1">
              <p className="text-body1 font-semibold">{points}</p>
              <p className="text-body2">Puntos</p>
            </div>
            <p className="text-[10px] leading-4 tracking-[1.2px]">Canjea tus puntos</p>
          </div>
        </div>
        <Icon src={arrowRight} />
      </div>
    </button>
  )
}
