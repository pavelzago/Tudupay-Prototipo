import { useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { MenuMobile } from '../../components/MenuMobile'
import { MaskIcon } from '../../components/MaskIcon'
import { Button } from '../../components/Button'
import { Badge } from '../../components/Badge'
import diamond from '../../assets/icons/diamond.svg'
import arrowRight from '../../assets/icons/arrow-right.svg'
import check24 from '../../assets/icons/check-24.svg'

// ─── Colors & constants ───────────────────────────────────────────────────────

const CAT_COLORS: Record<string, string> = {
  cripto:    '#f59e0b',
  trading:   '#0eb599',
  inversion: '#6366f1',
  p2p:       '#ec4899',
}
const CAT_LABELS: Record<string, string> = {
  cripto:    'Cripto',
  trading:   'Trading',
  inversion: 'Inversión',
  p2p:       'P2P',
}
const FILTERS = ['todos', 'cripto', 'trading', 'inversion', 'p2p'] as const
type Filter = (typeof FILTERS)[number]
const LEVEL_COLOR: Record<string, string> = {
  'Básico':     '#0eb599',
  'Intermedio': '#f59e0b',
  'Avanzado':   '#ea8689',
}
// Color exclusivo del bloque educativo (distinto al verde de puntos)
const LEARN_COLOR = '#818cf8'

// ─── Book icon (inline) ───────────────────────────────────────────────────────

function BookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? 'size-5'} fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21V7" />
      <path d="M12 7C10 4 6 3 3 5v14c3-2 7-1 9 2z" />
      <path d="M12 7c2-3 6-4 9-2v14c-3-2-7-1-9 2z" />
    </svg>
  )
}

// ─── Lessons data ─────────────────────────────────────────────────────────────

type Block =
  | { type: 'p';        text: string }
  | { type: 'h';        text: string }
  | { type: 'highlight';text: string }
  | { type: 'bullets';  items: string[] }

type Lesson = {
  id: string; category: string; title: string; desc: string
  level: 'Básico' | 'Intermedio' | 'Avanzado'
  mins: number; pts: number; done: boolean; content: Block[]
}

