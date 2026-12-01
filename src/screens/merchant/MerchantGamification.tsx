import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { TitleHeader } from '../../components/TitleHeader'
import { Tabs } from '../../components/Tabs'
import { Button } from '../../components/Button'
import { SubtleDivider } from '../../components/ActivityItem'
import { useStatusToast } from '../../components/Feedback'
import { BronzeBadge, TudupayFlame } from '../../components/MerchantHeader'
import { MaskIcon } from '../../components/MaskIcon'
import diamond from '../../assets/icons/diamond.svg'

// ─── Shared: level system ──────────────────────────────────────────────────

const LEVELS = [
  { name: 'Bronce',   min: 0,    max: 500,      commission: '0.30 %', bg: 'bg-[#cd7f3233]', fg: 'text-[#f4a86d]' },
  { name: 'Plata',    min: 500,  max: 1500,     commission: '0.25 %', bg: 'bg-[#c0c0c033]', fg: 'text-[#e0e0e0]' },
  { name: 'Oro',      min: 1500, max: 3000,     commission: '0.20 %', bg: 'bg-[#fec32033]', fg: 'text-[#fec320]' },
  { name: 'Diamante', min: 3000, max: Infinity, commission: '0.15 %', bg: 'bg-[#9e72cd33]', fg: 'text-[#c89ef0]' },
]

/** Cuenta animada de 0 → target en `duration` ms (ease-out cúbico). */
function useCountUp(target: number, duration = 1100) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1)
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [target, duration])
  return val
}

/** Devuelve `true` tras `delay` ms — para disparar animaciones de entrada. */
function useReady(delay = 300) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready
}

function getLevelForPoints(pts: number) {
  return LEVELS.find((l) => pts >= l.min && pts < l.max) ?? LEVELS[0]
}

function LevelBadge({ name, animate }: { name: string; animate?: boolean }) {
  const l = LEVELS.find((ll) => ll.name === name) ?? LEVELS[0]
  return (
    <span
      className={`rounded-[4px] ${l.bg} px-2 py-[1px] text-[10px] leading-3 font-semibold ${l.fg}`}
      style={animate ? { animation: 'bounce-in 0.45s ease-out both' } : undefined}
    >
      {name}
    </span>
  )
}

// ─── StreakCard ───────────────────────────────────────────────────────────────

const STREAK_DAYS = 4
const DAYS_LABEL = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const STREAK_MILESTONES = [
  { days: 7,  pts: '+50 pts',  special: false },
  { days: 14, pts: '+100 pts', special: false },
  { days: 30, pts: '+500 pts', special: false },
  { days: 60, pts: 'Especial', special: true  },
]

