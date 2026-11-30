import { useState } from 'react'
import { Screen } from '../../components/Screen'
import { HeaderMobile } from '../../components/HeaderMobile'
import { MerchantHeader } from '../../components/MerchantHeader'
import { MenuMobile } from '../../components/MenuMobile'
import { ActionButton } from '../../components/ActionButton'
import { SubtleDivider } from '../../components/ActivityItem'
import { Button } from '../../components/Button'
import { useStatusToast } from '../../components/Feedback'
import { useSession } from '../../lib/session'
import exclude from '../../assets/card/exclude.svg'
import isotipo from '../../assets/card/isotipo.svg'
import brandMark from '../../assets/card/brand-mark.svg'
import chip from '../../assets/card/chip.webp'
import chipMask from '../../assets/card/chip-mask.svg'
import snowflake from '../../assets/icons/snowflake.svg'
import fileGroup from '../../assets/icons/file-group.svg'
import moneySend from '../../assets/icons/money-send-group.svg'

function GroupIcon({ src, inset, inner }: { src: string; inset: string; inner: string }) {
  return (
    <span className="relative block size-6 shrink-0 overflow-clip">
      <span className="absolute" style={{ inset }}>
        <span className="absolute" style={{ inset: inner }}>
          <img alt="" className="block size-full max-w-none" src={src} />
        </span>
      </span>
    </span>
  )
}

const MOVES = [
  { title: 'Compra en establecimiento', date: '16 sep • 11:24 ', amount: '$ 16.00' },
  { title: 'Retiro dinero', date: '13 sep • 10:24 ', amount: '$ 26.00' },
  { title: 'Compra en establecimiento', date: '10 sep • 10:24 ', amount: '$ 14.00' },
  { title: 'Compra en establecimiento', date: '8 sep • 10:24 ', amount: '$ 20.00' },
]

const SNOW = [
  { x: 12,  sz: 2,   d: 2.1, dl: 0.0 },
  { x: 35,  sz: 1.5, d: 1.7, dl: 0.4 },
  { x: 58,  sz: 2.5, d: 2.4, dl: 0.8 },
  { x: 82,  sz: 1,   d: 1.9, dl: 0.2 },
  { x: 105, sz: 2,   d: 2.2, dl: 1.1 },
  { x: 128, sz: 1.5, d: 1.6, dl: 0.6 },
  { x: 152, sz: 3,   d: 2.6, dl: 0.0 },
  { x: 175, sz: 1.5, d: 2.0, dl: 1.4 },
  { x: 198, sz: 2,   d: 1.8, dl: 0.9 },
  { x: 220, sz: 1,   d: 2.3, dl: 0.3 },
  { x: 244, sz: 2.5, d: 1.9, dl: 1.7 },
  { x: 268, sz: 1.5, d: 2.1, dl: 0.5 },
  { x: 290, sz: 2,   d: 1.7, dl: 1.2 },
  { x: 312, sz: 1,   d: 2.4, dl: 0.1 },
  { x: 334, sz: 2.5, d: 2.0, dl: 0.8 },
  { x: 22,  sz: 1,   d: 2.3, dl: 1.5 },
  { x: 70,  sz: 1.5, d: 1.8, dl: 2.1 },
  { x: 165, sz: 1,   d: 2.5, dl: 0.7 },
  { x: 230, sz: 2,   d: 1.6, dl: 1.9 },
  { x: 300, sz: 1.5, d: 2.2, dl: 1.3 },
]