const LESSONS_DATA: Lesson[] = [
  {
    id: '1', category: 'cripto', done: true,
    title: '¿Qué es Bitcoin?', desc: 'Los fundamentos de la primera criptomoneda del mundo.',
    level: 'Básico', mins: 5, pts: 10,
    content: [
      { type: 'p', text: 'Bitcoin (BTC) es una moneda digital descentralizada creada en 2009 bajo el seudónimo Satoshi Nakamoto. Es la primera criptomoneda y sigue siendo la de mayor capitalización de mercado.' },
      { type: 'h', text: '¿Cómo funciona?' },
      { type: 'p', text: 'Bitcoin utiliza una tecnología llamada blockchain: un registro público y distribuido donde se anotan todas las transacciones. Ningún banco ni gobierno lo controla.' },
      { type: 'highlight', text: 'Solo existirán 21 millones de bitcoins. Esta escasez programada es uno de los motivos por los que muchos lo comparan con el oro digital.' },
      { type: 'h', text: 'Minería' },
      { type: 'p', text: 'Las transacciones son validadas por "mineros": computadoras que resuelven problemas matemáticos complejos y reciben BTC como recompensa.' },
      { type: 'bullets', items: ['Descentralizado: sin banco central', 'Transparente: todas las transacciones son públicas', 'Seguro: protegido por criptografía avanzada', 'Escaso: máximo 21 millones de BTC'] },
    ],
  },
  {
    id: '2', category: 'cripto', done: true,
    title: 'USDT: La moneda estable', desc: 'Qué es una stablecoin y por qué es clave en crypto.',
    level: 'Básico', mins: 4, pts: 10,
    content: [
      { type: 'p', text: 'USDT (Tether) es una stablecoin: una criptomoneda diseñada para mantener un valor estable, en este caso 1 USDT ≈ 1 dólar estadounidense.' },
      { type: 'h', text: '¿Por qué existe?' },
      { type: 'p', text: 'El mercado crypto es muy volátil. Las stablecoins permiten guardar valor sin salir del ecosistema crypto, evitando las fluctuaciones del BTC o ETH.' },
      { type: 'highlight', text: 'En Tudupay puedes recibir y enviar USDT de forma rápida y con bajas comisiones, ideal para pagos y transferencias internacionales.' },
      { type: 'bullets', items: ['1 USDT ≈ 1 USD siempre', 'Ideal para transferencias internacionales', 'Usado en trading para protegerse de caídas', 'Disponible en múltiples redes (TRC-20, ERC-20)'] },
    ],
  },
  {
    id: '3', category: 'p2p', done: false,
    title: 'Cómo funciona el P2P', desc: 'Compra y vende crypto directamente con otras personas.',
    level: 'Básico', mins: 6, pts: 15,
    content: [
      { type: 'p', text: 'El trading P2P (persona a persona) te permite comprar y vender criptomonedas directamente con otro usuario, sin intermediarios como exchanges centralizados.' },
      { type: 'h', text: '¿Cómo funciona en Tudupay?' },
      { type: 'bullets', items: ['Un comprador publica una orden indicando monto y método de pago', 'Un vendedor acepta la orden', 'El comprador transfiere el dinero fiat', 'El sistema libera las cripto al comprador automáticamente'] },
      { type: 'highlight', text: 'Tudupay actúa como árbitro: retiene las criptomonedas en custodia hasta confirmar el pago, protegiendo a ambas partes.' },
      { type: 'bullets', items: ['Comisiones más bajas que un exchange', 'Múltiples métodos de pago locales', 'Puedes negociar el precio', 'Mayor privacidad en las transacciones'] },
    ],
  },
  {
    id: '4', category: 'trading', done: false,
    title: 'Velas japonesas', desc: 'Aprende a leer el gráfico más usado en trading.',
    level: 'Intermedio', mins: 8, pts: 20,
    content: [
      { type: 'p', text: 'Las velas japonesas (candlesticks) son la representación gráfica más usada en trading. Cada vela muestra 4 datos clave de un período de tiempo.' },
      { type: 'bullets', items: ['Apertura (open): precio al inicio del período', 'Cierre (close): precio al final', 'Máximo (high): precio más alto alcanzado', 'Mínimo (low): precio más bajo alcanzado'] },
      { type: 'h', text: 'Vela verde vs roja' },
      { type: 'p', text: 'Una vela verde significa que el precio subió (cierre > apertura). Una vela roja significa que bajó. Las "mechas" muestran el rango completo del precio.' },
      { type: 'highlight', text: 'Las mechas o sombras te dicen hasta dónde fue el precio antes de regresar. Una mecha larga indica mucha presión de compradores o vendedores.' },
      { type: 'bullets', items: ['Doji: apertura y cierre iguales → indecisión', 'Martillo: mecha larga abajo → posible rebote', 'Estrella fugaz: mecha larga arriba → posible caída', 'Envolvente: vela que cubre la anterior → cambio de tendencia'] },
    ],
  },
  {
    id: '5', category: 'inversion', done: false,
    title: 'Diversificación de portafolio', desc: 'No pongas todos los huevos en la misma canasta.',
    level: 'Intermedio', mins: 7, pts: 20,
    content: [
      { type: 'p', text: 'Diversificar significa distribuir tu inversión en diferentes activos para reducir el riesgo. Si un activo cae, los otros pueden compensar la pérdida.' },
      { type: 'h', text: '¿Cómo diversificar en crypto?' },
      { type: 'bullets', items: ['Large caps: BTC, ETH — más estables y consolidados', 'Mid caps: SOL, ADA — mayor potencial, más riesgo', 'Stablecoins: USDT, USDC — reserva de valor', 'DeFi tokens: protocolos de finanzas descentralizadas'] },
      { type: 'highlight', text: 'Mantén al menos 50-60% en activos consolidados (BTC/ETH) y no más del 10-20% en activos de alto riesgo.' },
      { type: 'h', text: 'Rebalanceo' },
      { type: 'p', text: 'Si un activo sube mucho y ahora representa el 70% de tu portafolio, considera vender parte para volver a tu distribución original. Esto se llama rebalanceo.' },
    ],
  },
  {
    id: '6', category: 'trading', done: false,
    title: 'Gestión de riesgo', desc: 'Protege tu capital con estas reglas básicas.',
    level: 'Avanzado', mins: 10, pts: 30,
    content: [
      { type: 'p', text: 'La gestión de riesgo es lo que separa a los traders rentables de los que pierden todo. No se trata de nunca perder, sino de controlar cuánto puedes perder.' },
      { type: 'h', text: 'La regla del 1-2%' },
      { type: 'p', text: 'Nunca arriesgues más del 1-2% de tu capital total en una sola operación. Si tienes $1,000, arriesga máximo $10-20 por trade.' },
      { type: 'highlight', text: 'Con esta regla, necesitarías perder 50 trades seguidos para arruinar tu cuenta. Eso te da tiempo para aprender y corregir errores.' },
      { type: 'h', text: 'Stop Loss' },
      { type: 'p', text: 'El stop loss es una orden automática que cierra tu posición si el precio llega a un nivel que definiste. Es tu red de seguridad. Nunca operes sin él.' },
      { type: 'bullets', items: ['Define tu stop loss ANTES de entrar al trade', 'No muevas el stop loss para evitar la pérdida', 'El ratio riesgo/beneficio ideal es mínimo 1:2', 'Lleva un diario de tus operaciones'] },
    ],
  },
  {
    id: '7', category: 'cripto', done: false,
    title: 'Wallets y custodia', desc: 'Dónde y cómo guardar tus criptomonedas de forma segura.',
    level: 'Básico', mins: 5, pts: 10,
    content: [
      { type: 'p', text: 'Una wallet (billetera) crypto no guarda tus monedas: guarda las claves privadas que te dan acceso a ellas en la blockchain.' },
      { type: 'h', text: 'Tipos de wallets' },
      { type: 'bullets', items: ['Custodial (exchange/app): la empresa guarda tus claves. Fácil de usar, menor control.', 'Non-custodial (MetaMask): tú controlas tus claves. Más seguro, más responsabilidad.', 'Hardware wallet (Ledger): dispositivo físico. La opción más segura para grandes montos.'] },
      { type: 'highlight', text: '"Not your keys, not your coins." Si no controlas tu clave privada, técnicamente no son tus criptos.' },
      { type: 'h', text: 'Semilla de recuperación' },
      { type: 'p', text: 'Al crear una wallet non-custodial recibes una "seed phrase" de 12-24 palabras. Esta frase es tu wallet completa. Guárdala offline, nunca la compartas.' },
    ],
  },
  {
    id: '8', category: 'inversion', done: false,
    title: 'DeFi: Finanzas descentralizadas', desc: 'El sistema financiero sin bancos ni intermediarios.',
    level: 'Intermedio', mins: 9, pts: 20,
    content: [
      { type: 'p', text: 'DeFi (Decentralized Finance) es un ecosistema de aplicaciones financieras construidas sobre blockchains que funcionan sin bancos ni intermediarios.' },
      { type: 'h', text: 'Qué puedes hacer en DeFi' },
      { type: 'bullets', items: ['Prestar y pedir prestado cripto (Aave, Compound)', 'Intercambiar tokens sin exchange centralizado (Uniswap)', 'Ganar rendimiento con tus activos (yield farming)', 'Acceder a seguros descentralizados'] },
      { type: 'highlight', text: 'Contratos inteligentes ejecutan automáticamente las reglas sin que ninguna persona o empresa tenga que aprobarlas.' },
      { type: 'h', text: 'Riesgos a considerar' },
      { type: 'bullets', items: ['Bugs en contratos inteligentes pueden ser explotados', 'Impermanent loss en liquidity pools', 'Rug pulls: proyectos que desaparecen con los fondos', 'Alta volatilidad de los tokens DeFi'] },
    ],
  },
]

