import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../../lib/session'
import { BackButton } from '../../components/TitleHeader'
import { Composer } from '../../components/Chat'

// ── Tipos ──────────────────────────────────────────────────────────────────

type Msg = {
  id: string
  role: 'ai' | 'user'
  text: string
  ts: string
  authCard?: AuthCard
}

type AuthCard = {
  action: string
  detail: string
  approved?: boolean
}

type Automation = {
  id: string
  title: string
  description: string
  status: 'activa' | 'ejecutada' | 'pendiente' | 'cancelada'
  ts: string
  authorized: boolean
  iconKey?: string
}

// ── Respuestas pre-programadas ──────────────────────────────────────────────

function now() {
  return new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
}

function uid() {
  return Math.random().toString(36).slice(2)
}

const QUICK_PROMPTS = [
  '¿Cuándo debo conectarme hoy?',
  '¿Cómo mejorar mis comisiones?',
  'Programa una alarma a las 6 pm',
  '¿Cómo subo a nivel Plata?',
]

function getResponse(text: string): { text: string; authCard?: AuthCard } {
  const t = text.toLowerCase()

  if (/(hora|conect|pico|cuando|6|7|8)/i.test(t)) {
    return {
      text: '📊 Según el historial de tu zona, los **picos de demanda** son:\n\n• **6:00 – 9:00 am** · Recargas de inicio de jornada\n• **12:00 – 2:00 pm** · Pagos de mediodía\n• **5:30 – 8:30 pm** · Mayor volumen del día 🔥\n\nTe recomiendo conectarte antes de las 5:45 pm para no perder las primeras solicitudes.',
    }
  }

  if (/(alarma|programa|recordatorio|notific)/i.test(t)) {
    const hour = text.match(/(\d{1,2})\s*(pm|am|:)/i)?.[0] ?? '6:00 pm'
    return {
      text: `Voy a programar una alarma para que te conectes a las **${hour}**, justo antes del pico de la tarde. ¿Autorizo?`,
      authCard: {
        action: `Alarma diaria · ${hour}`,
        detail: 'Se activa de lunes a viernes. Puedes cancelarla desde Automatizaciones.',
      },
    }
  }

  if (/(comisi|tarifa|porcentaj|ganancia|cobr)/i.test(t)) {
    return {
      text: '💡 Tu comisión actual (1,2% venta / 0,9% compra) está **por encima del promedio Bronce** (0,8%).\n\nPara aumentar tu volumen de órdenes sin bajar rentabilidad, te sugiero:\n\n• Bajar venta a **1,0%** en horario pico → más asignaciones\n• Mantener compra en 0,9%\n\n¿Quieres que lo ajuste automáticamente durante el pico nocturno?',
    }
  }

  if (/(ajust|cambi|baj|subi).*(comisi|tarifa)/i.test(t) || /(comisi|tarifa).*(ajust|cambi|baj|subi)/i.test(t)) {
    return {
      text: 'Voy a ajustar tu tarifa de venta a **1,0%** de 5:30 pm a 9:00 pm y restaurarla a 1,2% el resto del día. ¿Autorizo?',
      authCard: {
        action: 'Ajuste dinámico de tarifa',
        detail: 'Venta 1,0% · Pico 5:30–9:00 pm · Resto del día 1,2%',
      },
    }
  }

  if (/(plata|nivel|subir|ascend|requisi)/i.test(t)) {
    return {
      text: '🏅 Para subir a **Nivel Plata** te faltan:\n\n• **XP**: 1.000 necesitas · llevas ~340 (34%)\n• **Órdenes**: 50 necesitas · llevas 34\n• **Tasa de finalización**: >95% · la tuya es 97,1% ✅\n• **Disputas 30d**: 0 · llevas 0 ✅\n\nA este ritmo llegas en **~18 días** si mantienes tu promedio actual. Conectarte en las horas pico acelera el XP.',
    }
  }

  if (/(pago|transferencia|enviar dinero|autopago)/i.test(t)) {
    return {
      text: 'Puedo programar pagos automáticos desde tu balance USDT. ¿A quién y en qué condición quieres que ejecute el pago?',
      authCard: {
        action: 'Configurar autopago',
        detail: 'Siempre pide tu autorización antes de ejecutar cualquier transferencia.',
      },
    }
  }

  if (/(pausa|desconetar|parar|apagar)/i.test(t)) {
    return {
      text: 'Puedo pausar tu disponibilidad automáticamente cuando detecte baja demanda o si llevas más de X horas activo. ¿Configuro la pausa automática?',
      authCard: {
        action: 'Pausa automática',
        detail: 'Se activa si no hay solicitudes en 45 min fuera de horario pico.',
      },
    }
  }

  if (/(hola|buenas|hey|hi|qué puedes|ayuda)/i.test(t)) {
    return {
      text: '¡Hola! Soy **TuduMind**, tu asistente inteligente como comerciante 🧠\n\nPuedo ayudarte a:\n\n• Ver las **horas pico** de tu zona\n• Optimizar tus **comisiones**\n• Programar **alarmas y automatizaciones**\n• Seguir tu progreso hacia **Nivel Plata**\n\n¿Por dónde empezamos?',
    }
  }

  return {
    text: 'Entendido. Estoy analizando tu contexto como comerciante para darte la mejor recomendación. ¿Puedes darme más detalle sobre lo que necesitas?',
  }
}

