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

/** Iconoir open-book — ícono de academia/aprender. */
function LearnIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21V7" />
      <path d="M12 7C10 4 6 3 3 5v14c3-2 7-1 9 2z" />
      <path d="M12 7c2-3 6-4 9-2v14c-3-2-7-1-9 2z" />
    </svg>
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
        { to: '/aprender', label: 'Academia', icon: <LearnIcon /> },
      ]
  return (
    <div className="pointer-events-none z-20 flex justify-center pb-4">
      <nav className="pointer-events-auto relative h-[72px] w-[calc(100%-16px)] overflow-clip rounded-full drop-shadow-[0_4px_2px_#041225]">
        <div className="absolute inset-0 bg-[#4c556e33] backdrop-blur-[75px]" />
        <div className="absolute top-1/2 left-1/2 flex h-14 w-[calc(100%-16px)] -translate-x-1/2 -translate-y-1/2 items-center gap-1">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={'end' in it ? it.end : false}
              className={({ isActive }) =>
                `relative flex h-14 min-w-px flex-1 flex-col items-center justify-center gap-[2px] rounded-full ${
                  isActive ? 'bg-[#0eb5991a] text-primary' : 'text-title'
                }`
              }
            >
              {it.icon}
              <span className="text-center text-[12px] leading-4 whitespace-nowrap">{it.label}</span>
              {'badge' in it && it.badge ? (
                <span className="absolute top-[3px] left-[48.75px] flex size-[15px] items-center justify-center rounded-full bg-primary text-center text-caption font-semibold text-[#09090c] shadow-[0_2px_4px_#041225]">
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
