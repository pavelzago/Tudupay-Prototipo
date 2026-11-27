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
