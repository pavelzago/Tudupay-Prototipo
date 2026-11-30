import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { Icon } from '../../components/MaskIcon'
import { Switch } from '../../components/Settings'
import { Button } from '../../components/Button'
import { Tabs } from '../../components/Tabs'
import arrowLeft from '../../assets/icons/arrow-left.svg'

type Tab = 'recargas' | 'retiros' | 'apuestas'

const RATE_BASE = 3920 // COP por USDT de referencia

const TAB_META: Record<Tab, { label: string; desc: string; toggleLabel: string; marginLabel: string; posicion: string }> = {
  recargas: {
    label: 'Recargas',
    desc: 'Configura tu margen para órdenes de recarga. Los usuarios te envían pesos y tú envías USDT a su casa de apuestas.',
    toggleLabel: 'Recibir recargas',
    marginLabel: 'Margen de venta',
    posicion: '#6',
  },
  retiros: {
    label: 'Retiros',
    desc: 'Configura tu margen para órdenes de retiro. Los usuarios te envían USDT y tú les envías pesos a su cuenta.',
    toggleLabel: 'Recibir retiros',
    marginLabel: 'Margen de compra',
    posicion: '#8',
  },
  apuestas: {
    label: 'Apuestas',
    desc: 'Configura tu margen para órdenes de apuestas directas desde billetera.',
    toggleLabel: 'Recibir apuestas',
    marginLabel: 'Margen de operación',
    posicion: '#11',
  },
}

const RANKING = [
  { initials: 'CM', name: 'Carlos M.', pct: '0,9 %', stars: 4.8 },
  { initials: 'DR', name: 'Daniela R.', pct: '1,0 %', stars: 4.6 },
  { initials: 'MF', name: 'María F.', pct: '1,2 %', stars: 4.5 },
]

function StarRating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-[2px]">
      <svg viewBox="0 0 12 12" className="size-3" fill="#f5c842">
        <path d="M6 1l1.24 2.51L10 3.93l-2 1.95.47 2.75L6 7.37l-2.47 1.26L4 5.88 2 3.93l2.76-.42z" />
      </svg>
      <span className="text-[12px] leading-4 text-soft">{value.toFixed(1)}</span>
    </span>
  )
}

function RankingRow({ item, isLast }: { item: (typeof RANKING)[0]; isLast: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#4c556e66] text-[12px] font-semibold leading-4 text-body">
            {item.initials}
          </span>
          <div className="flex flex-col items-start gap-[2px]">
            <p className="text-body2 font-medium text-strong">{item.name}</p>
            <StarRating value={item.stars} />
          </div>
        </div>
        <span className="rounded-[4px] bg-[#0eb5994d] px-2 py-[2px] text-[12px] leading-4 font-medium text-[#b5f9e9]">{item.pct}</span>
      </div>
      {!isLast && <div className="h-px w-full bg-[#4c556e33]" />}
    </div>
  )
}