// ── Automatizaciones de ejemplo ──────────────────────────────────────────────

const AVAILABLE: { id: string; title: string; description: string; iconKey: string; authDetail: string }[] = [
  { id: 'alarm-pm',     title: 'Alarma pico tarde',           description: 'Recordatorio 5:45 pm · Lunes a viernes',         iconKey: 'alarm',   authDetail: 'Notificación diaria a las 5:45 pm para conectarte antes del pico nocturno.' },
  { id: 'alarm-am',     title: 'Alarma pico mañana',          description: 'Recordatorio 5:45 am · Lunes a viernes',         iconKey: 'sunrise', authDetail: 'Notificación diaria a las 5:45 am para el pico de inicio de jornada.' },
  { id: 'dynamic-fee',  title: 'Ajuste dinámico de tarifa',   description: 'Venta 1,0% en pico · 1,2% resto del día',        iconKey: 'chart',   authDetail: 'TuduMind ajusta tu tarifa de venta a 1,0% de 5:30–9:00 pm y la restaura automáticamente.' },
  { id: 'auto-pause',   title: 'Pausa automática',            description: 'Se activa si no hay solicitudes en 45 min',      iconKey: 'pause',   authDetail: 'Te pausa si detecta inactividad fuera de horario pico por más de 45 minutos.' },
  { id: 'daily-report', title: 'Informe diario',              description: 'Resumen de comisiones cada noche a las 9 pm',    iconKey: 'report',  authDetail: 'Notificación con resumen de órdenes, comisiones y XP ganado en el día.' },
]