function StreakCard() {
  const nextMilestone = STREAK_MILESTONES.find((m) => STREAK_DAYS < m.days) ?? STREAK_MILESTONES[STREAK_MILESTONES.length - 1]
  return (
    <div className="mt-6 flex flex-col items-center gap-4 pt-5 pb-4 animate-[slide-up_0.5s_ease-out_0.05s_both]">
      {/* Llama + contador */}
      <div className="flex flex-col items-center gap-1">
        <TudupayFlame className="h-14 w-10" />
        <p className="text-[40px] leading-[48px] font-bold text-title tabular-nums">{STREAK_DAYS}</p>
        <p className="text-body2 font-medium text-primary">días de racha</p>
        <p className="text-[12px] leading-4 text-muted">Sigue operando cada día para mantenerla</p>
      </div>

      {/* Calendario semanal */}
      <div className="flex w-full items-end justify-between">
        {DAYS_LABEL.map((d, i) => {
          const done = i < STREAK_DAYS
          const today = i === STREAK_DAYS - 1
          return (
            <div key={d} className="flex flex-col items-center gap-[6px]">
              <span className={`text-[10px] leading-3 font-medium ${today ? 'text-primary' : 'text-muted'}`}>{d}</span>
              <div
                className={`flex size-9 items-center justify-center rounded-full border ${
                  today
                    ? 'border-primary bg-[#0eb5991a]'
                    : done
                    ? 'border-[#0eb59966] bg-[#0eb59933]'
                    : 'border-[#4c556e33] bg-transparent'
                }`}
                style={{ animation: done ? `bounce-in 0.4s ease-out ${i * 0.07}s both` : undefined }}
              >
                {done ? (
                  <svg viewBox="0 0 16 16" className="size-4" fill="none">
                    <path d="M3.5 8l3 3 5.5-5.5" stroke={today ? '#0eb599' : '#0eb59980'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span className="text-[11px] leading-3 text-muted">{i + 1}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Hito siguiente */}
      <div className="w-full py-2">
        <p className="text-[10px] leading-3 text-muted uppercase tracking-wide">Próxima recompensa · {nextMilestone.days} días</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          {STREAK_MILESTONES.map((m) => {
            const reached = STREAK_DAYS >= m.days
            const isNext = m === nextMilestone
            return (
              <div
                key={m.days}
                className={`flex flex-1 flex-col items-center rounded-[8px] py-3 border ${
                  isNext
                    ? 'border-primary bg-[#0eb5991a]'
                    : reached
                    ? 'border-[#0eb59933] bg-[#0eb59914]'
                    : 'border-[#4c556e33] bg-transparent'
                }`}
              >
                <p className={`text-[10px] leading-3 ${reached || isNext ? 'text-primary' : 'text-muted'}`}>{m.days}d</p>
                <p className={`text-[11px] leading-4 font-semibold ${m.special ? 'text-[#c89ef0]' : isNext ? 'text-[#b5f9e9]' : reached ? 'text-primary' : 'text-soft'}`}>
                  {m.pts}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── MerchantPoints ─────────────────────────────────────────────────────────

// Datos puntos personales (modo personal)
const USER_REDEEMS_DATA = [
  { title: '$1 USDT a tu wallet',      sub: 'Se acredita al instante',                      cost: 1000 },
  { title: '$5 USDT a tu wallet',      sub: 'Ahorras 500 pts',                              cost: 4500 },
  { title: 'Recarga sin comisión',     sub: 'Un uso en recargas o cobros',                  cost: 2000 },
  { title: 'Apuesta gratis de $10',    sub: 'Patrocinado por GolMax',                       cost: 3000 },
  { title: '$10 USDT a tu wallet',     sub: 'Ahorras 500 pts',                              cost: 8500 },
]
const USER_HOW_EARN = [
  { title: 'Orden P2P o de casa completada', rate: '0.5 pts por $1' },
  { title: 'Compras con tarjeta',            rate: '1 pt por $1'    },
  { title: 'Tus propias recargas a casas',   rate: '1–2 pts por $1' },
  { title: 'Invita a un comerciante',        rate: '1,000 pts'      },
]
const USER_HISTORY_DATA = [
  { title: 'Recarga Mas1×2',       date: 'Hoy 11:24', pts: '+24'  },
  { title: 'Envío a Daniela R.',   date: 'Hoy 10:12', pts: '+16'  },
  { title: 'Invitaste a un amigo', date: 'Ayer',       pts: '+50'  },
  { title: 'Canje: $1 USDT',       date: '10 sep',     pts: '-100' },
]

const INITIAL_PTS = 240

const PTS_HISTORY = [
  { title: 'Orden completada #42715', date: 'Hoy 11:24',  pts: '+10'  },
  { title: 'Orden completada #42714', date: 'Hoy 10:12',  pts: '+10'  },
  { title: 'Reto: 10 órdenes',        date: 'Ayer',        pts: '+500' },
  { title: 'Respuesta rápida (×2)',    date: '16 sep',      pts: '+20'  },
  { title: 'Orden completada #42710', date: '16 sep',      pts: '+10'  },
  { title: 'Canje: comisión −0.05 %', date: '14 sep',      pts: '−200' },
]

const REDEEMS = [
  { label: 'Reducción comisión 0.05 %', cost: 200, desc: 'Aplica durante 7 días en todas tus órdenes' },
  { label: 'Prioridad en disponibles',  cost: 300, desc: 'Apareces primero en la lista 1 semana' },
  { label: 'Límite de orden +20 %',     cost: 150, desc: 'Se activa de inmediato' },
  { label: 'Badge "Verificado"',        cost: 500, desc: 'Genera más confianza con los apostadores' },
]

/** Partículas flotantes que aparecen al canjear puntos. */
function FloatingPts({ label }: { label: string }) {
  return (
    <span
      className="pointer-events-none absolute right-0 -top-2 text-[13px] font-semibold text-primary"
      style={{ animation: 'float-up 0.9s ease-out forwards' }}
    >
      {label}
    </span>
  )
}

export function MerchantPoints() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'comerciante' | 'personal'>('comerciante')
  const [tab, setTab] = useState<'canjear' | 'ganar' | 'historial'>('canjear')
  const toast = useStatusToast()

  // ── Comerciante ──
  const [points, setPoints] = useState(INITIAL_PTS)
  const displayPts = useCountUp(points)
  const ready = useReady(400)
  const [floats, setFloats] = useState<{ id: number; label: string; idx: number }[]>([])
  const level = getLevelForPoints(points)
  const nextLevel = LEVELS[LEVELS.indexOf(level) + 1]
  const progress = nextLevel
    ? Math.min(100, ((points - level.min) / (nextLevel.min - level.min)) * 100)
    : 100

  // ── Personal ──
  const [userPts, setUserPts] = useState(2500)
  const [userFloats, setUserFloats] = useState<{ id: number; idx: number }[]>([])

  function switchMode(m: 'comerciante' | 'personal') {
    setMode(m)
    setTab('canjear')
  }

  function redeem(r: (typeof REDEEMS)[0], idx: number) {
    if (points < r.cost) return
    const id = Date.now()
    setPoints((p) => p - r.cost)
    setFloats((f) => [...f, { id, label: `−${r.cost} pts`, idx }])
    toast.show(`Canjeaste ${r.cost} pts — ${r.label}`)
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 950)
  }

  function redeemUser(cost: number, idx: number) {
    if (userPts < cost) return
    const id = Date.now()
    setUserPts((p) => p - cost)
    setUserFloats((f) => [...f, { id, idx }])
    toast.show(`Canjeaste ${cost.toLocaleString('es-CO')} pts`)
    setTimeout(() => setUserFloats((f) => f.filter((x) => x.id !== id)), 950)
  }

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">

        {/* ── Header + selector de modo ── */}
        <div className="shrink-0 px-6 pt-8 pb-4">
          <ScreenHeader title="Mis puntos" onBack={() => navigate(-1)} />
          <div className="mt-4">
            <Tabs
              value={mode}
              onChange={switchMode}
              options={[
                { value: 'comerciante', label: 'Comerciante' },
                { value: 'personal',    label: 'Personal'    },
              ]}
            />
          </div>
        </div>

        {/* ── Contenido scrolleable ── */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">

          {mode === 'comerciante' ? (
            <>
              {/* Racha */}
              <div className="px-6">
                <StreakCard />
              </div>

              {/* Tarjeta de nivel — glassmorphism */}
              <div className="relative mx-6 overflow-clip rounded-[16px] border border-[rgba(14,181,153,0.22)] bg-[rgba(14,181,153,0.07)] p-4 backdrop-blur-sm animate-[slide-up_0.5s_ease-out_both]">
                {/* Diamante decorativo — desborda por la derecha */}
                <span className="pointer-events-none absolute -right-5 top-1/2 -translate-y-1/2 select-none" style={{ opacity: 0.15 }}>
                  <MaskIcon src={diamond} className="h-28 w-28" color="#0eb599" />
                </span>
                <div className="pointer-events-none absolute -top-6 -right-4 size-28 rounded-full bg-[#0eb599] opacity-[0.35] blur-[32px]"
                  style={{ animation: 'orb-drift 7s ease-in-out infinite' }} />
                <div className="pointer-events-none absolute -bottom-4 left-8 size-24 rounded-full bg-[#2eefcf] opacity-[0.28] blur-[24px]"
                  style={{ animation: 'orb-drift 5s ease-in-out 1s infinite reverse' }} />
                <div className="pointer-events-none absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0eb599] opacity-[0.14] blur-[20px]"
                  style={{ animation: 'orb-drift 9s ease-in-out 2.5s infinite' }} />
                <div className="relative z-10 flex items-center gap-4">
                  <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[rgba(14,181,153,0.18)]"
                    style={{ boxShadow: '0 0 24px rgba(14,181,153,0.4)' }}>
                    <MaskIcon src={diamond} className="size-7" color="#d4fdfc" />
                  </span>
                  <div className="flex min-w-px flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.9px] text-primary">Comerciante</p>
                      <span className="flex items-center gap-[6px]">
                        <BronzeBadge />
                        {nextLevel && <span className="text-[10px] leading-3 text-muted">→ {nextLevel.name}</span>}
                      </span>
                    </div>
                    <div className="flex items-end gap-1">
                      <p key={points} className="text-[33px] leading-[40px] font-bold tracking-tight text-title tabular-nums animate-[count-enter_0.3s_ease-out_both]">
                        {displayPts.toLocaleString('es-CO')}
                      </p>
                      <p className="mb-[4px] text-[16px] font-semibold text-primary">pts</p>
                    </div>
                    {nextLevel && (
                      <div className="flex flex-col gap-[4px]">
                        <div className="h-[3px] w-full overflow-clip rounded-full bg-[rgba(14,181,153,0.15)]">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#0eb599] to-[#2eefcf]"
                            style={{ width: ready ? `${progress}%` : '0%', transition: 'width 1.3s cubic-bezier(0.4,0,0.2,1)' }} />
                        </div>
                        <p className="text-[10px] leading-3 text-muted">
                          Te faltan {nextLevel.min - points} pts para {nextLevel.name} · comisión baja a {nextLevel.commission}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* ── Tarjeta personal — glassmorphism ── */
            <div className="relative mx-6 mt-2 overflow-clip rounded-[16px] border border-[rgba(14,181,153,0.22)] bg-[rgba(14,181,153,0.07)] p-4 backdrop-blur-sm animate-[slide-up_0.4s_ease-out_both]">
              {/* Diamante decorativo — desborda por la derecha */}
              <span className="pointer-events-none absolute -right-5 top-1/2 -translate-y-1/2 select-none" style={{ opacity: 0.15 }}>
                <MaskIcon src={diamond} className="h-28 w-28" color="#0eb599" />
              </span>
              <div className="pointer-events-none absolute -top-6 -right-4 size-28 rounded-full bg-[#0eb599] opacity-[0.35] blur-[32px]"
                style={{ animation: 'orb-drift 7s ease-in-out infinite' }} />
              <div className="pointer-events-none absolute -bottom-4 left-8 size-24 rounded-full bg-[#2eefcf] opacity-[0.28] blur-[24px]"
                style={{ animation: 'orb-drift 5s ease-in-out 1s infinite reverse' }} />
              <div className="pointer-events-none absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0eb599] opacity-[0.14] blur-[20px]"
                style={{ animation: 'orb-drift 9s ease-in-out 2.5s infinite' }} />
              <div className="relative flex items-center gap-4">
                <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[rgba(14,181,153,0.18)]"
                  style={{ boxShadow: '0 0 24px rgba(14,181,153,0.4)' }}>
                  <MaskIcon src={diamond} className="size-7" color="#d4fdfc" />
                </span>
                <div className="flex min-w-px flex-1 flex-col gap-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.9px] text-primary">Personal</p>
                  <div className="flex items-end gap-1">
                    <p key={userPts} className="text-[33px] leading-[40px] font-bold tracking-tight text-title tabular-nums animate-[count-enter_0.3s_ease-out_both]">
                      {userPts.toLocaleString('es-CO')}
                    </p>
                    <p className="mb-[4px] text-[16px] font-semibold text-primary">pts</p>
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    <div className="h-[3px] w-full overflow-clip rounded-full bg-[rgba(14,181,153,0.15)]">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#0eb599] to-[#2eefcf]"
                        style={{ width: `${Math.min((userPts / 2760) * 100, 100)}%` }} />
                    </div>
                    <p className="text-[10px] leading-3 text-muted">
                      ≈ ${((userPts / 1000) * 1.37).toFixed(2)} en saldo · +293 pts este mes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Sub-tabs (sticky) ── */}
          <div className="sticky top-0 z-10 px-6 py-4">
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { value: 'canjear',   label: 'Canjear'    },
                { value: 'ganar',     label: 'Cómo ganar' },
                { value: 'historial', label: 'Historial'  },
              ]}
            />
          </div>

          {/* ── Contenido del sub-tab ── */}
          <div className="px-6 pb-8">

            {/* COMERCIANTE */}
            {mode === 'comerciante' && tab === 'canjear' && (
              <div className="mt-4 flex flex-col gap-3">
                {REDEEMS.map((r, i) => {
                  const canAfford = points >= r.cost
                  const missing = r.cost - points
                  return (
                    <div key={i} className="flex flex-col gap-3" style={{ animation: `slide-up 0.4s ease-out ${i * 0.09}s both` }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-[2px]">
                          <p className="text-body2 font-medium text-strong">{r.label}</p>
                          <p className="text-[12px] leading-4 text-soft">{r.desc}</p>
                          <p className="text-[12px] leading-4 text-logo">{r.cost.toLocaleString('es-CO')} pts</p>
                        </div>
                        <div className="relative shrink-0">
                          {floats.filter((f) => f.idx === i).map((f) => (
                            <FloatingPts key={f.id} label={f.label} />
                          ))}
                          {canAfford ? (
                            <button type="button" onClick={() => redeem(r, i)}
                              className="flex min-h-12 items-center justify-center px-4 py-2 text-body2 font-medium text-primary active:opacity-70">
                              Canjear
                            </button>
                          ) : (
                            <button type="button" disabled
                              className="flex min-h-12 items-center justify-center rounded-[8px] border-[1.5px] border-[#8891a7] bg-white/5 px-4 py-2 text-body2 font-medium text-muted">
                              Faltan {missing.toLocaleString('es-CO')}
                            </button>
                          )}
                        </div>
                      </div>
                      {i < REDEEMS.length - 1 && <SubtleDivider />}
                    </div>
                  )
                })}
              </div>
            )}

            {mode === 'comerciante' && tab === 'ganar' && (
              <div className="mt-4 flex flex-col gap-3">
                <div className="overflow-clip rounded-[8px]">
                  {LEVELS.map((l, i) => (
                    <div key={l.name}
                      className={`flex items-center justify-between px-4 py-3 ${l.name === level.name ? 'bg-[#0eb5991a]' : 'bg-[#4c556e1a]'} ${i > 0 ? 'border-t border-[#4c556e33]' : ''}`}
                      style={{ animation: `slide-up 0.4s ease-out ${i * 0.08}s both` }}>
                      <div className="flex items-center gap-2">
                        <LevelBadge name={l.name} animate={l.name === level.name} />
                        <span className="text-[12px] leading-4 text-soft">
                          {l.min === 0 ? 'Inicio' : `${l.min.toLocaleString()} pts`}
                        </span>
                      </div>
                      <span className="text-[12px] leading-4 font-medium text-body">Comisión {l.commission}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-[8px] bg-[#0eb5991a] px-4 py-3 text-[12px] leading-4 text-body animate-[fade-in_0.4s_ease-out_0.4s_both]">
                  Gana <span className="font-semibold text-primary">10 pts</span> por orden completada,{' '}
                  <span className="font-semibold text-primary">20 pts</span> por respuesta rápida (&lt; 2 min) y{' '}
                  <span className="font-semibold text-primary">50 pts</span> por cada amigo que se una como comerciante.
                </div>
              </div>
            )}

            {mode === 'comerciante' && tab === 'historial' && (
              <div className="mt-4 flex flex-col gap-4 animate-[fade-in_0.3s_ease-out_both]">
                {PTS_HISTORY.map((h, i) => (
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
                    {i < PTS_HISTORY.length - 1 && <SubtleDivider />}
                  </div>
                ))}
              </div>
            )}

            {/* PERSONAL */}
            {mode === 'personal' && tab === 'canjear' && (
              <div className="mt-4 flex flex-col gap-3">
                {USER_REDEEMS_DATA.map((r, i) => {
                  const canAfford = userPts >= r.cost
                  const missing = r.cost - userPts
                  return (
                    <div key={i} className="flex flex-col gap-3" style={{ animation: `slide-up 0.4s ease-out ${i * 0.07}s both` }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-[2px]">
                          <p className="text-body2 font-medium text-strong">{r.title}</p>
                          <p className="text-[12px] leading-4 text-muted">{r.sub}</p>
                          <p className="text-[12px] leading-4 text-logo">{r.cost.toLocaleString('es-CO')} pts</p>
                        </div>
                        <div className="relative shrink-0">
                          {userFloats.filter((f) => f.idx === i).map((f) => (
                            <span key={f.id} className="pointer-events-none absolute right-0 -top-2 text-[13px] font-semibold text-primary"
                              style={{ animation: 'float-up 0.9s ease-out forwards' }}>
                              −{r.cost.toLocaleString('es-CO')}
                            </span>
                          ))}
                          {canAfford ? (
                            <button type="button" onClick={() => redeemUser(r.cost, i)}
                              className="flex min-h-12 items-center justify-center px-4 py-2 text-body2 font-medium text-primary active:opacity-70">
                              Canjear
                            </button>
                          ) : (
                            <button type="button" disabled
                              className="flex min-h-12 items-center justify-center rounded-[8px] border-[1.5px] border-[#8891a7] bg-white/5 px-4 py-2 text-body2 font-medium text-muted">
                              Faltan {missing.toLocaleString('es-CO')}
                            </button>
                          )}
                        </div>
                      </div>
                      {i < USER_REDEEMS_DATA.length - 1 && <SubtleDivider />}
                    </div>
                  )
                })}
              </div>
            )}

            {mode === 'personal' && tab === 'ganar' && (
              <div className="mt-4 flex flex-col gap-2">
                {USER_HOW_EARN.map((item, i) => (
                  <div key={i}
                    className="flex items-center justify-between rounded-[8px] border border-[#11479266] bg-[#11479226] px-3 py-4"
                    style={{ animation: `slide-up 0.4s ease-out ${i * 0.08}s both` }}>
                    <p className="text-body2 font-medium text-title">{item.title}</p>
                    <p className="shrink-0 text-body2 font-medium text-logo">{item.rate}</p>
                  </div>
                ))}
              </div>
            )}

            {mode === 'personal' && tab === 'historial' && (
              <div className="mt-4 flex flex-col gap-4 animate-[fade-in_0.3s_ease-out_both]">
                {USER_HISTORY_DATA.map((h, i) => (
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
                    {i < USER_HISTORY_DATA.length - 1 && <SubtleDivider />}
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Ver ranking — solo en modo comerciante */}
        {mode === 'comerciante' && (
          <div className="shrink-0 border-t border-[#4c556e33] px-6 pt-4 pb-8">
            <Button level="secondary" className="w-full" onClick={() => navigate('/comercio/ranking')}>
              Ver ranking de comerciantes
            </Button>
          </div>
        )}

      </div>
      {toast.node}
    </Screen>
  )
}

// ─── MerchantRetos ───────────────────────────────────────────────────────────

type Reto = { title: string; desc: string; reward: number; progress: number; goal: number; done: boolean }

const RETOS_WEEKLY: Reto[] = [
  { title: 'Tomar 10 órdenes',   desc: 'Acepta 10 órdenes esta semana',                            reward: 500,  progress: 3, goal: 10, done: false },
  { title: 'Respuesta rápida',   desc: 'Responde en menos de 2 minutos (5 veces)',                  reward: 300,  progress: 5, goal: 5,  done: true  },
  { title: 'Sin cancelaciones',  desc: 'No canceles ninguna orden esta semana',                     reward: 200,  progress: 1, goal: 1,  done: true  },
  { title: 'Los 3 tipos',        desc: 'Atender recarga, retiro y venta en la misma semana',        reward: 400,  progress: 1, goal: 3,  done: false },
  { title: 'Racha de 7 días',    desc: 'Toma al menos 1 orden por día durante 7 días consecutivos', reward: 1000, progress: 4, goal: 7,  done: false },
]

const RETO_MONTHLY = {
  title: 'Reto mensual: 100 órdenes',
  desc: 'Completa 100 órdenes este mes para garantizar tu ascenso a nivel Plata.',
  progress: 34,
  goal: 100,
}

export function MerchantRetos() {
  const navigate = useNavigate()
  const ready = useReady(350)
  const doneCt = RETOS_WEEKLY.filter((r) => r.done).length
  const pendingPts = RETOS_WEEKLY.filter((r) => !r.done).reduce((acc, r) => acc + r.reward, 0)

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6 pt-8 pb-4">
        <ScreenHeader title="Retos" onBack={() => navigate(-1)} />

        {/* Resumen — card morada con trofeo */}
        <div className="relative mt-6 overflow-hidden rounded-[14px] border border-[#fec32040] bg-[#fec32010] px-4 py-4 animate-[slide-up_0.4s_ease-out_both]">
          {/* Trofeo decorativo — desborda por la derecha */}
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute -right-4 top-1/2 h-24 w-24 -translate-y-1/2 select-none"
            fill="none"
            stroke="#fec320"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0.22 }}
          >
            <path d="M6 2h12v9a6 6 0 01-12 0V2z" />
            <path d="M6 4H4a2 2 0 000 4h2" />
            <path d="M18 4h2a2 2 0 010 4h-2" />
            <path d="M12 17v2" />
            <rect x="9" y="19" width="6" height="1.5" rx="0.75" />
            <rect x="7" y="20.5" width="10" height="2" rx="1" />
          </svg>
          <div className="flex flex-col gap-[6px] pr-16">
            <div className="flex items-end gap-[6px]">
              <p className="text-[32px] font-bold leading-none text-title tabular-nums">{doneCt}<span className="text-[18px] text-muted">/{RETOS_WEEKLY.length}</span></p>
              <p className="mb-[3px] text-[12px] font-medium leading-4 text-[#fec320]">completados</p>
            </div>
            <p className="text-[11px] leading-3 text-muted">+{pendingPts.toLocaleString()} pts aún disponibles</p>
            <div className="mt-1 flex gap-[4px]">
              {RETOS_WEEKLY.map((r, i) => (
                <span
                  key={i}
                  className={`h-[3px] w-6 rounded-full ${r.done ? 'bg-[#fec320]' : 'bg-[#fec32033]'}`}
                  style={{ animation: `bounce-in 0.4s ease-out ${i * 0.08}s both` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Retos semanales */}
        <p className="mt-6 text-body1 font-medium text-white animate-[fade-in_0.3s_ease-out_0.2s_both]">Esta semana</p>
        <div className="mt-4 flex flex-col gap-3">
          {RETOS_WEEKLY.map((r, i) => (
            <div
              key={i}
              className={`flex flex-col gap-3 rounded-[8px] p-4 ${r.done ? 'bg-[#0eb5991a]' : 'bg-[#4c556e33]'}`}
              style={{ animation: `slide-up 0.4s ease-out ${i * 0.09}s both` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-[2px]">
                  <div className="flex items-center gap-2">
                    {r.done && (
                      <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" style={{ animation: 'bounce-in 0.4s ease-out both' }}>
                        <circle cx="8" cy="8" r="7" fill="#0eb59933" />
                        <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#0eb599" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    <p className={`text-body2 font-medium ${r.done ? 'text-primary' : 'text-title'}`}>{r.title}</p>
                  </div>
                  <p className="text-[12px] leading-4 text-soft">{r.desc}</p>
                </div>
                <span className="shrink-0 rounded-[4px] bg-[#0eb5994d] px-2 py-[2px] text-[12px] leading-4 font-medium text-[#b5f9e9]">
                  +{r.reward} pts
                </span>
              </div>
              {!r.done && (
                <div className="flex flex-col gap-1">
                  <div className="h-[5px] w-full overflow-clip rounded-[16px] bg-[#4c556e80]">
                    <div
                      className="h-[5px] rounded-[16px] bg-logo"
                      style={{
                        width: ready ? `${(r.progress / r.goal) * 100}%` : '0%',
                        transition: `width 1s cubic-bezier(0.4,0,0.2,1) ${i * 0.1}s`,
                      }}
                    />
                  </div>
                  <p className="text-[10px] leading-3 text-muted">{r.progress} / {r.goal}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Reto mensual */}
        <p className="mt-6 text-body1 font-medium text-white animate-[fade-in_0.4s_ease-out_0.5s_both]">Reto del mes</p>
        <div className="mt-4 flex flex-col gap-3 rounded-[8px] border border-[#9e72cd33] bg-[#9e72cd1a] p-4 animate-[slide-up_0.4s_ease-out_0.55s_both]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-[2px]">
              <p className="text-body2 font-medium text-title">{RETO_MONTHLY.title}</p>
              <p className="text-[12px] leading-4 text-soft">{RETO_MONTHLY.desc}</p>
            </div>
            <span className="shrink-0 rounded-[4px] bg-[#9e72cd59] px-2 py-[2px] text-[10px] leading-3 font-semibold text-[#c89ef0]">
              Plata
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="h-[5px] w-full overflow-clip rounded-[16px] bg-[#4c556e80]">
              <div
                className="h-[5px] rounded-[16px] bg-[#c89ef0]"
                style={{
                  width: ready ? `${(RETO_MONTHLY.progress / RETO_MONTHLY.goal) * 100}%` : '0%',
                  transition: 'width 1.3s cubic-bezier(0.4,0,0.2,1) 0.6s',
                }}
              />
            </div>
            <p className="text-[10px] leading-3 text-muted">
              {RETO_MONTHLY.progress} / {RETO_MONTHLY.goal} órdenes · te faltan {RETO_MONTHLY.goal - RETO_MONTHLY.progress}
            </p>
          </div>
        </div>

        </div>
        <div className="shrink-0 border-t border-[#4c556e33] px-6 pt-4 pb-8">
          <Button level="secondary" className="w-full" onClick={() => navigate('/comercio/ordenes?tab=disponibles')}>
            Ver órdenes disponibles
          </Button>
        </div>
      </div>
    </Screen>
  )
}

// ─── MerchantLeaderboard ─────────────────────────────────────────────────────

type Merchant = { rank: number; name: string; orders: number; pts: number; level: string; rating: number; isMe?: boolean }

const WEEKLY_LIST: Merchant[] = [
  { rank: 1,  name: 'Carlos M.',  orders: 72, pts: 720,  level: 'Diamante', rating: 4.9 },
  { rank: 2,  name: 'Daniela R.', orders: 65, pts: 650,  level: 'Oro',      rating: 4.8 },
  { rank: 3,  name: 'María F.',   orders: 58, pts: 580,  level: 'Oro',      rating: 4.7 },
  { rank: 4,  name: 'Pedro G.',   orders: 47, pts: 470,  level: 'Plata',    rating: 4.6 },
  { rank: 5,  name: 'Sandra L.',  orders: 41, pts: 410,  level: 'Plata',    rating: 4.5 },
  { rank: 6,  name: 'Luis A.',    orders: 38, pts: 380,  level: 'Plata',    rating: 4.4 },
  { rank: 7,  name: 'Rosa P.',    orders: 32, pts: 320,  level: 'Bronce',   rating: 4.3 },
  { rank: 8,  name: 'Mario O.',   orders: 34, pts: 240,  level: 'Bronce',   rating: 4.9, isMe: true },
  { rank: 9,  name: 'Luis P.',    orders: 28, pts: 280,  level: 'Bronce',   rating: 4.3 },
  { rank: 10, name: 'Ana C.',     orders: 22, pts: 220,  level: 'Bronce',   rating: 4.1 },
]

const MONTHLY_LIST: Merchant[] = [
  { rank: 1,  name: 'Carlos M.',  orders: 312, pts: 3120, level: 'Diamante', rating: 4.9 },
  { rank: 2,  name: 'Daniela R.', orders: 287, pts: 2870, level: 'Diamante', rating: 4.8 },
  { rank: 3,  name: 'María F.',   orders: 241, pts: 2410, level: 'Oro',      rating: 4.7 },
  { rank: 4,  name: 'Pedro G.',   orders: 198, pts: 1980, level: 'Oro',      rating: 4.6 },
  { rank: 5,  name: 'Sandra L.',  orders: 176, pts: 1760, level: 'Plata',    rating: 4.5 },
  { rank: 6,  name: 'Luis A.',    orders: 154, pts: 1540, level: 'Plata',    rating: 4.4 },
  { rank: 7,  name: 'Rosa P.',    orders: 128, pts: 1280, level: 'Plata',    rating: 4.3 },
  { rank: 8,  name: 'Mario O.',   orders:  34, pts:  240, level: 'Bronce',   rating: 4.9, isMe: true },
  { rank: 9,  name: 'Luis P.',    orders:  28, pts:  280, level: 'Bronce',   rating: 4.3 },
  { rank: 10, name: 'Ana C.',     orders:  22, pts:  220, level: 'Bronce',   rating: 4.1 },
]

const RANK_COLORS = ['text-[#fec320]', 'text-[#c0c0c0]', 'text-[#f4a86d]']

function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('')
}

export function MerchantLeaderboard() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<'semanal' | 'mensual'>('semanal')
  const list = period === 'semanal' ? WEEKLY_LIST : MONTHLY_LIST
  const me = list.find((m) => m.isMe)
  // Visual order: plata(2nd) · oro(1st) · bronce(3rd)
  const top3 = [list[1], list[0], list[2]]

  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col px-6 pt-8 pb-8">
        <TitleHeader title="Ranking" subtitle="Comerciantes más activos" onBack={() => navigate(-1)} />

        <div className="mt-6 animate-[slide-up_0.4s_ease-out_both]">
          <Tabs
            value={period}
            onChange={(v) => setPeriod(v as 'semanal' | 'mensual')}
            options={[
              { value: 'semanal', label: 'Esta semana' },
              { value: 'mensual', label: 'Este mes' },
            ]}
          />
        </div>

        {/* Mi posición */}
        {me && (
          <div className="mt-4 flex items-center justify-between rounded-[8px] border border-[#0eb59933] bg-[#0eb5991a] px-4 py-3 animate-[slide-up_0.4s_ease-out_0.1s_both]">
            <div className="flex items-center gap-3">
              <span className="text-body1 font-bold text-muted">#{me.rank}</span>
              <div className="flex flex-col gap-[2px]">
                <p className="text-body2 font-semibold text-primary">Tu posición</p>
                <p className="text-[12px] leading-4 text-soft">{me.orders} órdenes · {me.pts} pts · ★{me.rating}</p>
              </div>
            </div>
            <LevelBadge name={me.level} />
          </div>
        )}

        {/* Podio top 3 */}
        <div key={period} className="mt-6 flex items-end justify-center gap-3">
          {top3.map((m, pos) => {
            const heights  = ['h-16', 'h-24', 'h-10']
            const sizes    = ['size-10', 'size-12', 'size-10']
            const textSizes = ['text-[20px]', 'text-[28px]', 'text-[18px]']
            const bgColors = ['bg-[#c0c0c033]', 'bg-[#fec32033]', 'bg-[#cd7f3233]']
            const fgColors = ['text-[#c0c0c0]', 'text-[#fec320]', 'text-[#f4a86d]']
            const rankNums = ['2', '1', '3']
            return (
              <div
                key={m.rank}
                className="flex flex-col items-center gap-2"
                style={{ animation: `bounce-in 0.55s ease-out ${0.15 + pos * 0.1}s both` }}
              >
                {pos === 1 && (
                  <svg viewBox="0 0 24 24" className="size-5" fill="#fec320">
                    <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 3h14v2H5z" />
                  </svg>
                )}
                <span className={`flex ${sizes[pos]} items-center justify-center rounded-full ${bgColors[pos]} text-body2 font-semibold ${fgColors[pos]}`}>
                  {initials(m.name)}
                </span>
                <p className="max-w-[64px] truncate text-center text-[10px] leading-3 text-soft">{m.name}</p>
                <div className={`flex w-20 ${heights[pos]} flex-col items-center justify-center rounded-t-[4px] bg-[#4c556e33]`}>
                  <p className={`${textSizes[pos]} font-bold ${fgColors[pos]}`}>{rankNums[pos]}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Lista completa */}
        <div key={period + 'list'} className="mt-4 flex flex-col gap-2">
          {list.map((m, i) => (
            <div
              key={m.rank}
              className={`flex items-center gap-3 rounded-[8px] px-4 py-3 ${m.isMe ? 'bg-[#0eb5991a]' : 'bg-[#4c556e1a]'}`}
              style={{ animation: `slide-up 0.35s ease-out ${i * 0.05}s both` }}
            >
              <span className={`w-6 shrink-0 text-center text-body2 font-bold ${i < 3 ? RANK_COLORS[i] : 'text-muted'}`}>
                {m.rank}
              </span>
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold leading-4 ${m.isMe ? 'bg-[#0eb5994d] text-primary' : 'bg-[#4c556e66] text-body'}`}>
                {initials(m.name)}
              </span>
              <div className="flex min-w-px flex-1 flex-col gap-[2px]">
                <p className={`text-body2 font-medium ${m.isMe ? 'text-primary' : 'text-strong'}`}>
                  {m.isMe ? `${m.name} (Tú)` : m.name}
                </p>
                <p className="text-[10px] leading-3 text-soft">
                  {m.orders} órdenes · ★{m.rating.toFixed(1)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-[2px]">
                <LevelBadge name={m.level} />
                <span className="text-[10px] leading-3 text-muted">{m.pts} pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  )
}