/** Figma: Comisiones y tarifas – configuración de márgenes (Recargas / Retiros / Apuestas) */
export default function CommissionConfig() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('recargas')
  const [active, setActive] = useState<Record<Tab, boolean>>({ recargas: true, retiros: true, apuestas: false })
  const [margin, setMargin] = useState<Record<Tab, number>>({ recargas: 1.5, retiros: 1.5, apuestas: 2.0 })
  const [min, setMin] = useState('10.000')
  const [max, setMax] = useState('600.000')
  const [dirty, setDirty] = useState(false)

  const meta = TAB_META[tab]
  const pct = margin[tab]
  const myRate = Math.round(RATE_BASE * (1 + pct / 100))
  const isActive = active[tab]

  function step(delta: number) {
    setMargin((prev) => {
      const next = Math.max(0.1, Math.round((prev[tab] + delta) * 10) / 10)
      return { ...prev, [tab]: next }
    })
    setDirty(true)
  }

  function toggleActive(v: boolean) {
    setActive((prev) => ({ ...prev, [tab]: v }))
    setDirty(true)
  }

  // Cálculo de ejemplo
  const orderAmount = 50000
  const platformFee = 0.003
  const marginAmt = Math.round(orderAmount * (pct / 100))
  const gross = marginAmt
  const net = Math.round(gross * (1 - platformFee))
  const userPays = tab === 'recargas' ? orderAmount + marginAmt : orderAmount
  const usdtReceived = tab === 'retiros' ? (orderAmount / myRate).toFixed(4) : null

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-8 pb-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Volver"
              onClick={() => navigate(-1)}
              className="flex size-10 shrink-0 items-center justify-center rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 active:bg-white/10"
            >
              <Icon src={arrowLeft} />
            </button>
            <div className="flex flex-col items-start">
              <p className="text-[18px] leading-6 font-medium text-title">Comisiones y tarifas</p>
              <p className="text-[12px] leading-4 text-soft">Tasa de referencia · 1 USDT = COP {RATE_BASE.toLocaleString('es-CO')}</p>
            </div>
          </div>
        </div>

        {/* Scroll */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6">
          <div className="flex flex-col gap-4 pb-6">

            {/* Tabs */}
            <Tabs
              value={tab}
              onChange={(v) => setTab(v as Tab)}
              options={[
                { value: 'recargas', label: 'Recargas' },
                { value: 'retiros', label: 'Retiros' },
                { value: 'apuestas', label: 'Apuestas' },
              ]}
            />

            {/* Descripción */}
            <p className="text-body2 text-soft">{meta.desc}</p>

            {/* Aviso Tudupay */}
            <div className="flex items-start gap-2 rounded-[8px] bg-[#b7860145] p-3">
              <svg viewBox="0 0 20 20" className="mt-[2px] size-5 shrink-0" fill="none" stroke="#ffefc2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6v4M10 14h.01" />
              </svg>
              <p className="text-[12px] leading-4 text-[#ffefc2]">
                Tudupay cobra una comisión del <span className="font-semibold">0,3 %</span> por orden en tu nivel actual,{' '}
                <span className="font-semibold">Bronce</span>. Esta se descuenta de tu margen ganado.
              </p>
            </div>

            {/* Toggle activo */}
            <div className="flex h-14 w-full items-center justify-between rounded-[8px] bg-[#4c556e33] px-4">
              <p className="text-body2 text-body">{meta.toggleLabel}</p>
              <Switch on={isActive} onChange={toggleActive} label={meta.toggleLabel} />
            </div>

            {/* Margen */}
            <div className="flex w-full flex-col gap-3 rounded-[8px] bg-[#4c556e33] p-4">
              <div className="flex items-center justify-between">
                <p className="text-body2 font-medium text-title">{meta.marginLabel}</p>
                <span className="rounded-[4px] bg-[#4c556e80] px-2 py-[2px] text-[12px] leading-4 text-body">
                  Posición {meta.posicion}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Reducir margen"
                  onClick={() => step(-0.1)}
                  className="flex size-10 items-center justify-center rounded-[8px] bg-[#4c556e66] text-[20px] text-title active:brightness-110"
                >
                  −
                </button>
                <div className="flex flex-col items-center gap-[2px]">
                  <p className="text-h5 font-medium text-title">{pct.toFixed(1)} %</p>
                  <p className="text-[12px] leading-4 whitespace-nowrap text-soft">
                    Tu tasa {tab === 'retiros' ? 'de compra' : 'de venta'}: COP {myRate.toLocaleString('es-CO')}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Aumentar margen"
                  onClick={() => step(0.1)}
                  className="flex size-10 items-center justify-center rounded-[8px] bg-[#4c556e66] text-[20px] text-title active:brightness-110"
                >
                  +
                </button>
              </div>
            </div>

            {/* Límites */}
            <div className="flex w-full flex-col gap-3 rounded-[8px] bg-[#4c556e33] p-4">
              <p className="text-body2 font-medium text-title">Límites de orden</p>
              {/* Campana visual */}
              <div className="flex h-10 w-full items-end justify-center gap-[2px] px-2">
                {[20, 35, 55, 72, 85, 91, 88, 75, 58, 38, 22].map((h, i) => (
                  <div
                    key={i}
                    className="min-w-px flex-1 rounded-t-[2px] bg-[#0eb5994d]"
                    style={{ height: h * 0.4 }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-[12px] leading-4 text-soft">Mínimo (COP)</p>
                  <input
                    value={min}
                    onChange={(e) => { setMin(e.target.value); setDirty(true) }}
                    className="w-full rounded-[8px] border border-[#4c556e66] bg-[#4c556e33] px-3 py-2 text-body2 text-title outline-none focus:border-[#0eb599]"
                  />
                </div>
                <div className="mt-5 h-px w-3 bg-[#4c556e]" />
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-[12px] leading-4 text-soft">Máximo (COP)</p>
                  <input
                    value={max}
                    onChange={(e) => { setMax(e.target.value); setDirty(true) }}
                    className="w-full rounded-[8px] border border-[#4c556e66] bg-[#4c556e33] px-3 py-2 text-body2 text-title outline-none focus:border-[#0eb599]"
                  />
                </div>
              </div>
            </div>

            {/* Ejemplo en vivo */}
            <div className="flex w-full flex-col gap-3 rounded-[8px] bg-[#4c556e33] p-4">
              <p className="text-body2 font-medium text-title">Ejemplo de orden</p>
              <p className="text-[12px] leading-4 text-soft">Basado en una orden de COP {orderAmount.toLocaleString('es-CO')}</p>
              <div className="flex flex-col gap-2">
                {tab === 'recargas' ? (
                  <>
                    <ExRow label="Usuario paga" value={`COP ${userPays.toLocaleString('es-CO')}`} />
                    <ExRow label={`Tu margen (${pct.toFixed(1)} %)`} value={`COP ${marginAmt.toLocaleString('es-CO')}`} highlight />
                    <ExRow label="Comisión Tudupay (0,3 %)" value={`− COP ${(gross - net).toLocaleString('es-CO')}`} dim />
                    <ExRow label="Tu ganancia neta" value={`COP ${net.toLocaleString('es-CO')}`} bold />
                  </>
                ) : tab === 'retiros' ? (
                  <>
                    <ExRow label="Usuario recibe" value={`COP ${orderAmount.toLocaleString('es-CO')}`} />
                    <ExRow label={`Tasa de compra (${pct.toFixed(1)} %)`} value={`COP ${myRate.toLocaleString('es-CO')} / USDT`} dim />
                    <ExRow label="USDT recibidos" value={`${usdtReceived} USDT`} highlight />
                    <ExRow label="Comisión Tudupay (0,3 %)" value={`− COP ${(gross - net).toLocaleString('es-CO')}`} dim />
                    <ExRow label="Tu ganancia neta" value={`COP ${net.toLocaleString('es-CO')}`} bold />
                  </>
                ) : (
                  <>
                    <ExRow label="Usuario apuesta" value={`COP ${orderAmount.toLocaleString('es-CO')}`} />
                    <ExRow label={`Tu margen (${pct.toFixed(1)} %)`} value={`COP ${marginAmt.toLocaleString('es-CO')}`} highlight />
                    <ExRow label="Comisión Tudupay (0,3 %)" value={`− COP ${(gross - net).toLocaleString('es-CO')}`} dim />
                    <ExRow label="Tu ganancia neta" value={`COP ${net.toLocaleString('es-CO')}`} bold />
                  </>
                )}
              </div>
            </div>

            {/* Ranking */}
            <div className="flex w-full flex-col gap-3 rounded-[8px] bg-[#4c556e33] p-4">
              <div className="flex items-center justify-between">
                <p className="text-body2 font-medium text-title">Ranking de comerciantes</p>
                <span className="text-[12px] leading-4 text-soft">Tu posición: {meta.posicion}</span>
              </div>
              <div className="flex flex-col gap-3">
                {RANKING.map((r, i) => (
                  <RankingRow key={r.name} item={r} isLast={i === RANKING.length - 1} />
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/comercio/ranking')}
                className="mt-1 w-full text-right text-[12px] leading-4 text-primary active:opacity-70"
              >
                Ver ranking completo →
              </button>
            </div>

          </div>
        </div>

        {/* Botón fijo */}
        <div className="px-6 pb-6 pt-2">
          <Button className="w-full" disabled={!dirty} onClick={() => setDirty(false)}>
            Guardar tarifas
          </Button>
        </div>
      </div>
    </Screen>
  )
}

function ExRow({ label, value, highlight, dim, bold }: { label: string; value: string; highlight?: boolean; dim?: boolean; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <p className={`text-[12px] leading-4 ${dim ? 'text-muted' : 'text-soft'}`}>{label}</p>
      <p className={`text-[12px] leading-4 font-medium ${bold ? 'text-title' : highlight ? 'text-[#b5f9e9]' : dim ? 'text-muted' : 'text-body'}`}>
        {value}
      </p>
    </div>
  )
}
