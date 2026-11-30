import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { HeaderMobile } from '../../components/HeaderMobile'
import { MerchantHeader } from '../../components/MerchantHeader'
import { Icon } from '../../components/MaskIcon'
import percentage from '../../assets/icons/percentage-group.svg'
import chevronWhite from '../../assets/icons/chevron-right-white.svg'
import { ActionButton } from '../../components/ActionButton'
import { BannerFriend, MerchantPointsBanner, MerchantRetosBanner, PeakHoursBanner, PointsBanner } from '../../components/Banners'
import { Tabs } from '../../components/Tabs'
import { Badge } from '../../components/Badge'
import { ActivityItem, type Activity } from '../../components/ActivityItem'
import { MenuMobile } from '../../components/MenuMobile'
import { AssetCard } from '../../components/AssetCard'
import { ASSETS } from '../../lib/data'
import { DepositSheet } from './DepositSheet'
import { SendSheet } from './SendSheet'
import { RequestSheet } from '../merchant/RequestSheet'
import { useSession } from '../../lib/session'
import { useStatusToast } from '../../components/Feedback'
import { REQUESTS } from '../../lib/orders'
import line from '../../assets/brand/divider-line.svg'
import addDark from '../../assets/icons/add-dark.svg'
import send from '../../assets/icons/send.svg'
import p2p from '../../assets/icons/p2p.svg'
import coinsSwap from '../../assets/icons/coins-swap-group.svg'
import eye from '../../assets/icons/eye-group.svg'

const ACTIVITY: Activity[] = [
  { id: '1', kind: 'retiro', filter: 'P2P', title: 'Retiro P2P · Daniela R.', subtitle: 'Hoy 11:24 · Banesco ···4821', amount: '$ 16.00', status: 'En curso', statusTone: 'warning' },
  { id: '2', kind: 'recarga', filter: 'Depósito', title: 'Recarga Mas1x2', subtitle: 'Hoy 11:24 · Banesco ···4821', amount: '$ 24.00', status: 'Completado' },
  { id: '3', kind: 'deposito', filter: 'Depósito', title: 'Depósito USDT', subtitle: 'Ayer 12:10 · Internacional', amount: '+ $ 16.00 USD', amountTone: 'success', status: 'Completado' },
  { id: '4', kind: 'envio', filter: 'Envios', title: 'Envio · Daniela R.', subtitle: '16 sep · Sin comisión', amount: '- $ 16.00 USD', amountTone: 'danger', status: 'Completado' },
]

const FILTERS = ['Todos', 'P2P', 'Depósito', 'Envios', 'Conversión'] as const
type Filter = (typeof FILTERS)[number]

/** iconoir:coins-swap: el grupo vectorial va con los insets exactos del componente de Figma. */
function CoinsSwapIcon() {
  return (
    <span className="relative size-6 shrink-0 overflow-clip">
      <span className="absolute inset-[8.33%]">
        <span className="absolute inset-[-3.75%]">
          <img alt="" className="block size-full max-w-none" src={coinsSwap} />
        </span>
      </span>
    </span>
  )
}