function AutoIcon({ iconKey }: { iconKey?: string }) {
  const s = { viewBox: '0 0 24 24', className: 'size-5 shrink-0', fill: 'none', stroke: 'currentColor', strokeWidth: '1.6', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (iconKey === 'alarm') return <svg {...s}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/><path d="M5.6 4.4l1.5 1.5M16.9 4.4l1.5-1.5"/></svg>
  if (iconKey === 'sunrise') return <svg {...s}><path d="M12 2v2M4.93 7.93 6.34 9.34M2 14h2M22 14h-2M19.07 7.93l-1.41 1.41M12 6a6 6 0 0 1 6 6H6a6 6 0 0 1 6-6z"/><path d="M3 18h18"/></svg>
  if (iconKey === 'chart') return <svg {...s}><rect x="3" y="12" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="12" rx="1"/><rect x="17" y="4" width="4" height="16" rx="1"/></svg>
  if (iconKey === 'pause') return <svg {...s}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
  if (iconKey === 'report') return <svg {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
  return <svg {...s}><circle cx="12" cy="12" r="9"/></svg>
}

const SAMPLE_AUTOMATIONS: Automation[] = [
  { id: '1', title: 'Alarma diaria · 5:45 pm',      description: 'Recordatorio de conexión antes del pico nocturno.', status: 'activa',    ts: 'Hoy 5:45 pm',       authorized: true, iconKey: 'alarm'  },
  { id: '2', title: 'Ajuste dinámico de tarifa',     description: 'Venta 1,0% · Pico 5:30–9:00 pm',                  status: 'ejecutada', ts: 'Hoy 5:30 pm',       authorized: true, iconKey: 'chart'  },
  { id: '3', title: 'Pausa automática',              description: 'Sin solicitudes en 45 min fuera de horario pico.', status: 'pendiente', ts: 'Esperando condición', authorized: true, iconKey: 'pause' },
]

const STATUS_STYLE: Record<Automation['status'], { label: string; cls: string }> = {
  activa:    { label: 'Activa',    cls: 'bg-[#0eb5991a] text-primary' },
  ejecutada: { label: 'Ejecutada', cls: 'bg-[#cef3d73b] text-[#1b5f2d]' },
  pendiente: { label: 'Pendiente', cls: 'bg-[#b786011a] text-[#fee49a]' },
  cancelada: { label: 'Cancelada', cls: 'bg-[#8d353533] text-[#ea8689]' },
}

// ── FAB ────────────────────────────────────────────────────────────────────

/** Botón flotante TuduMind para el Home del comerciante. */
export function TuduMindFab() {
  const navigate = useNavigate()
  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <div className="pointer-events-auto absolute right-4 bottom-[100px]">
        {/* Luz giratoria de los colores de Tudupay */}
        <span
          className="absolute -inset-[5px] rounded-full"
          style={{
            background: 'conic-gradient(from 0deg, transparent 0%, #2eefcf 28%, #0eb599 48%, #d4fdfc 54%, transparent 68%)',
            animation: 'tudumind-rotate 2.8s linear infinite',
            filter: 'blur(4px)',
          }}
        />
        {/* Círculo base teal */}
        <button
          type="button"
          onClick={() => navigate('/comercio/tudumind')}
          className="relative flex size-[52px] items-center justify-center rounded-full shadow-[0_4px_20px_#0eb59933] backdrop-blur-[75px] transition-transform active:scale-95"
          style={{ background: '#4c556e33' }}
          aria-label="Abrir TuduMind"
        >
          {/* Estrella IA de 4 puntas */}
          <svg viewBox="0 0 24 24" className="size-[22px]" fill="white">
            <path d="M12 2C12 2 12.6 7.4 13.8 10.2C16.6 11.4 22 12 22 12C22 12 16.6 12.6 13.8 13.8C12.6 16.6 12 22 12 22C12 22 11.4 16.6 10.2 13.8C7.4 12.6 2 12 2 12C2 12 7.4 11.4 10.2 10.2C11.4 7.4 12 2 12 2Z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Pantalla de chat ────────────────────────────────────────────────────────

function AuthorizationCard({ card, onApprove, onReject }: { card: AuthCard; onApprove: () => void; onReject: () => void }) {
  if (card.approved !== undefined) {
    return (
      <div className={`mt-2 flex items-center gap-2 rounded-[12px] px-4 py-3 ${card.approved ? 'bg-[#0eb5991a]' : 'bg-[#8d353533]'}`}>
        <span className="text-[18px]">{card.approved ? '✅' : '❌'}</span>
        <p className="text-[12px] leading-4 text-body">{card.approved ? 'Autorizado · Acción programada.' : 'Acción cancelada.'}</p>
      </div>
    )
  }
  return (
    <div className="mt-2 rounded-[12px] border border-[#4c556e4d] bg-[#4c556e1a] p-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-[14px]">🔐</span>
        <p className="text-[11px] font-bold uppercase tracking-[0.8px] text-[#0eb599]">Solicitud de autorización</p>
      </div>
      <p className="text-[13px] font-medium leading-5 text-title">{card.action}</p>
      <p className="mt-[2px] text-[11px] leading-4 text-muted">{card.detail}</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onApprove}
          className="flex-1 rounded-[8px] bg-[#0eb599] py-[6px] text-[12px] font-semibold text-white active:brightness-110"
        >
          Autorizar
        </button>
        <button
          type="button"
          onClick={onReject}
          className="flex-1 rounded-[8px] border border-[#4c556e4d] py-[6px] text-[12px] font-semibold text-body active:bg-white/5"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}

function parseMd(text: string) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />')
}

/** Pantalla de chat con TuduMind: /comercio/tudumind */
export function TuduMindChat() {
  const navigate = useNavigate()
  const { name } = useSession()
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 'welcome',
      role: 'ai',
      ts: now(),
      text: `¡Hola ${name}! Soy **TuduMind**, tu asistente inteligente 🧠\n\nTengo acceso a tu contexto como comerciante: nivel Bronce, $22 ganados hoy, racha de 4 días.\n\n¿En qué te ayudo?`,
    },
  ])
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  const send = (text: string) => {
    if (!text.trim()) return
    const userMsg: Msg = { id: uid(), role: 'user', text: text.trim(), ts: now() }
    setMsgs((m) => [...m, userMsg])
    setTyping(true)
    setTimeout(() => {
      const { text: aiText, authCard } = getResponse(text)
      setMsgs((m) => [...m, { id: uid(), role: 'ai', text: aiText, ts: now(), authCard: authCard ? { ...authCard } : undefined }])
      setTyping(false)
    }, 900 + Math.random() * 400)
  }

  const approve = (msgId: string) => {
    setMsgs((m) =>
      m.map((msg) =>
        msg.id === msgId && msg.authCard ? { ...msg, authCard: { ...msg.authCard, approved: true } } : msg,
      ),
    )
    // Add confirmation message
    setTimeout(() => {
      setMsgs((m) => [
        ...m,
        {
          id: uid(),
          role: 'ai',
          ts: now(),
          text: '✅ ¡Listo! La acción quedó programada. Puedes verla y cancelarla en **Automatizaciones** cuando quieras.',
        },
      ])
    }, 300)
  }

  const reject = (msgId: string) => {
    setMsgs((m) =>
      m.map((msg) =>
        msg.id === msgId && msg.authCard ? { ...msg, authCard: { ...msg.authCard, approved: false } } : msg,
      ),
    )
  }

  return (
    <div className="relative flex h-full w-full flex-col bg-gradient-to-b from-bg-up to-bg-down">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-[#4c556e4d] px-4 pb-3 pt-12">
        <BackButton onBack={() => navigate('/comercio')} />
        <div
          className="flex size-9 shrink-0 items-center justify-center rounded-full backdrop-blur-[75px]"
          style={{ background: '#4c556e33' }}
        >
          <svg viewBox="0 0 24 24" className="size-[17px]" fill="#0eb599">
            <path d="M12 2C12 2 12.6 7.4 13.8 10.2C16.6 11.4 22 12 22 12C22 12 16.6 12.6 13.8 13.8C12.6 16.6 12 22 12 22C12 22 11.4 16.6 10.2 13.8C7.4 12.6 2 12 2 12C2 12 7.4 11.4 10.2 10.2C11.4 7.4 12 2 12 2Z" />
          </svg>
        </div>
        <div className="flex flex-1 flex-col">
          <p className="text-[15px] font-semibold text-title">TuduMind</p>
          <p className="text-[11px] leading-4 text-primary">Asistente inteligente · En línea</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/comercio/tudumind/automatizaciones')}
          className="flex items-center gap-1 rounded-full border border-[#0eb5994d] bg-[#0eb5991a] px-3 py-[5px] text-[11px] font-medium text-primary active:brightness-110"
        >
          <svg viewBox="0 0 24 24" className="size-[13px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" />
          </svg>
          Automatizaciones
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 [scrollbar-width:none]">
        <div className="flex flex-col gap-4">
          {msgs.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.role === 'ai' ? (
                <div className="flex w-full items-end gap-2">
                  {/* Avatar estrella */}
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full backdrop-blur-[75px]" style={{ background: '#4c556e33' }}>
                    <svg viewBox="0 0 24 24" className="size-[13px]" fill="#0eb599">
                      <path d="M12 2C12 2 12.6 7.4 13.8 10.2C16.6 11.4 22 12 22 12C22 12 16.6 12.6 13.8 13.8C12.6 16.6 12 22 12 22C12 22 11.4 16.6 10.2 13.8C7.4 12.6 2 12 2 12C2 12 7.4 11.4 10.2 10.2C11.4 7.4 12 2 12 2Z" />
                    </svg>
                  </div>
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className="max-w-[80%] rounded-[16px] rounded-bl-[4px] bg-[#4c556e1a] px-4 py-[10px] text-[13px] leading-[1.55] text-body"
                      dangerouslySetInnerHTML={{ __html: parseMd(msg.text) }}
                    />
                    {msg.authCard && (
                      <div className="w-full max-w-[80%]">
                        <AuthorizationCard
                          card={msg.authCard}
                          onApprove={() => approve(msg.id)}
                          onReject={() => reject(msg.id)}
                        />
                      </div>
                    )}
                    <p className="text-[10px] text-muted">{msg.ts}</p>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className="max-w-[86%] rounded-[16px] rounded-br-[4px] bg-[#0eb599] px-4 py-[10px] text-[13px] leading-[1.55] text-white"
                    dangerouslySetInnerHTML={{ __html: parseMd(msg.text) }}
                  />
                  <p className="mt-1 text-[10px] text-muted">{msg.ts}</p>
                </>
              )}
            </div>
          ))}
          {typing && (
            <div className="flex items-end gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full backdrop-blur-[75px]" style={{ background: '#4c556e33' }}>
                <svg viewBox="0 0 24 24" className="size-[13px]" fill="#0eb599">
                  <path d="M12 2C12 2 12.6 7.4 13.8 10.2C16.6 11.4 22 12 22 12C22 12 16.6 12.6 13.8 13.8C12.6 16.6 12 22 12 22C12 22 11.4 16.6 10.2 13.8C7.4 12.6 2 12 2 12C2 12 7.4 11.4 10.2 10.2C11.4 7.4 12 2 12 2Z" />
                </svg>
              </div>
              <div className="rounded-[16px] rounded-bl-[4px] bg-[#4c556e1a] px-4 py-[10px]">
                <div className="flex gap-[5px]">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-[6px] rounded-full bg-muted"
                      style={{ animation: `typing-dot 1.1s ease-in-out ${i * 0.18}s infinite` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Quick prompts */}
      {msgs.length <= 1 && (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-4 pt-2 pb-1 [scrollbar-width:none]">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              className="shrink-0 rounded-full border border-[#0eb5994d] bg-[#0eb5990d] px-3 py-[6px] text-[12px] text-primary active:brightness-110"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="shrink-0 border-t border-[#4c556e4d] px-4 py-3 pb-6">
        <Composer placeholder="Escríbele a TuduMind…" onSend={send} />
      </div>
    </div>
  )
}

// ── Pantalla de automatizaciones ────────────────────────────────────────────

/** Log de automatizaciones: /comercio/tudumind/automatizaciones */
export function TuduMindAutomations() {
  const navigate = useNavigate()
  const [autos, setAutos] = useState<Automation[]>(SAMPLE_AUTOMATIONS)
  const [showSheet, setShowSheet] = useState(false)
  const [pending, setPending] = useState<string | null>(null)

  const cancel = (id: string) => {
    setAutos((a) => a.map((x) => (x.id === id ? { ...x, status: 'cancelada' } : x)))
  }

  const activateId = (id: string) => {
    const avail = AVAILABLE.find((a) => a.id === id)
    if (!avail) return
    setPending(id)
    setShowSheet(false)
  }

  const confirmActivate = () => {
    const avail = AVAILABLE.find((a) => a.id === pending)
    if (!avail) return
    setAutos((prev) => [
      {
        id: avail.id,
        title: avail.title,
        description: avail.description,
        status: 'activa',
        ts: 'Ahora',
        authorized: true,
      },
      ...prev.filter((a) => a.id !== avail.id),
    ])
    setPending(null)
  }

  const pendingAvail = AVAILABLE.find((a) => a.id === pending)

  return (
    <div className="relative flex h-full w-full flex-col bg-gradient-to-b from-bg-up to-bg-down">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#4c556e4d] px-4 pb-3 pt-12">
        <div className="flex items-center gap-2">
          <BackButton onBack={() => navigate('/comercio/tudumind')} />
          <div className="flex flex-col">
            <p className="text-[18px] font-medium leading-6 text-body">Automatizaciones</p>
            <p className="text-[12px] leading-4 text-muted">Acciones programadas por TuduMind</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowSheet(true)}
          className="flex size-10 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
          aria-label="Nueva automatización"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      {/* Info banner */}
      <div className="mx-4 mt-4 flex items-start gap-3 rounded-[12px] border border-[#0eb5992a] bg-[#0eb5990d] p-3">
        <span className="text-[16px]">🔐</span>
        <p className="text-[12px] leading-[1.5] text-muted">
          TuduMind siempre pide tu autorización antes de ejecutar cualquier acción. Puedes cancelar cualquier automatización activa desde aquí.
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:none]">
        <div className="flex flex-col gap-3">
          {autos.map((a) => {
            const st = STATUS_STYLE[a.status]
            return (
              <div key={a.id} className="flex flex-col gap-3 rounded-[14px] border border-[#4c556e4d] bg-[#4c556e1a] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-1 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#0eb5991a] text-primary">
                      <AutoIcon iconKey={a.iconKey} />
                    </span>
                    <div className="flex flex-col gap-[3px]">
                      <p className="text-[13px] font-semibold leading-5 text-title">{a.title}</p>
                      <p className="text-[11px] leading-4 text-muted">{a.description}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-[2px] text-[10px] font-semibold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <svg viewBox="0 0 24 24" className="size-[13px] text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                    <p className="text-[11px] text-muted">{a.ts}</p>
                  </div>
                  {a.authorized && (
                    <div className="flex items-center gap-1">
                      <svg viewBox="0 0 24 24" className="size-[11px] text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <p className="text-[10px] text-primary">Autorizado por ti</p>
                    </div>
                  )}
                </div>

                {a.status === 'activa' && (
                  <button
                    type="button"
                    onClick={() => cancel(a.id)}
                    className="w-full rounded-[8px] border border-[#8d353533] py-[7px] text-[12px] font-medium text-[#ea8689] active:bg-[#8d353533]"
                  >
                    Cancelar automatización
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Sheet — nueva automatización */}
      {showSheet && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end" onClick={() => setShowSheet(false)}>
          <div className="absolute inset-0 bg-[#041225cc]" />
          <div
            className="relative flex flex-col rounded-t-[24px] bg-gradient-to-b from-bg-up to-bg-down px-4 pb-10 pt-5"
            style={{ animation: 'sheet-up 0.28s ease-out' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#4c556e66]" />
            <p className="mb-4 text-[16px] font-semibold text-title">Nueva automatización</p>
            <div className="flex flex-col gap-3">
              {AVAILABLE.map((a) => {
                const ya = autos.find((x) => x.id === a.id && x.status === 'activa')
                return (
                  <button
                    key={a.id}
                    type="button"
                    disabled={!!ya}
                    onClick={() => activateId(a.id)}
                    className="flex items-center gap-3 rounded-[14px] border border-[#4c556e4d] bg-[#4c556e1a] px-4 py-3 text-left disabled:opacity-40 active:bg-white/5"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#0eb5991a] text-primary">
                      <AutoIcon iconKey={a.iconKey} />
                    </span>
                    <div className="flex flex-1 flex-col gap-[2px]">
                      <p className="text-[13px] font-semibold text-title">{a.title}</p>
                      <p className="text-[11px] leading-4 text-muted">{a.description}</p>
                    </div>
                    {ya ? (
                      <span className="shrink-0 rounded-full bg-[#0eb5991a] px-2 py-[2px] text-[10px] font-semibold text-primary">Activa</span>
                    ) : (
                      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal autorización */}
      {pendingAvail && (
        <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-[#041225cc]" onClick={() => setPending(null)} />
          <div
            className="relative w-full rounded-[20px] border border-[#4c556e4d] bg-gradient-to-b from-bg-up to-bg-down p-5"
            style={{ animation: 'bounce-in 0.35s cubic-bezier(0.34,1.56,0.64,1) both' }}
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#0eb5991a] text-primary">
                <AutoIcon iconKey={pendingAvail.iconKey} />
              </span>
              <p className="text-[11px] font-bold uppercase tracking-[0.8px] text-primary">Solicitud de autorización</p>
            </div>
            <p className="text-[14px] font-semibold leading-5 text-title">{pendingAvail.title}</p>
            <p className="mt-1 text-[12px] leading-[1.5] text-muted">{pendingAvail.authDetail}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={confirmActivate}
                className="flex-1 rounded-[10px] bg-primary py-[9px] text-[13px] font-semibold text-[#09090c] active:brightness-110"
              >
                Autorizar
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="flex-1 rounded-[10px] border border-[#4c556e4d] py-[9px] text-[13px] font-semibold text-body active:bg-white/5"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
