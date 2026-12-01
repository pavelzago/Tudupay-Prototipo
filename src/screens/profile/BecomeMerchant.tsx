import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { LoaderScreen } from '../../components/Feedback'
import { useSession } from '../../lib/session'
import line from '../../assets/brand/divider-line.svg'
import hero from '../../assets/merchant/medal-hero.webp'
import heroMask from '../../assets/merchant/medal-hero-mask.svg'
import bronze from '../../assets/merchant/bronze.webp'
import silver from '../../assets/merchant/silver.webp'
import gold from '../../assets/merchant/gold.webp'
import medalMask from '../../assets/merchant/medal-mask.svg'
import check24 from '../../assets/icons/check-24.svg'
import circle12 from '../../assets/icons/circle-12.svg'

const mask = (url: string, size: string, pos = '0px 0px') => ({
  maskImage: `url("${url}")`,
  WebkitMaskImage: `url("${url}")`,
  maskSize: size,
  WebkitMaskSize: size,
  maskPosition: pos,
  WebkitMaskPosition: pos,
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
})

function Line() {
  return (
    <div className="relative h-0 w-full">
      <div className="absolute inset-[-1px_0_0_0]">
        <img alt="" className="block size-full max-w-none" src={line} />
      </div>
    </div>
  )
}

type Tier = {
  name: string
  subtitle: string
  medal: string
  flip?: boolean
  border: string
  from: string
  done: boolean
  reqs: [string, string][]
  perks: [string, string][]
}

const TIERS: Tier[] = [
  {
    name: 'Bronce',
    subtitle: 'Nivel de entrada al ser aprobado',
    medal: bronze,
    flip: true,
    border: 'border-[#ff945229]',
    from: 'from-[#ff620012]',
    done: true,
    reqs: [
      ['Verificación nivel 3', 'Requerido'],
      ['Garantía', '50 USDT'],
      ['Aprobar reglas del comerciante', '3/3'],
      ['Cuenta con 20+ operaciones', 'Requerido'],
    ],
    perks: [['Comisión', '0,3 %']],
  },
  {
    name: 'Plata',
    subtitle: 'Comerciante constante y confiable',
    medal: silver,
    border: 'border-[#59586829]',
    from: 'from-[#8891a512]',
    done: false,
    reqs: [
      ['XP Acumulado', '1.000'],
      ['Ordenes completas', '50'],
      ['Tasa de finalización', ' >95%'],
      ['Disputas perdidas (30d)', '0'],
    ],
    perks: [
      ['Limite por orden', '1.000 USD'],
      ['Comisión', '0,25 %'],
      ['Prioridad en asignación', '+10%'],
    ],
  },
  {
    name: 'Oro',
    subtitle: 'Alto Volumen y liberación rapida',
    medal: gold,
    border: 'border-[#fff60029]',
    from: 'from-[#ffee6b12]',
    done: false,
    reqs: [
      ['XP Acumulado', '2.500'],
      ['Ordenes completas', '300'],
      ['Tasa de finalización', ' >97%'],
      ['Tiempo de liberación', '< 3 min'],
      ['Calificación', '4.85 +'],
      ['Garantía', '200 USDT'],
    ],
    perks: [
      ['Limite por orden', '2.500 USD'],
      ['Comisión', '0,2 %'],
    ],
  },
]

