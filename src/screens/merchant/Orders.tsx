import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useSession } from '../../lib/session'
import { Screen } from '../../components/Screen'
import { MerchantHeader } from '../../components/MerchantHeader'
import { MenuMobile } from '../../components/MenuMobile'
import { Tabs } from '../../components/Tabs'
import { Badge } from '../../components/Badge'
import { Icon } from '../../components/MaskIcon'
import { BottomSheet } from '../../components/BottomSheet'
import { useStatusToast } from '../../components/Feedback'
import { OrderCard, SlideToTake } from '../../components/OrderBits'
import { ORDERS, type Order, type OrderKind, type OrderStatus } from '../../lib/orders'
import chevronWhite from '../../assets/icons/chevron-right-white.svg'
import arrowDownSm from '../../assets/icons/arrow-down-sm.svg'

type Tab = 'disponibles' | 'curso' | 'historial'
type Hist = 'todo' | 'completadas' | 'canceladas' | 'expiradas' | 'perdidas'
type FilterOpen = 'tipo' | 'paso' | 'estado' | null

const KINDS: (OrderKind | null)[] = [null, 'venta', 'compra', 'recarga', 'retiro']
const KIND_LABEL: Record<OrderKind, string> = { venta: 'Venta', compra: 'Compra', recarga: 'Recarga', retiro: 'Retiro' }
const KIND_SUB: Record<OrderKind, string> = {
  venta:   'Recibes fiat · liberas USDT',
  compra:  'Pagas fiat · recibes USDT',
  recarga: 'Recarga a casa de apuestas',
  retiro:  'Retiro de casa de apuestas',
}
const STATES: (OrderStatus | null)[] = [null, 'turno', 'espera', 'disputa']
const STATE_LABEL: Partial<Record<OrderStatus, string>> = { turno: 'Tu turno', espera: 'En espera', disputa: 'En disputa' }
const STATE_SUB: Partial<Record<OrderStatus, string>> = {
  turno:   'Debes realizar una acción ahora',
  espera:  'Esperando acción del usuario',
  disputa: 'Orden en revisión por soporte',
}

// ── Componentes de filtro ────────────────────────────────────────────────────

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

function FilterOption({
  label, sub, selected, onSelect,
}: {
  label: string; sub?: string; selected: boolean; onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center justify-between gap-3 py-[14px] text-left active:opacity-70"
    >
      <div className="flex flex-col gap-[3px]">
        <span className={`text-body2 ${selected ? 'font-semibold text-primary' : 'text-title'}`}>{label}</span>
        {sub && <span className="text-[12px] leading-4 text-soft">{sub}</span>}
      </div>
      {selected && (
        <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10l4 4 8-8" />
        </svg>
      )}
    </button>
  )
}

function SheetDivider() {
  return <div className="h-px w-full bg-[#4c556e33]" />
}

// ── Pantalla principal ───────────────────────────────────────────────────────

