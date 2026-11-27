import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Button } from '../../components/Button'
import { Badge } from '../../components/Badge'
import { Tabs } from '../../components/Tabs'
import { useStatusToast } from '../../components/Feedback'
import { OrderCard } from '../../components/OrderBits'
import { ORDERS } from '../../lib/orders'

type Offer = { initials: string; name: string; stats: string; price: string; fee: string; banks: string[]; eta: string; best?: boolean }

const OFFERS: Record<'venta' | 'compra', Offer[]> = {
  venta: [
    { initials: 'MF', name: 'María F.', stats: '4.94 • 842 Ordenes • 97,9%', price: '3.951', fee: '1.0%', banks: ['Pichincha', 'Guayaquil'], eta: '~3 min', best: true },
    { initials: 'CM', name: 'Carlos M.', stats: '4.85 • 516 Ordenes • 92,9%', price: '3.951', fee: '1.2%', banks: ['Pichincha', 'Guayaquil'], eta: '~4 min' },
    { initials: 'DR', name: 'Daniela R.', stats: '4,97 • 2.104 órdenes • 99,4%', price: '3.955', fee: '1.2%', banks: ['Guayaquil'], eta: '~4 min' },
    { initials: 'YR', name: 'Yeison R.', stats: '4,85 • 3.104 órdenes • 99,4%', price: '3.958', fee: '1.2%', banks: ['Guayaquil'], eta: '~3 min' },
    { initials: 'YR', name: 'Yeison R.', stats: '4,85 • 3.104 órdenes • 99,4%', price: '3.958', fee: '1.2%', banks: ['Guayaquil'], eta: '~3 min' },
  ],
  compra: [
    { initials: 'LP', name: 'Laura P.', stats: '4.96 • 1.208 Ordenes • 98,7%', price: '3.940', fee: '0.9%', banks: ['Pichincha', 'Internacional'], eta: '~2 min', best: true },
    { initials: 'AG', name: 'Andrés G.', stats: '4.88 • 734 Ordenes • 96,1%', price: '3.938', fee: '1.0%', banks: ['Guayaquil'], eta: '~3 min' },
    { initials: 'MF', name: 'María F.', stats: '4.94 • 842 Ordenes • 97,9%', price: '3.935', fee: '1.1%', banks: ['Pichincha', 'Guayaquil'], eta: '~4 min' },
  ],
}
const BANK_FILTERS = ['Todos los bancos', 'Pichincha', 'Guayaquil', 'Internacional']

function OfferCard({ o, onClick }: { o: Offer; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full flex-col gap-4 rounded-[8px] p-4 text-left active:brightness-110 ${o.best ? 'bg-[#0eb59926]' : 'bg-[#4c556e33]'}`}>
      <span className="flex w-full items-start gap-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#0eb5994d] text-[12px] leading-4 font-semibold text-title">{o.initials}</span>
        <span className="flex min-w-px flex-1 items-start justify-between">
          <span className="flex flex-col">
            <span className="text-body2 font-medium text-title">{o.name}</span>
            <span className="flex items-center gap-[2px] text-[12px] leading-4 whitespace-nowrap text-body">
              <svg viewBox="0 0 24 24" className="size-3">
                <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="#bfc7db" />
              </svg>
              {o.stats}
            </span>
          </span>
          {o.best && <span className="rounded-[16px] border border-[#0eb5991a] bg-[#0eb5994d] px-4 py-[2px] text-[12px] leading-4 whitespace-nowrap text-title">Mejor precio</span>}
        </span>
      </span>
      <span className="flex w-full items-start justify-between">
        <span className="flex flex-col">
          <span className="text-body1 font-semibold text-title">{o.price}</span>
          <span className="text-[12px] leading-4 text-body">COP por USDT</span>
        </span>
        <span className="flex flex-col items-end">
          <span className="text-body1 font-semibold text-success">{o.fee}</span>
          <span className="text-[12px] leading-4 text-title">50.000 - 1.000.000</span>
        </span>
      </span>
      <span className="flex w-full items-center justify-between">
        <span className="flex gap-1">
          {o.banks.map((b) => (
            <span key={b} className="rounded-[16px] border border-[#4c556e4d] bg-[#4c556e33] px-4 py-[2px] text-[12px] leading-4 text-title">
              {b}
            </span>
          ))}
        </span>
        <span className="text-[12px] leading-4 text-body">{o.eta}</span>
      </span>
    </button>
  )
}

/** Figma: Comercio P2P (Venta / Compra con filtro de bancos) */
export default function P2PMarket() {
  const navigate = useNavigate()
  const [side, setSide] = useState<'venta' | 'compra'>('venta')
  const [bank, setBank] = useState(BANK_FILTERS[0])
  const toast = useStatusToast()
  const offers = OFFERS[side].filter((o) => bank === BANK_FILTERS[0] || o.banks.includes(bank))
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col pt-8 pb-8">
        <div className="mx-6 flex items-center justify-between">
          <TitleHeader title="Comercio P2P" subtitle="Compra o vende tus activos" onBack={() => navigate('/comercio')} />
          <Button level="secondary" className="shrink-0" onClick={() => navigate('/comercio/p2p/ordenes')}>
            Mis órdenes
          </Button>
        </div>
        <div className="mx-6 mt-4">
          <Tabs
            value={side}
            onChange={setSide}
            options={[
              { value: 'venta', label: 'Venta' },
              { value: 'compra', label: 'Compra' },
            ]}
          />
        </div>
        <div className="mt-[15px] flex gap-1 overflow-x-auto px-6 [scrollbar-width:none]">
          {BANK_FILTERS.map((b) => (
            <Badge key={b} size="m" active={bank === b} onClick={() => setBank(b)}>
              {b}
            </Badge>
          ))}
        </div>
        <div className="mx-6 mt-4 flex flex-col gap-2">
          {offers.map((o, i) => (
            <OfferCard key={i} o={o} onClick={() => toast.show(`Orden enviada a ${o.name}. Te avisaremos cuando la acepte.`)} />
          ))}
          {offers.length === 0 && <p className="py-10 text-center text-body2 text-muted">No hay ofertas para este banco.</p>}
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}

/** Figma: Mis órdenes (Activas / Completadas / Canceladas) */
export function MyOrders() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'activas' | 'completadas' | 'canceladas'>('activas')
  const list = ORDERS.filter((o) =>
    tab === 'activas'
      ? ['turno', 'espera', 'disputa'].includes(o.status) && /^\d/.test(o.id)
      : tab === 'completadas'
        ? o.status === 'completada'
        : ['cancelada', 'expirada'].includes(o.status),
  )
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col px-6 pt-8 pb-8">
        <TitleHeader title="Mis órdenes" onBack={() => navigate(-1)} />
        <div className="mt-4">
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'activas', label: 'Activas' },
              { value: 'completadas', label: 'Completadas' },
              { value: 'canceladas', label: 'Canceladas' },
            ]}
          />
        </div>
        <div className="mt-4 flex flex-col gap-4">
          {list.map((o) => (
            <OrderCard key={o.id} order={o} onClick={() => navigate(o.status === 'disputa' ? `/comercio/ordenes/${o.id}/disputa` : `/comercio/ordenes/${o.id}`)} />
          ))}
        </div>
      </div>
    </Screen>
  )
}