function TierCard({ t }: { t: Tier }) {
  return (
    <div className={`relative flex w-[354px] shrink-0 snap-center flex-col items-start gap-[10px] self-stretch overflow-clip rounded-[16px] border bg-gradient-to-b to-[#061a3533] p-6 ${t.border} ${t.from}`}>
      <div className="flex w-full flex-col items-start gap-6">
        <div className="flex w-full flex-col items-start text-white">
          <p className="w-full text-body1 font-medium">{t.name}</p>
          <p className="w-full text-[12px] leading-4">{t.subtitle}</p>
        </div>
        <div className="flex w-full flex-col items-start gap-2">
          <p className="w-full text-[12px] leading-4 text-body">Requisitos</p>
          {t.reqs.map(([k, v]) => (
            <div key={k} className="flex w-full items-center justify-between">
              <div className="flex w-[189.5px] items-center gap-1">
                {t.done ? (
                  <span className="relative block size-6 shrink-0">
                    <img alt="" className="absolute inset-0 block size-full max-w-none" src={check24} />
                  </span>
                ) : (
                  <span className="relative block size-3 shrink-0">
                    <img alt="" className="absolute inset-0 block size-full max-w-none" src={circle12} />
                  </span>
                )}
                <p className="text-[12px] leading-4 whitespace-nowrap text-white">{k}</p>
              </div>
              <p className="text-[12px] leading-4 whitespace-nowrap text-muted">{v}</p>
            </div>
          ))}
        </div>
        <Line />
        <div className="flex w-full flex-col items-start gap-3">
          {t.perks.map(([k, v]) => (
            <div key={k} className="flex w-full items-start justify-between">
              <p className="text-[12px] leading-4 whitespace-nowrap text-white">{k}</p>
              <p className="text-[12px] leading-4 whitespace-nowrap text-muted">{v}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={`absolute top-[-16px] left-[236px] h-28 w-[82px] ${t.flip ? '-scale-x-100' : ''}`} style={mask(medalMask, '82px 97px', '0px 15px')}>
        <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={t.medal} />
      </div>
    </div>
  )
}

// ─── Confeti ─────────────────────────────────────────────────────────────────

const CONFETTI_COLORS = ['#0eb599', '#fec320', '#818cf8', '#ea8689', '#60a5fa', '#f97316', '#ffffff']
const PIECES = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${((i * 0.13) % 1.6).toFixed(2)}s`,
  dur: `${2.4 + ((i * 0.17) % 1.2).toFixed(2)}s`,
  size: 6 + (i % 4) * 2,
  rotate: i % 2 === 0 ? 'confetti-spin-cw' : 'confetti-spin-ccw',
  shape: i % 3 === 0 ? 'circle' : 'rect',
}))

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {PIECES.map((p) => (
        <span
          key={p.id}
          className="absolute -top-4"
          style={{
            left: p.left,
            width: p.size,
            height: p.shape === 'circle' ? p.size : p.size * 0.6,
            borderRadius: p.shape === 'circle' ? '50%' : 2,
            background: p.color,
            animation: `confetti-fall ${p.dur} ${p.delay} ease-in both, ${p.rotate} ${p.dur} ${p.delay} linear both`,
          }}
        />
      ))}
    </div>
  )
}

/** Pantalla de felicitación al convertirse en comerciante */
export function MerchantWelcome() {
  const navigate = useNavigate()
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#060e1c] px-8 text-center">
      <Confetti />
      {/* Orbe de fondo */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
        style={{ background: '#0eb59922' }} />

      {/* Medalla / emoji */}
      <div className="relative z-10 mb-6 flex size-24 items-center justify-center rounded-full text-[52px]"
        style={{ background: '#0eb59915', boxShadow: '0 0 40px #0eb59944' }}>
        🏅
      </div>

      {/* Textos */}
      <div className="relative z-10 flex flex-col gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-primary">¡Felicitaciones!</p>
        <p className="text-[26px] font-bold leading-8 text-title">Ya eres comerciante<br />en Tudupay</p>
        <p className="mt-1 text-[14px] leading-6 text-soft">
          Ahora puedes recibir órdenes, configurar tus tarifas y empezar a ganar dinero con cada transacción.
        </p>
      </div>

      {/* Beneficios rápidos */}
      <div className="relative z-10 mt-8 flex w-full flex-col gap-3">
        {[
          { emoji: '💸', text: 'Gana comisiones por cada orden' },
          { emoji: '📊', text: 'Accede al P2P y configura tus tarifas' },
          { emoji: '🏆', text: 'Sube de nivel y desbloquea beneficios' },
        ].map((item) => (
          <div key={item.text} className="flex items-center gap-3 rounded-[12px] bg-[#4c556e22] px-4 py-3 text-left">
            <span className="text-[20px]">{item.emoji}</span>
            <span className="text-[13px] leading-5 text-body">{item.text}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="relative z-10 mt-8 w-full">
        <Button className="w-full" onClick={() => navigate('/comercio', { replace: true })}>
          Comenzar a ganar
        </Button>
      </div>
    </div>
  )
}

/** Figma: Información personal (verificada) | Conviértete en comerciante (402 × 1370) */
export default function BecomeMerchant() {
  const navigate = useNavigate()
  const { setSession } = useSession()
  const [terms, setTerms] = useState(true)
  const [slide, setSlide] = useState(0)
  const [loading, setLoading] = useState(false)
  const track = useRef<HTMLDivElement>(null)

  if (loading) return <LoaderScreen />

  return (
    <Screen glow={false}>
      <div className="relative min-h-[1370px]">
        <div className="absolute top-8 left-6 w-[354px] [&_p:first-child]:font-semibold [&_p:first-child]:text-title">
          <TitleHeader title="Conviértete en comerciante" onBack={() => navigate('/perfil')} />
        </div>

        <div className="absolute top-[107px] left-1/2 flex w-[354px] -translate-x-1/2 flex-col items-end gap-6">
          <div className="relative flex h-[337px] w-full flex-col items-center justify-end gap-3">
            <div className="absolute top-0 left-[87px] h-[245px] w-[180px]" style={mask(heroMask, '180px 245px')}>
              <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={hero} />
            </div>
            <p className="relative w-full text-[18px] leading-6 font-semibold text-title">Atiende órdenes P2P y gana por cada operación</p>
            <p className="relative w-full text-body2 text-body">
              Forma parte de la red de comerciantes de Tudupay y participa gestionando transacciones de otros usuarios de forma fácil y segura.
            </p>
          </div>
          <Line />
          <div className="flex w-full flex-col items-start gap-4">
            <p className="w-full text-body2 font-semibold text-title">Como funciona</p>
            {[
              ['Recibes una orden', 'Te asignamos usuarios de tu mismo banco.'],
              ['Coordinas por el chat', 'Datos, comprobantes y dudas en la sala de la orden.'],
              ['Confirmas en tu banco', 'Solo liberas cuando el dinero está acreditado.'],
              ['Cobras tu comisión', 'Se acredita al cerrar la orden, en USDT.'],
            ].map(([title, desc], i) => (
              <div key={title} className="flex w-full items-center gap-3">
                <div className="flex size-8 shrink-0 flex-col items-center justify-center rounded-[8px] bg-[#0eb5991a] p-2">
                  <p className="text-body2 whitespace-nowrap text-primary">{i + 1}</p>
                </div>
                <div className="flex min-w-px flex-1 flex-col items-start gap-1 text-body">
                  <p className="w-full text-body2 font-semibold">{title}</p>
                  <p className="w-full text-[12px] leading-4">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-[786px] left-0 flex w-full flex-col items-center gap-4">
          <div
            ref={track}
            onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / 362))}
            className="flex w-full snap-x snap-mandatory items-start gap-2 overflow-x-auto px-6 [scrollbar-width:none]"
          >
            {TIERS.map((t) => (
              <TierCard key={t.name} t={t} />
            ))}
          </div>
          <div className="flex h-2 w-8 items-center justify-between">
            {TIERS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-label={`Ver nivel ${t.name}`}
                onClick={() => track.current?.scrollTo({ left: i * 362, behavior: 'smooth' })}
                className={`size-2 rounded-full bg-primary transition-opacity ${i === slide ? 'opacity-100' : 'opacity-40'}`}
              />
            ))}
          </div>
        </div>

        <div className="absolute top-[1224px] left-6 flex w-[354px] flex-col items-start gap-6">
          <Checkbox checked={terms} onChange={setTerms} className="w-full gap-3">
            <span className="min-w-px flex-1 text-body2 text-body">
              Acepto los <span className="text-primary">términos y condiciones</span> para comerciantes.
            </span>
          </Checkbox>
          <Button
            size="s"
            className="w-full"
            disabled={!terms}
            onClick={() => {
              setLoading(true)
              setTimeout(() => {
                setSession({ role: 'comerciante' })
                navigate('/comerciante/bienvenida', { replace: true })
              }, 1400)
            }}
          >
            Quiero ser comerciante
          </Button>
        </div>
      </div>
    </Screen>
  )
}