/** Figma: Ordenes (Disponibles · En curso · Historial) */
export default function Orders() {
  const navigate = useNavigate()
  const { online, setSession } = useSession()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'curso'
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true })

  const [hist, setHist] = useState<Hist>('todo')
  const [kind, setKind] = useState(0)
  const [state, setState] = useState(0)
  const [openFilter, setOpenFilter] = useState<FilterOpen>(null)
  const toast = useStatusToast()

  const open = (o: Order) =>
    navigate(o.status === 'disputa' ? `/comercio/ordenes/${o.id}/disputa` : `/comercio/ordenes/${o.id}`)

  const inProgress = ORDERS.filter((o) => ['turno', 'espera', 'disputa'].includes(o.status) && o.id.match(/^\d/))
    .filter((o) => !KINDS[kind] || o.kind === KINDS[kind])
    .filter((o) => !STATES[state] || o.status === STATES[state])

  const history = ORDERS.filter((o) => /^[hcp]\d/.test(o.id)).filter((o) => {
    if (hist === 'todo')        return true
    if (hist === 'completadas') return o.status === 'completada'
    if (hist === 'canceladas')  return o.status === 'cancelada'
    if (hist === 'expiradas')   return o.status === 'expirada'
    return o.status === 'perdida'
  })

  const available = ORDERS.filter((o) => /^a\d/.test(o.id))

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        <MerchantHeader />
        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">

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

          {/* ── En curso ── */}
          {tab === 'curso' && (
            <>
              <div className="mx-6 mt-4 flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
                <FilterChip
                  icon
                  label="Filtros"
                  active={kind > 0 || state > 0}
                  onClick={() => { setKind(0); setState(0) }}
                />
                <span className="h-[26px] w-px shrink-0 bg-[#4c556e]" />
                <FilterChip
                  label={KINDS[kind] ? KIND_LABEL[KINDS[kind]!] : 'Tipo'}
                  active={kind > 0}
                  onClick={() => setOpenFilter('tipo')}
                />
                <FilterChip
                  label="Paso"
                  onClick={() => setOpenFilter('paso')}
                />
                <FilterChip
                  label={STATES[state] ? STATE_LABEL[STATES[state]!]! : 'Estado'}
                  active={state > 0}
                  onClick={() => setOpenFilter('estado')}
                />
              </div>
              <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
                {inProgress.map((o, i) => (
                  <div key={o.id} style={{ animation: `slide-up 0.35s ease-out ${i * 0.07}s both` }}>
                    <OrderCard order={o} onClick={() => open(o)} />
                  </div>
                ))}
                {inProgress.length === 0 && (
                  <p className="py-10 text-center text-body2 text-muted">No hay órdenes con este filtro.</p>
                )}
              </div>
            </>
          )}

          {/* ── Historial ── */}
          {tab === 'historial' && (
            <>
              <div className="mt-4 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none]">
                {(
                  [
                    ['todo',        'Ver todo'],
                    ['completadas', 'Completadas'],
                    ['canceladas',  'Canceladas'],
                    ['expiradas',   'Expiradas'],
                    ['perdidas',    'Perdidas'],
                  ] as [Hist, string][]
                ).map(([v, l]) => (
                  <Badge key={v} active={hist === v} onClick={() => setHist(v)}>
                    {l}
                  </Badge>
                ))}
              </div>
              <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
                {history.map((o, i) => (
                  <div key={o.id} style={{ animation: `slide-up 0.35s ease-out ${i * 0.07}s both` }}>
                    <OrderCard order={o} onClick={() => open(o)} />
                  </div>
                ))}
                {history.length === 0 && (
                  <p className="py-10 text-center text-body2 text-muted">No hay órdenes en esta categoría.</p>
                )}
              </div>
            </>
          )}

          {/* ── Disponibles ── */}
          {tab === 'disponibles' && (
            <div className="mx-6 mt-4 mb-6 flex flex-col gap-4">
              {!online ? (
                /* Estado pausado */
                <div className="flex min-h-[58vh] flex-col items-center justify-center gap-6 animate-[fade-in_0.4s_ease-out_both]">
                  {/* Ícono pausado */}
                  <div className="relative flex size-20 items-center justify-center rounded-full bg-[#4c556e1a]">
                    <div className="absolute inset-0 rounded-full border-2 border-[#4c556e33]" />
                    <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="#8891a7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                  </div>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <p className="text-body1 font-semibold text-title">Estás pausado</p>
                    <p className="max-w-[260px] text-[13px] leading-5 text-soft">
                      No recibirás nuevas órdenes mientras estés pausado. Actívate para empezar a recibir solicitudes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSession({ online: true })}
                    className="flex min-h-12 items-center justify-center rounded-[8px] bg-[#0eb5994d] px-6 py-2 text-body2 font-semibold text-[#2eefcf] active:opacity-80 animate-[slide-up_0.4s_ease-out_0.15s_both]"
                  >
                    Activarme ahora
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/comercio/comisiones-perdidas')}
                    className="flex items-center gap-1 text-[12px] leading-4 text-muted active:opacity-70"
                  >
                    Ver comisiones que perdiste
                    <Icon src={chevronWhite} className="size-3 opacity-50" />
                  </button>
                </div>
              ) : (
                /* Estado en línea: banner + órdenes */
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/comercio/comisiones-perdidas')}
                    className="flex w-full items-center justify-between rounded-[8px] border border-[#b0707044] bg-[#b0707012] px-4 py-3 text-left active:brightness-110 animate-[slide-up_0.4s_ease-out_0.1s_both]"
                  >
                    <span className="flex items-start gap-3">
                      <svg viewBox="0 0 24 24" className="mt-[2px] size-6 shrink-0" fill="none" stroke="#b07878" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                      </svg>
                      <span className="flex w-[180px] flex-col gap-[2px]">
                        <span className="text-body2 font-semibold text-[#c08888]">$45,30 tomados por otros mientras no estabas</span>
                        <span className="text-[12px] leading-4 text-soft">23 órdenes que otros comerciantes sí tomaron</span>
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Icon src={chevronWhite} />
                    </span>
                  </button>
                  <p className="text-body2 text-muted">Estas órdenes aún están abiertas. Desliza para tomarlas.</p>
                  {available.map((o, i) => (
                    <div key={o.id} style={{ animation: `slide-up 0.4s ease-out ${0.3 + i * 0.1}s both` }}>
                      <OrderCard
                        order={o}
                        available
                        vip={i === 0}
                        expiresIn={[272, 135][i] ?? 300}
                        footer={<SlideToTake onDone={() => navigate(`/comercio/ordenes/${o.id}`)} />}
                      />
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

        </div>
        <MenuMobile />
      </div>
      {toast.node}

      {/* ── Bottom sheet: Tipo de orden ───────────────────────────────────── */}
      <BottomSheet open={openFilter === 'tipo'} onClose={() => setOpenFilter(null)} variant="form">
        <p className="text-body1 font-semibold text-title">Tipo de orden</p>
        <div className="flex w-full flex-col">
          {KINDS.map((k, i) => (
            <div key={i} className="flex flex-col">
              <FilterOption
                label={k ? KIND_LABEL[k] : 'Todos los tipos'}
                sub={k ? KIND_SUB[k] : undefined}
                selected={kind === i}
                onSelect={() => { setKind(i); setOpenFilter(null) }}
              />
              {i < KINDS.length - 1 && <SheetDivider />}
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* ── Bottom sheet: Paso ────────────────────────────────────────────── */}
      <BottomSheet open={openFilter === 'paso'} onClose={() => setOpenFilter(null)} variant="form">
        <p className="text-body1 font-semibold text-title">Paso de la orden</p>
        <div className="flex w-full flex-col">
          <FilterOption
            label="Todos los pasos"
            selected
            onSelect={() => setOpenFilter(null)}
          />
          <SheetDivider />
          <FilterOption
            label="Pago"
            sub="Esperando confirmación de transferencia"
            selected={false}
            onSelect={() => {
              toast.show('Todas tus órdenes activas están en este paso', 'gray')
              setOpenFilter(null)
            }}
          />
          <SheetDivider />
          <FilterOption
            label="Acreditación"
            sub="Verificando recepción de fondos"
            selected={false}
            onSelect={() => {
              toast.show('No tienes órdenes en acreditación ahora', 'gray')
              setOpenFilter(null)
            }}
          />
        </div>
      </BottomSheet>

      {/* ── Bottom sheet: Estado ──────────────────────────────────────────── */}
      <BottomSheet open={openFilter === 'estado'} onClose={() => setOpenFilter(null)} variant="form">
        <p className="text-body1 font-semibold text-title">Estado de la orden</p>
        <div className="flex w-full flex-col">
          {STATES.map((s, i) => (
            <div key={i} className="flex flex-col">
              <FilterOption
                label={s ? STATE_LABEL[s]! : 'Todos los estados'}
                sub={s ? STATE_SUB[s] : undefined}
                selected={state === i}
                onSelect={() => { setState(i); setOpenFilter(null) }}
              />
              {i < STATES.length - 1 && <SheetDivider />}
            </div>
          ))}
        </div>
      </BottomSheet>
    </Screen>
  )
}
