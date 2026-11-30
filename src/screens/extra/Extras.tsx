import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Tabs } from '../../components/Tabs'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import { SubtleDivider } from '../../components/ActivityItem'
import { useStatusToast } from '../../components/Feedback'
import { useSession } from '../../lib/session'
import arrowDown from '../../assets/icons/arrow-downward.svg'
import arrowUp from '../../assets/icons/arrow-upward.svg'
import shield from '../../assets/icons/shield.svg'
import diamond from '../../assets/icons/diamond.svg'
import ticket from '../../assets/icons/ticket.svg'

type Notif = { id: number; icon: string; bg: string; title: string; body: string; time: string; unread: boolean; to?: string }

const NOTIFS: Notif[] = [
  { id: 1, icon: arrowDown, bg: 'bg-[#0eb5994d]', title: 'Depósito recibido', body: 'Recibiste $ 16.00 USD en tu billetera USDT.', time: 'Hace 5 min', unread: true, to: '/home' },
  { id: 2, icon: ticket, bg: 'bg-[#ffb7003b]', title: 'Recarga completada', body: 'Tu recarga de $ 24.00 en Mas1×2 ya está disponible.', time: 'Hace 1 h', unread: true, to: '/servicios' },
  { id: 3, icon: diamond, bg: 'bg-[#9e72cd59]', title: 'Ganaste 120 puntos', body: 'Sigue usando Tudupay para subir a nivel Plata.', time: 'Ayer', unread: false, to: '/puntos' },
  { id: 4, icon: arrowUp, bg: 'bg-info', title: 'Envío completado', body: 'Enviaste $ 16.00 USD a Daniela R.', time: '16 sep', unread: false, to: '/home' },
  { id: 5, icon: shield, bg: 'bg-[#4c556e4d]', title: 'Nuevo inicio de sesión', body: 'Detectamos un inicio de sesión desde Chrome en Quito.', time: '14 sep', unread: false, to: '/perfil/seguridad' },
]

/**
 * Notificaciones (campana del HeaderMobile). No hay frame mobile en el Figma:
 * se arma con ScreenHeader, Tabs y filas de actividad del design system.
 */