// ─── Video tips data ──────────────────────────────────────────────────────────

type VideoTip = {
  id: string; category: string; title: string; tip: string
  duration: string; likes: number; comments: number
  gradient: [string, string]; src?: string
}

const VIDEO_TIPS: VideoTip[] = [
  {
    id: 'v1', category: 'p2p',
    title: '¿Qué es el P2P?',
    tip: 'El intercambio P2P (peer-to-peer) te permite comprar y vender cripto directamente con otras personas, sin intermediarios. Tudupay actúa como custodia para proteger tu transacción.',
    duration: '0:58', likes: 1240, comments: 87,
    gradient: ['#1a0010', '#3a0025'],
    src: '/videos/p2p.mp4',
  },
  {
    id: 'v2', category: 'cripto',
    title: 'Tip crypto #2',
    tip: 'Conoce más sobre el mundo de las criptomonedas y cómo pueden transformar tus finanzas personales.',
    duration: '1:02', likes: 3410, comments: 215,
    gradient: ['#001a0d', '#00361a'],
    src: '/videos/tip2.mp4',
  },
  {
    id: 'v3', category: 'cripto',
    title: 'Tip crypto #3',
    tip: 'Aprende estrategias clave para invertir de forma inteligente en el mercado de criptomonedas.',
    duration: '0:45', likes: 2180, comments: 134,
    gradient: ['#0d0a1a', '#1e1540'],
    src: '/videos/tip3.mp4',
  },
  {
    id: 'v5', category: 'trading',
    title: 'Soporte y resistencia en 60 segundos',
    tip: 'El soporte es un nivel donde el precio "rebota" hacia arriba. La resistencia es donde "frena" y baja. Identificarlos te ayuda a saber cuándo comprar y cuándo vender.',
    duration: '1:00', likes: 1875, comments: 98,
    gradient: ['#001518', '#002e35'],
  },
  {
    id: 'v6', category: 'cripto',
    title: '¿Qué es gas en Ethereum?',
    tip: 'Gas es la comisión que pagas por procesar transacciones en la red Ethereum. En horas pico puede ser muy alto. Usa redes Layer 2 (Polygon, Arbitrum) para pagar menos.',
    duration: '0:52', likes: 967, comments: 61,
    gradient: ['#0a001a', '#1a0038'],
  },
]

