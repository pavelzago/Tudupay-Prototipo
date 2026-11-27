import { useNavigate } from 'react-router-dom'
import { Icon } from './MaskIcon'
import { useSession } from '../lib/session'
import menu from '../assets/icons/menu.svg'
import bronze from '../assets/merchant/bronze.webp'
import bronzeMask from '../assets/icons/bronze-mask.svg'

/** Medalla "Bronce" de 16px (imagen recortada con su máscara). */
export function BronzeBadge() {
  return (
    <span className="relative block size-4 shrink-0">
      <span
        className="absolute top-[-12px] right-[-17.48%] left-[-16.67%] aspect-[1075/1463]"
        style={{
          maskImage: `url("${bronzeMask}")`,
          WebkitMaskImage: `url("${bronzeMask}")`,
          maskPosition: '2.667px 12px',
          WebkitMaskPosition: '2.667px 12px',
          maskSize: '16px 16px',
          WebkitMaskSize: '16px 16px',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
      >
        <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={bronze} />
      </span>
    </span>
  )
}

/** HeaderMobile del comerciante: nombre + medalla, estado y chip En línea / Pausado (tocable). */
export function MerchantHeader() {
  const navigate = useNavigate()
  const { name, online, setSession } = useSession()
  return (
    <div className="flex w-full items-center justify-between overflow-clip px-6 pt-6 pb-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Menú"
          onClick={() => navigate('/comercio/perfil')}
          className="flex size-10 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
        >
          <Icon src={menu} />
        </button>
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-1">
            <p className="text-center text-body2 font-medium whitespace-nowrap text-body">{name}</p>
            <BronzeBadge />
          </div>
          <p className="text-[12px] leading-4 whitespace-nowrap text-muted">{online ? 'En línea · ★4.91 · 34 órdenes' : 'Desconectado · no recibes órdenes'}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setSession({ online: !online })}
        className={`flex items-center justify-center rounded-[8px] px-3 py-1 text-body2 font-medium whitespace-nowrap ${
          online ? 'bg-[#0eb5994d] text-[#2eefcf]' : 'bg-[#4c556e80] text-body'
        }`}
      >
        {online ? 'En línea' : 'Pausado'}
      </button>
    </div>
  )
}