export function Notifications() {
  const navigate = useNavigate()
  const { role } = useSession()
  const [list, setList] = useState(NOTIFS)
  const [tab, setTab] = useState<'todas' | 'nuevas'>('todas')
  const shown = tab === 'todas' ? list : list.filter((n) => n.unread)
  const unread = list.filter((n) => n.unread).length
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col px-6 pt-8 pb-8">
        <div className="flex items-center justify-between">
          <ScreenHeader title="Notificaciones" onBack={() => navigate(role === 'comerciante' ? '/comercio' : '/home')} />
          {unread > 0 && (
            <button type="button" onClick={() => setList((l) => l.map((n) => ({ ...n, unread: false })))} className="shrink-0 text-[12px] leading-4 text-primary">
              Marcar leídas
            </button>
          )}
        </div>
        <div className="mt-6">
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'todas', label: 'Todas' },
              { value: 'nuevas', label: unread ? `Nuevas (${unread})` : 'Nuevas' },
            ]}
          />
        </div>
        <div className="mt-6 flex flex-col gap-4">
          {shown.map((n, i) => (
            <div key={n.id} className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setList((l) => l.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
                  if (n.to) navigate(n.to)
                }}
                className="flex w-full items-start gap-2 text-left"
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-[8px] ${n.bg}`}>
                  <Icon src={n.icon} />
                </span>
                <span className="flex min-w-px flex-1 flex-col gap-[2px]">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-body2 font-medium text-strong">{n.title}</span>
                    <span className="shrink-0 text-[12px] leading-4 text-soft">{n.time}</span>
                  </span>
                  <span className="text-[12px] leading-4 text-body">{n.body}</span>
                </span>
                {n.unread && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />}
              </button>
              {i < shown.length - 1 && <SubtleDivider />}
            </div>
          ))}
          {shown.length === 0 && <p className="py-16 text-center text-body2 text-muted">No tienes notificaciones nuevas.</p>}
        </div>
      </div>
    </Screen>
  )
}

const HISTORY = [
  { title: 'Recarga Mas1×2',       date: 'Hoy 11:24', pts: '+24'  },
  { title: 'Envío a Daniela R.',   date: 'Hoy 10:12', pts: '+16'  },
  { title: 'Invitaste a un amigo', date: 'Ayer',       pts: '+50'  },
  { title: 'Canje: $1 USDT',       date: '10 sep',     pts: '-100' },
]

const USER_REDEEMS = [
  { title: '$1 USDT a tu wallet',          sub: 'Se acredita al instante',                        cost: 1000 },
  { title: '$5 USDT a tu wallet',          sub: 'Ahorras 500 pts',                                cost: 4500 },
  { title: 'Recarga sin comisión',         sub: 'Un uso en recargas o cobros por transferencia',  cost: 2000 },
  { title: 'Apuesta gratis de $10 en GolMax', sub: 'Patrocinado por GolMax',                      cost: 3000 },
  { title: 'Recarga sin comisión',         sub: 'Un uso en recargas o cobros por transferencia',  cost: 2000 },
  { title: '$10 USDT a tu wallet',         sub: 'Ahorras 500 pts',                                cost: 8500 },
]

const HOW_TO_EARN = [
  { title: 'Orden P2P o de casa completada', rate: '0.5 pts por $1' },
  { title: 'Compras con tarjeta',            rate: '1 pt por $1'    },
  { title: 'Tus propias recargas a casas',   rate: '1–2 pts por $1' },
  { title: 'Invita a un comerciante',        rate: '1,000 pts'      },
]

/** Figma: Puntos — Canjear / Cómo ganar / Historial */
export function Points() {
  const navigate = useNavigate()
  const [points, setPoints] = useState(2500)
  const [tab, setTab] = useState<'canjear' | 'ganar' | 'historial'>('canjear')
  const toast = useStatusToast()
  const [floats, setFloats] = useState<{ id: number; idx: number }[]>([])

  function redeem(cost: number, idx: number) {
    if (points < cost) return
    const id = Date.now()
    setPoints((p) => p - cost)
    setFloats((f) => [...f, { id, idx }])
    toast.show(`Canjeaste ${cost.toLocaleString('es-CO')} pts`)
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 950)
  }

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {/* Header + tarjeta + tabs — fijos */}
        <div className="shrink-0 px-6 pt-8">
          <ScreenHeader title="Puntos" onBack={() => navigate('/home')} />

          {/* Tarjeta de puntos */}
          <div className="mt-6 flex items-center overflow-clip rounded-[8px] bg-[rgba(212,253,252,0.2)] px-4 py-6 animate-[slide-up_0.4s_ease-out_both]">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1">
                <img src={diamond} alt="" className="size-3" style={{ filter: 'brightness(0) invert(1) sepia(1) saturate(2) hue-rotate(140deg)' }} />
                <p className="text-body2 text-logo">Tus puntos</p>
              </div>
              <div className="flex items-end gap-[2px]">
                <p key={points} className="text-[33px] leading-[48px] font-semibold text-logo tabular-nums animate-[count-enter_0.3s_ease-out_both]">
                  {points.toLocaleString('es-CO')}
                </p>
                <p className="mb-[6px] text-body2 text-logo">pts</p>
              </div>
              <p className="text-[12px] leading-4 text-logo/70">
                ≈ ${((points / 1000) * 1.37).toFixed(2)} en saldo · +293 pts este mes
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-4">
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { value: 'canjear',   label: 'Canjear'     },
                { value: 'ganar',     label: 'Cómo ganar'  },
                { value: 'historial', label: 'Historial'   },
              ]}
            />
          </div>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6 pb-8">

          {tab === 'canjear' && (
            <div className="mt-4 flex flex-col gap-3">
              {USER_REDEEMS.map((r, i) => {
                const canAfford = points >= r.cost
                const missing = r.cost - points
                return (
                  <div key={i} className="flex flex-col gap-3" style={{ animation: `slide-up 0.4s ease-out ${i * 0.07}s both` }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-[2px]">
                        <p className="text-body2 font-medium text-strong">{r.title}</p>
                        <p className="text-[12px] leading-4 text-muted">{r.sub}</p>
                        <p className="text-[12px] leading-4 text-logo">{r.cost.toLocaleString('es-CO')} pts</p>
                      </div>
                      <div className="relative shrink-0">
                        {floats.filter((f) => f.idx === i).map((f) => (
                          <span key={f.id} className="pointer-events-none absolute right-0 -top-2 text-[13px] font-semibold text-primary" style={{ animation: 'float-up 0.9s ease-out forwards' }}>
                            −{r.cost.toLocaleString('es-CO')}
                          </span>
                        ))}
                        {canAfford ? (
                          <button
                            type="button"
                            onClick={() => redeem(r.cost, i)}
                            className="flex min-h-12 items-center justify-center px-4 py-2 text-body2 font-medium text-primary active:opacity-70"
                          >
                            Canjear
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="flex min-h-12 items-center justify-center rounded-[8px] border-[1.5px] border-[#8891a7] bg-white/5 px-4 py-2 text-body2 font-medium text-muted"
                          >
                            Faltan {missing.toLocaleString('es-CO')}
                          </button>
                        )}
                      </div>
                    </div>
                    {i < USER_REDEEMS.length - 1 && <SubtleDivider />}
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'ganar' && (
            <div className="mt-4 flex flex-col gap-2">
              {HOW_TO_EARN.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-[8px] border border-[#11479266] bg-[#11479226] px-3 py-4"
                  style={{ animation: `slide-up 0.4s ease-out ${i * 0.08}s both` }}
                >
                  <p className="text-body2 font-medium text-title">{item.title}</p>
                  <p className="shrink-0 text-body2 font-medium text-logo">{item.rate}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'historial' && (
            <div className="mt-4 flex flex-col gap-4 animate-[fade-in_0.3s_ease-out_both]">
              {HISTORY.map((h, i) => (
                <div key={i} className="flex flex-col gap-3" style={{ animation: `slide-up 0.35s ease-out ${i * 0.07}s both` }}>
                  <div className="flex items-start justify-between">
                    <div className="flex flex-col gap-[2px]">
                      <p className="text-body2 font-medium text-strong">{h.title}</p>
                      <p className="text-[12px] leading-4 text-soft">{h.date}</p>
                    </div>
                    <p className={`shrink-0 text-body2 font-medium ${h.pts.startsWith('+') ? 'text-success' : 'text-danger'}`}>
                      {h.pts} pts
                    </p>
                  </div>
                  {i < HISTORY.length - 1 && <SubtleDivider />}
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