// ─── Shared done state ────────────────────────────────────────────────────────
const doneIds = new Set<string>(LESSONS_DATA.filter((l) => l.done).map((l) => l.id))

// ─── LearnHub ────────────────────────────────────────────────────────────────

export function LearnHub() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('todos')
  const [, forceUpdate] = useState(0)

  const totalDone = doneIds.size
  const featured = LESSONS_DATA.find((l) => !doneIds.has(l.id)) ?? LESSONS_DATA[0]
  const lessons = filter === 'todos' ? LESSONS_DATA : LESSONS_DATA.filter((l) => l.category === filter)

  return (
    <Screen glow={false} layout="fixed">
      <div className="relative flex h-full flex-col">

        {/* Header */}
        <div className="shrink-0 px-6 pt-10 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[1px]" style={{ color: LEARN_COLOR }}>Academia Tudupay</p>
          <p className="mt-[2px] text-[22px] font-bold leading-7 text-title">Aprende crypto</p>
        </div>

        {/* Progreso — ícono libro, color índigo */}
        <div className="mx-6 mb-4 flex items-center gap-3 rounded-[14px] border px-4 py-3 animate-[slide-up_0.4s_ease-out_both]"
          style={{ borderColor: `${LEARN_COLOR}33`, background: `${LEARN_COLOR}0d` }}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full"
            style={{ background: `${LEARN_COLOR}22`, color: LEARN_COLOR, boxShadow: `0 0 14px ${LEARN_COLOR}44` }}>
            <BookIcon className="size-5" />
          </span>
          <div className="flex min-w-px flex-1 flex-col gap-[6px]">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold" style={{ color: LEARN_COLOR }}>
                {totalDone}/{LESSONS_DATA.length} lecciones completadas
              </p>
              <p className="text-[12px] font-medium text-muted">{totalDone * 10} pts</p>
            </div>
            <div className="h-[3px] w-full overflow-clip rounded-full" style={{ background: `${LEARN_COLOR}22` }}>
              <div className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${(totalDone / LESSONS_DATA.length) * 100}%`, background: `linear-gradient(90deg, ${LEARN_COLOR}, #a5b4fc)` }} />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
            {/* Card destacada */}
            <button type="button" onClick={() => navigate(`/aprender/${featured.id}`)}
              className="relative mx-6 mb-3 flex w-[calc(100%-48px)] flex-col overflow-hidden rounded-[20px] px-5 pt-4 pb-4 text-left active:brightness-110 animate-[slide-up_0.4s_ease-out_0.05s_both]"
              style={{ background: 'linear-gradient(135deg, #071d3c 0%, #0a2a4a 60%, #0d3860 100%)' }}>
              <div className="pointer-events-none absolute -top-6 -right-6 size-28 rounded-full opacity-[0.2] blur-[32px]"
                style={{ background: LEARN_COLOR, animation: 'orb-drift 7s ease-in-out infinite' }} />
              <div className="pointer-events-none absolute -bottom-4 left-6 size-20 rounded-full opacity-[0.12] blur-[24px]"
                style={{ background: '#a5b4fc', animation: 'orb-drift 5s ease-in-out 1.5s infinite reverse' }} />
              <div className="relative flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-[4px] px-2 py-[2px] text-[10px] font-bold leading-3"
                    style={{ background: `${CAT_COLORS[featured.category]}22`, color: CAT_COLORS[featured.category] }}>
                    {CAT_LABELS[featured.category]}
                  </span>
                  <span className="text-[10px] leading-3 text-muted">Próxima lección</span>
                </div>
                <p className="text-[17px] font-bold leading-6 text-title">{featured.title}</p>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] leading-3 text-muted">{featured.mins} min</span>
                  <span className="flex items-center gap-[3px]">
                    <MaskIcon src={diamond} className="size-3" color={LEARN_COLOR} />
                    <span className="text-[11px] leading-3" style={{ color: LEARN_COLOR }}>+{featured.pts} pts</span>
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-[12px] font-semibold" style={{ color: LEARN_COLOR }}>
                    Comenzar
                    <MaskIcon src={arrowRight} className="size-4" color={LEARN_COLOR} />
                  </span>
                </div>
              </div>
            </button>

            {/* Filtros */}
            <div className="mb-4 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none]">
              {FILTERS.map((f) => (
                <Badge key={f} active={filter === f} onClick={() => setFilter(f)}>
                  {f === 'todos' ? 'Todos' : CAT_LABELS[f]}
                </Badge>
              ))}
            </div>

            {/* Lista */}
            <div className="mx-6 mb-6 flex flex-col gap-3">
              {lessons.map((lesson, i) => {
                const done = doneIds.has(lesson.id)
                return (
                  <button key={lesson.id} type="button" onClick={() => navigate(`/aprender/${lesson.id}`)}
                    className={`flex items-center gap-3 rounded-[14px] p-4 text-left active:brightness-110 ${done ? 'bg-[#4c556e1a]' : 'bg-[#4c556e33]'}`}
                    style={{ animation: `slide-up 0.35s ease-out ${i * 0.06}s both` }}>
                    <div className="flex min-w-px flex-1 flex-col gap-[4px]">
                      <p className={`text-body2 font-medium leading-5 ${done ? 'text-soft' : 'text-title'}`}>{lesson.title}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold leading-3" style={{ color: LEVEL_COLOR[lesson.level], opacity: done ? 0.6 : 1 }}>
                          {lesson.level}
                        </span>
                        <span className="text-[10px] leading-3 text-muted">·</span>
                        <span className="text-[10px] leading-3 text-muted">{lesson.mins} min</span>
                        <span className="text-[10px] leading-3 text-muted">·</span>
                        <span className="flex items-center gap-[3px]">
                          <MaskIcon src={diamond} className="size-3" color={done ? '#4c556e' : LEARN_COLOR} />
                          <span className="text-[10px] leading-3" style={{ color: done ? '#8891a7' : LEARN_COLOR }}>+{lesson.pts} pts</span>
                        </span>
                      </div>
                    </div>
                    {done
                      ? <MaskIcon src={check24} className="size-5 shrink-0" color="#0eb599" />
                      : <MaskIcon src={arrowRight} className="size-4 shrink-0 opacity-40" color="#8891a7" />}
                  </button>
                )
              })}
            </div>
          </div>

        {/* Botón flotante — TuduBits */}
        <button
          type="button"
          onClick={() => navigate('/aprender/videos')}
          className="absolute bottom-24 right-4 z-30 flex items-center gap-[6px] rounded-full px-[14px] py-[9px] shadow-[0_4px_20px_#0eb59955] active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #0a8f7a, #0eb599, #12d4b0)' }}
        >
          {/* Video camera icon (Iconoir style) */}
          <svg viewBox="0 0 24 24" className="size-[15px] shrink-0" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="6" width="14" height="12" rx="2" />
            <path d="M16 10l5-3v10l-5-3V10z" />
          </svg>
          <span className="text-[13px] font-semibold tracking-[-0.1px] text-white">TuduBits</span>
        </button>

        <MenuMobile />
      </div>
    </Screen>
  )
}

