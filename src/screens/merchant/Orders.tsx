import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { MerchantHeader } from '../../components/MerchantHeader'
import { MenuMobile } from '../../components/MenuMobile'
import { Tabs } from '../../components/Tabs'
import { Badge } from '../../components/Badge'
import { Icon } from '../../components/MaskIcon'
import { useStatusToast } from '../../components/Feedback'
import { OrderCard, SlideToTake } from '../../components/OrderBits'
import { ORDERS, type Order, type OrderKind, type OrderStatus } from '../../lib/orders'
import chevronWhite from '../../assets/icons/chevron-right-white.svg'
import arrowDownSm from '../../assets/icons/arrow-down-sm.svg'

type Tab = 'disponibles' | 'curso' | 'historial'
type Hist = 'todo' | 'completadas' | 'canceladas' | 'perdidas'

const KINDS: (OrderKind | null)[] = [null, 'venta', 'compra', 'recarga', 'retiro']
const KIND_LABEL: Record<OrderKind, string> = { venta: 'Venta', compra: 'Compra', recarga: 'Recarga', retiro: 'Retiro' }
const STATES: (OrderStatus | null)[] = [null, 'turno', 'espera', 'disputa']
const STATE_LABEL: Partial<Record<OrderStatus, string>> = { turno: 'Tu turno', espera: 'En espera', disputa: 'En disputa' }

function FilterChip({ label, active, onClick, icon }: { label: string; active?: boolean; onClick: () => void; icon?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[26px] shrink-0 items-center gap-1 rounded-[16px] border px-[13px] text-[12px] leading-4 whitespace-nowrap text-title ${
        active ? 'border-[#0eb5991a] bg-[#0eb5994d]' : 'border-[#4c556e4d] bg-[#4c556e33]'
      }`}
    >
      {icon && (
        <svg viewBox="0 0 20 20" className="mr-[6px] ml-1 size-5" fill="none" stroke="#bfc7db" strokeWidth="1.5" strokeLinecap="round">
          <path d="M2.5 5.8h4.2M11 5.8h6.5M2.5 14.2h6.5M13.3 14.2h4.2" />
          <circle cx="8.8" cy="5.8" r="2.1" />
          <circle cx="11.2" cy="14.2" r="2.1" />
        </svg>
      )}
      {label}
      {!icon && <Icon src={arrowDownSm} className="size-3" />}
    </button>
  )
}

/** Figma: Ordenes (Disponibles · En curso · Historial) */
export default function Orders() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'curso'
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true })
  const [hist, setHist] = useState<Hist>('todo')
  const [kind, setKind] = useState(0)
  const [state, setState] = useState(0)
  const toast = useStatusToast()

  const open = (o: Order) => navigate(o.status === 'disputa' ? `/comercio/ordenes/${o.id}/disputa` : `/comercio/ordenes/${o.id}`)

  const inProgress = ORDERS.filter((o) => ['turno', 'espera', 'disputa'].includes(o.status) && o.id.match(/^\d/))
    .filter((o) => !KINDS[kind] || o.kind === KINDS[kind])
    .filter((o) => !STATES[state] || o.status === STATES[state])

  const history = ORDERS.filter((o) => /^[hcp]\d/.test(o.id)).filter((o) =>
    hist === 'todo' ? true : hist === 'completadas' ? o.status === 'completada' : hist === 'canceladas' ? ['cancelada', 'expirada'].includes(o.status) : o.status === 'perdida',
  )
  const available = ORDERS.filter((o) => /^a\d/.test(o.id))

  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col pb-4">
        <MerchantHeader />
        <div className="mx-6 mt-[7px]">
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'disponibles', label: 'Disponibles' },
              { value: 'curso', label: 'En curso' },
              { value: 'historial', label: 'Historial' },
            ]}
          />
        </div>

        {tab === 'curso' && (
          <>
            <div className="mx-6 mt-4 flex items-center gap-2">
              <FilterChip
                icon
                label="Filtros"
                active={kind > 0 || state > 0}
                onClick={() => {
                  setKind(0)
                  setState(0)
                }}
              />
              <span className="h-[26px] w-px bg-[#4c556e]" />
              <FilterChip label={KINDS[kind] ? KIND_LABEL[KINDS[kind]!] : 'Tipo'} active={kind > 0} onClick={() => setKind((k) => (k + 1) % KINDS.length)} />
              <FilterChip label="Paso" onClick={() => toast.show('Todas tus órdenes están en el paso de pago', 'gray')} />
              <FilterChip label={STATES[state] ? STATE_LABEL[STATES[state]!]! : 'Estado'} active={state > 0} onClick={() => setState((s) => (s + 1) % STATES.length)} />
            </div>
            <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
              {inProgress.map((o) => (
                <OrderCard key={o.id} order={o} onClick={() => open(o)} />
              ))}
              {inProgress.length === 0 && <p className="py-10 text-center text-body2 text-muted">No hay órdenes con este filtro.</p>}
            </div>
          </>
        )}

        {tab === 'historial' && (
          <>
            <div className="mt-4 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none]">
              {(
                [
                  ['todo', 'Ver todo'],
                  ['completadas', 'Completadas'],
                  ['canceladas', 'Canceladas'],
                  ['perdidas', 'Perdidas'],
                ] as [Hist, string][]
              ).map(([v, l]) => (
                <Badge key={v} active={hist === v} onClick={() => setHist(v)}>
                  {l}
                </Badge>
              ))}
            </div>
            <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
              {history.map((o) => (
                <OrderCard key={o.id} order={o} onClick={() => open(o)} />
              ))}
            </div>
          </>
        )}

        {tab === 'disponibles' && (
          <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => navigate('/comercio/comisiones')}
              className="flex w-full items-center justify-between rounded-[8px] bg-[#8d353566] px-4 py-3 text-left active:brightness-110"
            >
              <span className="flex items-start gap-3">
                <svg viewBox="0 0 24 24" className="mt-[2px] size-6 shrink-0" fill="none" stroke="#ea8689" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 4v16h18" />
                  <path d="m6 8 4 4 3-3 6 6" />
                  <path d="M19 11v4h-4" />
                </svg>
                <span className="flex w-[180px] flex-col">
                  <span className="text-body2 font-semibold text-title">Dejaste de ganar</span>
                  <span className="text-[12px] leading-4 text-body">23 órdenes que podías atender se fueron a otros comerciante o expiraron.</span>
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-body2 font-medium whitespace-nowrap text-title">$ 45,30</span>
                <Icon src={chevronWhite} />
              </span>
            </button>
            <p className="text-body2 text-muted">Las ocultaste o no viste. Mientras sigan disponibles puedes tomarlas.</p>
            {available.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                available
                footer={<SlideToTake onDone={() => navigate(`/comercio/ordenes/${o.id}`)} />}
              />
            ))}
          </div>
        )}
        <MenuMobile />
      </div>
      {toast.node}
    </Screen>
  )
}