function FrozenOverlay() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-clip"
      style={{ animation: 'frost-in 0.35s ease-out both' }}
    >
      {/* tinte gris helado */}
      <div className="absolute inset-0 bg-[#64748b28]" />
      {/* nieve acumulada en el fondo */}
      <div
        className="absolute right-0 bottom-0 left-0 h-16"
        style={{
          background: 'linear-gradient(to top, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
        }}
      />
      {/* copos cayendo */}
      {SNOW.map((f, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white/90"
          style={{
            left: f.x,
            top: 0,
            width: f.sz,
            height: f.sz,
            animation: `snow-fall ${f.d}s linear ${f.dl}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

/** Cara frontal y trasera de la tarjeta (354 × 173). Tocar la gira. */
function DebitCard({ frozen }: { frozen: boolean }) {
  const [back, setBack] = useState(false)
  return (
    <button
      type="button"
      aria-label={back ? 'Ver frente de la tarjeta' : 'Ver saldo de la tarjeta'}
      onClick={() => setBack((b) => !b)}
      className="relative h-[173px] w-[354px] [perspective:1000px]"
    >
      <div className={`relative size-full transition-transform duration-500 [transform-style:preserve-3d] ${back ? '[transform:rotateY(180deg)]' : ''}`}>
        {/* Frente */}
        <div className={`absolute inset-0 overflow-clip drop-shadow-[0_8px_4px_#041225] [backface-visibility:hidden] ${frozen ? 'grayscale' : ''}`}>
          <div className="absolute top-0 left-[-12px] h-[173px] w-[366px]">
            <img alt="" data-keep="" className="absolute inset-0 block size-full max-w-none" src={exclude} />
          </div>
          <div className="absolute bottom-0 left-[225px] h-[173px] w-[153px] opacity-25">
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={isotipo} data-keep="" />
          </div>
          <div className="absolute top-[125px] left-[294px] h-7 w-11">
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={brandMark} data-keep="" />
          </div>
          <div className="absolute top-[-7px] left-[-12px] flex h-[188px] w-24 items-center justify-center">
            <p className="flex-none -rotate-90 text-[48px] leading-[96px] font-thin whitespace-nowrap text-[#bfc7db66]">Tudupay</p>
          </div>
          <div
            className="absolute top-[81.75px] left-[149.44px] h-[112.39px] w-[224.78px]"
            style={{
              maskImage: `url("${chipMask}")`,
              WebkitMaskImage: `url("${chipMask}")`,
              maskPosition: '152.561px 10.537px',
              WebkitMaskPosition: '152.561px 10.537px',
              maskSize: '27px 22.171px',
              WebkitMaskSize: '27px 22.171px',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
          >
            <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={chip} />
          </div>
          {frozen && <FrozenOverlay />}
          {frozen && <span className="absolute top-3 right-3 rounded-[16px] bg-[#11479280] px-3 py-[2px] text-[12px] leading-4 text-[#b8dbff]">Congelada</span>}
        </div>
        {/* Reverso: saldo */}
        <div className={`absolute inset-0 overflow-clip drop-shadow-[0_8px_4px_#041225] [backface-visibility:hidden] [transform:rotateY(180deg)] ${frozen ? 'grayscale' : ''}`}>
          <div className="absolute top-0 right-[-12px] h-[173px] w-[366px] -scale-x-100">
            <img alt="" data-keep="" className="absolute inset-0 block size-full max-w-none" src={exclude} />
          </div>
          <div className="absolute top-4 left-4 h-7 w-11">
            <img alt="" className="absolute inset-0 block size-full max-w-none" src={brandMark} data-keep="" />
          </div>
          <p className="absolute top-[50px] left-[22px] text-[12px] leading-4 text-muted">5690</p>
          <div className="absolute bottom-[16px] left-4 flex flex-col items-start text-left">
            <p className="text-h5 font-medium text-title">20.00</p>
            <p className="text-[12px] leading-4 text-muted">Saldo disponible</p>
          </div>
          <div className="absolute top-[-7px] right-[-12px] flex h-[188px] w-24 items-center justify-center">
            <p className="flex-none rotate-90 text-[48px] leading-[96px] font-thin whitespace-nowrap text-[#bfc7db66]">Tudupay</p>
          </div>
          {frozen && <FrozenOverlay />}
          {frozen && <span className="absolute top-3 left-3 rounded-[16px] bg-[#11479280] px-3 py-[2px] text-[12px] leading-4 text-[#b8dbff]">Congelada</span>}
        </div>
      </div>
    </button>
  )
}

/** Figma: Tarjeta (Home comerciante | Cop — USDT, frente y reverso) */
export default function CardScreen() {
  const { role } = useSession()
  const [frozen, setFrozen] = useState(false)
  const toast = useStatusToast()
  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {role === 'comerciante' ? <MerchantHeader /> : <HeaderMobile />}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
        <div className="mx-6 mt-[30px]">
          <DebitCard frozen={frozen} />
        </div>
        <div className="mx-6 mt-6">
          <Button level="secondary" className="w-full" onClick={() => toast.show('Tarjeta añadida a tu wallet')}>
            Añadir a la wallet
          </Button>
        </div>
        <div className="mt-6 flex items-center justify-center gap-6">
          <ActionButton
            icon={snowflake}
            label={frozen ? 'Activar ' : 'Congelar '}
            onClick={() => {
              setFrozen((f) => !f)
              toast.show(frozen ? 'Tarjeta activada' : 'Tarjeta congelada', frozen ? 'green' : 'gray')
            }}
          />
          <ActionButton icon={<GroupIcon src={fileGroup} inset="8.33% 16.67%" inner="-5% -6.25%" />} label="Extractos" onClick={() => toast.show('Enviamos tu extracto a tu correo', 'gray')} />
          <ActionButton icon={<GroupIcon src={moneySend} inset="8.33%" inner="-3.75%" />} label="Retirar" onClick={() => toast.show('Retiro disponible desde Enviar › P2P', 'gray')} />
        </div>
        <div className="mx-6 mt-8 mb-10 flex flex-col items-start gap-4">
          <p className="w-full text-body1 font-medium text-white">Movimientos</p>
          <div className="flex w-full flex-col items-start gap-4">
            {MOVES.map((m, i) => (
              <div key={i} className="flex w-full flex-col items-start gap-3">
                <div className="flex w-full items-start justify-between">
                  <div className="flex flex-col items-start gap-[2px] whitespace-nowrap">
                    <p className="text-body2 font-medium text-strong">{m.title}</p>
                    <p className="text-[12px] leading-4 text-soft">{m.date}</p>
                  </div>
                  <p className="text-body2 font-medium whitespace-nowrap text-strong">{m.amount}</p>
                </div>
                {i < MOVES.length - 1 && <SubtleDivider />}
              </div>
            ))}
          </div>
        </div>
        </div>{/* fin scroll */}
        <MenuMobile />
      </div>
      {toast.node}
    </Screen>
  )
}