// ─── VideoFeedScreen — pantalla completa estilo TikTok ───────────────────────

export function VideoFeedScreen() {
  const navigate = useNavigate()
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const [playing, setPlaying] = useState<string | null>(null)
  const [progresses, setProgresses] = useState<Record<string, number>>({})
  const intervals = useRef<Record<string, ReturnType<typeof setInterval>>>({})

  function togglePlay(id: string) {
    if (playing === id) {
      clearInterval(intervals.current[id])
      setPlaying(null)
    } else {
      if (playing) clearInterval(intervals.current[playing])
      setPlaying(id)
      setProgresses((p) => ({ ...p, [id]: 0 }))
      intervals.current[id] = setInterval(() => {
        setProgresses((p) => {
          const next = (p[id] ?? 0) + 1
          if (next >= 100) {
            clearInterval(intervals.current[id])
            setPlaying(null)
            return { ...p, [id]: 100 }
          }
          return { ...p, [id]: next }
        })
      }, 60)
    }
  }

  function toggleLike(id: string) {
    setLiked((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* Botón cerrar — fijo encima del scroll */}
      <button
        type="button"
        onClick={() => navigate('/aprender')}
        className="absolute top-10 left-4 z-50 flex size-9 items-center justify-center rounded-full active:opacity-70"
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
      >
        <svg viewBox="0 0 24 24" className="size-5 stroke-white fill-none" strokeWidth="2" strokeLinecap="round">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Feed con scroll-snap */}
      <div
        className="h-full w-full overflow-y-scroll [scrollbar-width:none]"
        style={{ scrollSnapType: 'y mandatory' }}
      >
        {VIDEO_TIPS.map((tip) => {
          const color = CAT_COLORS[tip.category]
          const isLiked = liked.has(tip.id)
          const isPlaying = playing === tip.id
          const progress = progresses[tip.id] ?? 0

          return (
            <div
              key={tip.id}
              className="relative flex h-full w-full flex-shrink-0 flex-col justify-end"
              style={{ scrollSnapAlign: 'start', background: `linear-gradient(160deg, ${tip.gradient[0]} 0%, ${tip.gradient[1]} 100%)` }}
            >
              {/* Video real (si existe) */}
              {tip.src && (
                <video
                  src={tip.src}
                  className="absolute inset-0 h-full w-full object-cover"
                  loop
                  playsInline
                  muted={false}
                  autoPlay={false}
                  ref={(el) => { if (el) { isPlaying ? el.play() : el.pause() } }}
                />
              )}
              {/* Overlay oscuro sobre el video */}
              {tip.src && <div className="absolute inset-0 bg-black/30" />}

              {/* Orbes (solo si no hay video) */}
              {!tip.src && <>
              <div className="pointer-events-none absolute -top-10 -right-10 size-48 rounded-full blur-[70px]"
                style={{ background: color, opacity: 0.2, animation: 'orb-drift 8s ease-in-out infinite' }} />
              <div className="pointer-events-none absolute top-1/3 -left-10 size-36 rounded-full blur-[56px]"
                style={{ background: color, opacity: 0.12, animation: 'orb-drift 6s ease-in-out 2s infinite reverse' }} />
              </>}

              {/* Barra de progreso */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${progress}%`, background: color, transition: 'none' }} />
              </div>

              {/* Categoría */}
              <div className="absolute top-20 left-4">
                <span className="rounded-full px-3 py-[5px] text-[11px] font-bold leading-4"
                  style={{ background: `${color}30`, color, border: `1px solid ${color}50` }}>
                  {CAT_LABELS[tip.category]}
                </span>
              </div>

              {/* Play/pausa — centro */}
              <button
                type="button"
                onClick={() => togglePlay(tip.id)}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex size-16 items-center justify-center rounded-full transition-transform active:scale-90"
                style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(8px)' }}
              >
                {isPlaying
                  ? <div className="flex gap-[5px]"><span className="h-5 w-[3px] rounded-full bg-white" /><span className="h-5 w-[3px] rounded-full bg-white" /></div>
                  : <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-white"><path d="M5 3l14 9-14 9V3z" /></svg>
                }
              </button>

              {/* Acciones laterales */}
              <div className="absolute right-4 bottom-36 flex flex-col items-center gap-6">
                <button type="button" onClick={() => toggleLike(tip.id)} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
                  <div className="flex size-11 items-center justify-center rounded-full" style={{ background: 'rgba(0,0,0,0.45)' }}>
                    <svg viewBox="0 0 24 24" className="size-6"
                      fill={isLiked ? '#ea8689' : 'none'} stroke={isLiked ? '#ea8689' : 'white'}
                      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-medium text-white/80">{(tip.likes + (isLiked ? 1 : 0)).toLocaleString()}</span>
                </button>
                <button type="button" className="flex flex-col items-center gap-1">
                  <div className="flex size-11 items-center justify-center rounded-full" style={{ background: 'rgba(0,0,0,0.45)' }}>
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-medium text-white/80">{tip.comments}</span>
                </button>
                <button type="button" className="flex flex-col items-center gap-1">
                  <div className="flex size-11 items-center justify-center rounded-full" style={{ background: 'rgba(0,0,0,0.45)' }}>
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-medium text-white/80">Compartir</span>
                </button>
              </div>

              {/* Info inferior */}
              <div className="relative px-5 pb-8" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, transparent 100%)', paddingTop: 56 }}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-white/70">Tudupay Academy</span>
                  <span className="text-white/30">·</span>
                  <span className="text-[11px] text-white/50">{tip.duration}</span>
                </div>
                <p className="text-[17px] font-bold leading-6 text-white">{tip.title}</p>
                <p className="mt-2 text-[13px] leading-[20px] text-white/75">{tip.tip}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── LessonDetail ─────────────────────────────────────────────────────────────

export function LessonDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const lesson = LESSONS_DATA.find((l) => l.id === id)
  const [done, setDone] = useState(doneIds.has(id ?? ''))
  const [floatPts, setFloatPts] = useState(false)

  if (!lesson) return null
  const color = CAT_COLORS[lesson.category]

  function complete() {
    if (done) return
    doneIds.add(lesson!.id)
    setDone(true)
    setFloatPts(true)
    setTimeout(() => navigate('/aprender'), 1200)
  }

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="shrink-0 flex items-center gap-3 px-6 pt-10 pb-4">
          <button type="button" onClick={() => navigate('/aprender')}
            className="flex size-8 items-center justify-center rounded-full bg-[#4c556e33] active:opacity-70">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </button>
          <span className="rounded-[4px] px-2 py-[2px] text-[10px] font-bold leading-3"
            style={{ background: `${color}22`, color }}>
            {CAT_LABELS[lesson.category]}
          </span>
          <span className="ml-auto flex items-center gap-[4px]">
            <MaskIcon src={diamond} className="size-3" color={LEARN_COLOR} />
            <span className="text-[12px] font-medium" style={{ color: LEARN_COLOR }}>+{lesson.pts} pts</span>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6">
          <div className="mb-6 flex flex-col gap-2 animate-[slide-up_0.35s_ease-out_both]">
            <h1 className="text-[22px] font-bold leading-7 text-title">{lesson.title}</h1>
            <div className="flex items-center gap-3">
              <span className="text-[12px] font-semibold leading-4" style={{ color: LEVEL_COLOR[lesson.level] }}>{lesson.level}</span>
              <span className="text-muted">·</span>
              <span className="text-[12px] leading-4 text-muted">{lesson.mins} min de lectura</span>
            </div>
          </div>

          <div className="flex flex-col gap-4 pb-8">
            {lesson.content.map((block, i) => {
              const delay = `${0.05 + i * 0.04}s`
              if (block.type === 'h') return (
                <p key={i} className="text-[16px] font-bold leading-6 text-title" style={{ animation: `slide-up 0.35s ease-out ${delay} both` }}>{block.text}</p>
              )
              if (block.type === 'p') return (
                <p key={i} className="text-body2 leading-6 text-body" style={{ animation: `slide-up 0.35s ease-out ${delay} both` }}>{block.text}</p>
              )
              if (block.type === 'highlight') return (
                <div key={i} className="rounded-[12px] border px-4 py-3"
                  style={{ borderColor: `${LEARN_COLOR}4d`, background: `${LEARN_COLOR}12`, animation: `slide-up 0.35s ease-out ${delay} both` }}>
                  <p className="text-body2 leading-6" style={{ color: LEARN_COLOR }}>{block.text}</p>
                </div>
              )
              if (block.type === 'bullets') return (
                <div key={i} className="flex flex-col gap-2" style={{ animation: `slide-up 0.35s ease-out ${delay} both` }}>
                  {block.items!.map((item, j) => (
                    <div key={j} className="flex items-start gap-2">
                      <span className="mt-[7px] size-[5px] shrink-0 rounded-full" style={{ background: LEARN_COLOR }} />
                      <p className="text-body2 leading-6 text-body">{item}</p>
                    </div>
                  ))}
                </div>
              )
              return null
            })}
          </div>
        </div>

        <div className="relative shrink-0 border-t border-[#4c556e33] px-6 pt-4 pb-8">
          {floatPts && (
            <span className="pointer-events-none absolute right-6 -top-4 text-[14px] font-bold" style={{ color: LEARN_COLOR, animation: 'float-up 1.1s ease-out forwards' }}>
              +{lesson.pts} pts
            </span>
          )}
          {done
            ? (
              <div className="flex items-center justify-center gap-2 py-3">
                <MaskIcon src={check24} className="size-5" color="#0eb599" />
                <p className="text-body2 font-medium text-primary">Lección completada</p>
              </div>
            )
            : <Button level="primary" className="w-full" onClick={complete}>Completar y ganar {lesson.pts} pts</Button>
          }
        </div>
      </div>
    </Screen>
  )
}
