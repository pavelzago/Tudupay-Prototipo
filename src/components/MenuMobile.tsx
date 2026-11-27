import { NavLink } from 'react-router-dom'
import { MaskIcon } from './MaskIcon'
import home from '../assets/icons/nav-home.svg'
import services from '../assets/icons/nav-services.svg'
import card from '../assets/icons/nav-card.svg'

const ITEMS = [
  { to: '/home', label: 'Inicio', icon: home },
  { to: '/servicios', label: 'Servicios', icon: services },
  { to: '/tarjeta', label: 'Tarjeta', icon: card },
]

/** Molecule · MenuMobile: barra inferior flotante (386 × 72) con Button menu (118 × 56). */
export function MenuMobile() {
  return (
    <div className="pointer-events-none sticky bottom-4 z-20 mt-auto flex justify-center">
      <nav className="pointer-events-auto relative h-[72px] w-[386px] overflow-clip rounded-full drop-shadow-[0_4px_2px_#041225]">
        <div className="absolute inset-0 bg-[#4c556e33] backdrop-blur-[75px]" />
        <div className="absolute top-1/2 left-[calc(50%-0.5px)] flex h-14 w-[369px] -translate-x-1/2 -translate-y-1/2 items-center gap-2">
          {ITEMS.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              className={({ isActive }) =>
                `flex h-14 w-[118px] shrink-0 flex-col items-center justify-center gap-[2px] rounded-full ${
                  isActive ? 'bg-[#0eb5991a] text-primary' : 'text-title'
                }`
              }
            >
              <MaskIcon src={it.icon} />
              <span className="text-center text-[12px] leading-4 whitespace-nowrap">{it.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
