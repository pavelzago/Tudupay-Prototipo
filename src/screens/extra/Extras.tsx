import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Tabs } from '../../components/Tabs'
import { Button } from '../../components/Button'
import { Icon } from '../../components/MaskIcon'
import { SubtleDivider } from '../../components/ActivityItem'
import { useStatusToast } from '../../components/Feedback'
import { BronzeBadge } from '../../components/MerchantHeader'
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
  { title: 'Recarga Mas1×2', date: '16 sep', pts: '+ 24' },
  { title: 'Envío a Daniela R.', date: '16 sep', pts: '+ 16' },
  { title: 'Invitaste a un amigo', date: '12 sep', pts: '+ 50' },
  { title: 'Canje: 1 USDT', date: '10 sep', pts: '- 100' },
]

/** Puntos (banner de Home). Sin frame mobile en el Figma: se arma con el design system. */
export function Points() {
  const navigate = useNavigate()
  const [points, setPoints] = useState(380)
  const toast = useStatusToast()
  const goal = 500
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col px-6 pt-8 pb-8">
        <ScreenHeader title="Mis puntos" onBack={() => navigate('/home')} />
        <div className="mt-6 flex flex-col gap-4 rounded-[12px] border border-[#4c556e66] bg-[#4c556e33] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-body2 text-body">
              Nivel Bronce <BronzeBadge />
            </span>
            <span className="text-[12px] leading-4 text-muted">Siguiente: Plata</span>
          </div>
          <p className="text-[40px] leading-[56px] font-medium text-title">
            {points} <span className="text-body1 text-body">pts</span>
          </p>
          <div className="flex flex-col gap-1">
            <div className="h-2 w-full rounded-[16px] bg-[#4c556e80]">
              <div className="h-2 rounded-[16px] bg-logo transition-[width]" style={{ width: `${Math.min(100, (points / goal) * 100)}%` }} />
            </div>
            <p className="text-[12px] leading-4 text-muted">Te faltan {Math.max(0, goal - points)} pts para subir a Plata</p>
          </div>
        </div>
        <div className="mt-4 rounded-[8px] bg-[#0eb5991a] px-4 py-3 text-body2 text-body">Gana 1 punto por cada dólar que muevas y 50 por cada amigo que invites.</div>
        <p className="mt-6 text-body1 font-medium text-white">Historial</p>
        <div className="mt-4 flex flex-col gap-4">
          {HISTORY.map((h, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-[2px]">
                  <p className="text-body2 font-medium text-strong">{h.title}</p>
                  <p className="text-[12px] leading-4 text-soft">{h.date}</p>
                </div>
                <p className={`text-body2 font-medium ${h.pts.startsWith('+') ? 'text-success' : 'text-danger'}`}>{h.pts} pts</p>
              </div>
              {i < HISTORY.length - 1 && <SubtleDivider />}
            </div>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-3 pt-8">
          <Button
            className="w-full"
            disabled={points < 100}
            onClick={() => {
              setPoints((p) => p - 100)
              toast.show('Canjeaste 100 pts por 1 USDT')
            }}
          >
            Canjear 100 pts por 1 USDT
          </Button>
          <Button level="secondary" className="w-full" onClick={() => navigate('/invitar')}>
            Invitar amigos
          </Button>
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
