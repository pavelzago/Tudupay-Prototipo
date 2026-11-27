import { NavLink } from 'react-router-dom'
import { MaskIcon } from './MaskIcon'
import { useSession } from '../lib/session'
import home from '../assets/icons/nav-home.svg'
import services from '../assets/icons/nav-services.svg'
import card from '../assets/icons/nav-card.svg'
import orders from '../assets/icons/nav-orders-group.svg'

/** gg:loadbar-doc: grupo con inset 12.5% / 16.67% (como en Figma), pintado con el color del estado. */
function OrdersIcon() {
  return (
    <span className="relative block size-6 shrink-0 overflow-clip">
      <span className="absolute inset-[12.5%_16.67%]">
        <MaskIcon src={orders} className="absolute inset-0 size-full" />
      </span>
    </span>
  )
}

/**
 * Molecule · MenuMobile: barra inferior flotante (386 × 72).
 * Usuario: Inicio · Servicios · Tarjeta (Button menu 118 × 56).
 * Comerciante: Inicio · Ordenes (con contador) · Servicios · Tarjeta.
 */
export function MenuMobile() {
  const { role } = useSession()
  const merchant = role === 'comerciante'
  const items = merchant
    ? [
        { to: '/comercio', label: 'Inicio', icon: <MaskIcon src={home} />, end: true },
        { to: '/comercio/ordenes', label: 'Ordenes', icon: <OrdersIcon />, badge: 4 },
        { to: '/servicios', label: 'Servicios', icon: <MaskIcon src={services} /> },
        { to: '/tarjeta', label: 'Tarjeta', icon: <MaskIcon src={card} /> },
      ]
    : [
        { to: '/home', label: 'Inicio', icon: <MaskIcon src={home} /> },
        { to: '/servicios', label: 'Servicios', icon: <MaskIcon src={services} /> },
        { to: '/tarjeta', label: 'Tarjeta', icon: <MaskIcon src={card} /> },
      ]
  return (
    <div className="pointer-events-none sticky bottom-4 z-20 mt-auto flex justify-center">
      <nav className="pointer-events-auto relative h-[72px] w-[386px] overflow-clip rounded-full drop-shadow-[0_4px_2px_#041225]">
        <div className="absolute inset-0 bg-[#4c556e33] backdrop-blur-[75px]" />
        <div className={`absolute top-1/2 left-[calc(50%-0.5px)] flex h-14 w-[369px] -translate-x-1/2 -translate-y-1/2 items-center ${merchant ? 'gap-1' : 'gap-2'}`}>
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={'end' in it ? it.end : false}
              className={({ isActive }) =>
                `relative flex h-14 flex-col items-center justify-center gap-[2px] rounded-full ${merchant ? 'min-w-px flex-1' : 'w-[118px] shrink-0'} ${
                  isActive ? 'bg-[#0eb5991a] text-primary' : 'text-title'
                }`
              }
            >
              {it.icon}
              <span className="text-center text-[12px] leading-4 whitespace-nowrap">{it.label}</span>
              {'badge' in it && it.badge ? (
                <span className="absolute top-[3px] left-[48.75px] flex size-[15px] items-center justify-center rounded-full bg-[#0eb5991a] text-center text-caption font-semibold text-primary shadow-[0_2px_4px_#041225]">
                  {it.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