/** Figma: Home usuario | Cop | Mobile (402 × 1165) */
/** Tarjeta "Mis comisiones" del Home comerciante. */
function CommissionCard({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-[350px] flex-col items-start overflow-clip rounded-[8px] bg-[#0eb59933] p-3 text-left active:bg-[#0eb5994d]">
      <span className="flex w-full items-center justify-between">
        <span className="flex min-w-px flex-1 items-center gap-2">
          <span className="relative block size-8 shrink-0 overflow-clip">
            <span className="absolute inset-[8.33%]">
              <span className="absolute inset-[-2.81%]">
                <img alt="" className="block size-full max-w-none" src={percentage} />
              </span>
            </span>
          </span>
          <span className="flex min-w-px flex-1 flex-col items-start">
            <span className="text-body2 font-medium whitespace-nowrap text-title">Mis comisiones</span>
            <span className="w-full text-caption text-soft">Venta 1,2% · Compra 0,9% · plataforma 0,3%</span>
          </span>
        </span>
        <span className="flex items-center gap-3">
          <span className="flex w-[72px] flex-col items-end justify-center text-body2 font-medium whitespace-nowrap text-title">$ 22,00</span>
          <Icon src={chevronWhite} />
        </span>
      </span>
    </button>
  )
}

export default function HomeUser({ sheet, merchant }: { sheet?: 'deposito' | 'enviar'; merchant?: boolean }) {
  const navigate = useNavigate()
  const [hidden, setHidden] = useState(false)
  const [tab, setTab] = useState<'actividad' | 'activos'>('actividad')
  const [filter, setFilter] = useState<Filter>('Todos')
  // Comerciante: al ponerse "En línea" llega una "Nueva solicitud" (rota entre los 4 tipos del Figma).
  const { online } = useSession()
  const [req, setReq] = useState<number | null>(null)
  const nextReq = useRef(0)
  const wasOnline = useRef(online)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const toast = useStatusToast()
  const queueRequest = (ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setReq(nextReq.current % REQUESTS.length)
      nextReq.current += 1
    }, ms)
  }
  useEffect(() => {
    if (merchant && online && !wasOnline.current) queueRequest(1500)
    if (!online) {
      clearTimeout(timer.current)
      setReq(null)
    }
    wasOnline.current = online
  }, [online, merchant]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), [])
  const closeReq = (msg: string) => {
    setReq(null)
    toast.show(msg, 'gray')
    if (online) queueRequest(10000)
  }

  const items = filter === 'Todos' ? ACTIVITY : ACTIVITY.filter((a) => a.filter === filter)

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {merchant ? <MerchantHeader /> : <HeaderMobile />}

        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
        {/* Grupo · Tu balance */}
        <div className="mt-[48px] flex flex-col items-center pl-px">
          <div className="flex w-full items-center justify-center gap-2">
            <p className="text-center text-body2 whitespace-nowrap text-soft">Tu balance</p>
            <button type="button" aria-label={hidden ? 'Mostrar balance' : 'Ocultar balance'} onClick={() => setHidden((h) => !h)} className="relative size-5 overflow-clip">
              <span className="absolute inset-[20.83%_9.95%_20.83%_9.94%]">
                <span className="absolute inset-[-4.29%_-3.12%]">
                  <img alt="" className="block size-full max-w-none" src={eye} />
                </span>
              </span>
            </button>
          </div>
          <div className="flex items-end gap-1 text-center font-medium">
            <p className="text-[40px] leading-[56px] whitespace-nowrap text-title">{hidden ? '$ ••••' : '$ 0.00'}</p>
            <p className="h-[37px] w-[55px] text-[24px] leading-8 text-soft">Cop</p>
          </div>
        </div>

        {/* SetButton */}
        <div className="mt-[40px] flex items-center justify-center gap-6">
          <ActionButton main icon={addDark} label="Depositar" onClick={() => navigate(merchant ? '/comercio/depositar' : '/home/depositar')} />
          <ActionButton icon={send} label="Enviar" onClick={() => navigate(merchant ? '/comercio/enviar' : '/home/enviar')} />
          <ActionButton icon={p2p} label="P2P" onClick={() => navigate(merchant ? '/comercio/p2p' : '/p2p')} />
          <ActionButton icon={<CoinsSwapIcon />} label="Convertir" onClick={() => navigate('/convertir')} />
        </div>

        <div className="mx-6 mt-[40px] flex flex-col gap-4">
          <div className="relative h-0 w-full">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block size-full max-w-none" src={line} />
            </div>
          </div>
          {!merchant && <BannerFriend onInvite={() => navigate('/invitar')} />}
          {merchant ? (
            <>
              <PeakHoursBanner onClick={() => navigate('/comercio/ordenes?tab=disponibles')} />
              <CommissionCard onClick={() => navigate('/comercio/comisiones')} />
              <MerchantPointsBanner onClick={() => navigate('/comercio/puntos')} />
              <MerchantRetosBanner onClick={() => navigate('/comercio/retos')} />
            </>
          ) : (
            <PointsBanner onClick={() => navigate('/puntos')} />
          )}
        </div>

        <div className={`mx-6 flex flex-col gap-4 ${tab === 'actividad' && !merchant ? 'mt-[31px]' : 'mt-4'}`}>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'actividad', label: 'Actividad' },
              { value: 'activos', label: 'Mis activos' },
            ]}
          />
        </div>

        {tab === 'actividad' ? (
          <>
            <div className="mt-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none]">
              {FILTERS.map((f) => (
                <Badge key={f} active={filter === f} onClick={() => setFilter(f)}>
                  {f}
                </Badge>
              ))}
            </div>
            <div className="mx-6 mt-[34px] mb-10 flex flex-col items-start gap-4">
              {items.length === 0 && <p className="text-body2 text-soft">No hay movimientos de este tipo.</p>}
              {items.map((a, i) => (
                <ActivityItem key={a.id} a={a} last={i === items.length - 1} />
              ))}
            </div>
          </>
        ) : (
          <div className="mx-6 mt-6 mb-6 flex flex-col items-start gap-2">
            {ASSETS.map((a) => (
              <AssetCard key={a.symbol} a={a} />
            ))}
          </div>
        )}
        </div>{/* fin scroll */}

        <MenuMobile />
      </div>
      {merchant && (
        <RequestSheet
          request={req === null ? null : REQUESTS[req]}
          onTake={() => {
            const r = REQUESTS[req!]
            setReq(null)
            navigate(`/comercio/ordenes/${r.orderId}`)
          }}
          onDismiss={() => closeReq('Solicitud rechazada')}
          onExpire={() => closeReq('La solicitud expiró')}
        />
      )}
      {toast.node}
      <DepositSheet open={sheet === 'deposito'} onClose={() => navigate(merchant ? '/comercio' : '/home')} />
      <SendSheet open={sheet === 'enviar'} onClose={() => navigate(merchant ? '/comercio' : '/home')} />
    </Screen>
  )
}
