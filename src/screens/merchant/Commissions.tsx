import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Badge } from '../../components/Badge'
import { Tabs } from '../../components/Tabs'
import { SubtleDivider } from '../../components/ActivityItem'
import { HOUSES, HouseLogo } from '../../components/ServiceBits'
import usdt from '../../assets/coins/usdt.webp'
import btc from '../../assets/coins/btc.webp'
import usdc from '../../assets/coins/usdc.webp'

type Period = '7D' | '30D' | '90D' | 'Todo'

/** Barras pseudoaleatorias estables (mismas alturas en cada render). */
const bars = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) => 22 + Math.round(((Math.sin(i * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1 * 66))

const PERIODS: Record<Period, { label: string; total: string; tx: string; bars: number[]; from: string }> = {
  '7D': { label: 'últimos 7 días', total: '$ 1,105.17', tx: '1,228 transacciones · $0.90 promedio', bars: [61, 91, 49, 71, 91, 49, 81], from: '5 Oct' },
  '30D': { label: 'últimos 30 días', total: '$ 4,805.10', tx: '5,339 transacciones · $0.90 promedio', bars: bars(30, 3), from: '5 Oct' },
  '90D': { label: 'últimos 90 días', total: '$ 12,940.55', tx: '14,378 transacciones · $0.90 promedio', bars: bars(45, 7), from: '7 Jul' },
  Todo: { label: 'desde el inicio', total: '$ 25,310.80', tx: '28,123 transacciones · $0.90 promedio', bars: bars(12, 11), from: 'Oct 2025' },
}

const BY_HOUSE = [
  { house: 'mas1x2', name: 'Mas1×2', sub: 'tasa 0.50%', amount: '$ 1,678.00', pct: '32.8%' },
  { house: 'bet365', name: 'Bet365', sub: 'tasa 0.45%', amount: '$ 1,026.10', pct: '21.4%' },
  { house: 'databet', name: 'Databet', sub: 'tasa 0.60%', amount: '$ 971.00', pct: '20.2%' },
]
const BY_COIN = [
  { logo: usdt, name: 'USDT', sub: '7,565 tx · ≈ 6,808.62 USDT', amount: '$ 6,808.62', pct: '48.9%' },
  { logo: btc, name: 'BTC', sub: '4,180 tx · ≈ 0.055793 BCT', amount: '$ 3,761.59', pct: '27.0%' },
  { logo: usdc, name: 'USDC', sub: '1,701 tx · ≈ 1,530.62 USDC', amount: '$ 1,530.62', pct: '11.0%' },
]

/** Figma: Comisiones (7D / 30D, por casa de apuestas / por moneda) */
export default function Commissions() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<Period>('7D')
  const [tab, setTab] = useState<'casa' | 'moneda'>('casa')
  const p = PERIODS[period]
  const [sel, setSel] = useState<number | null>(null)
  const selected = sel ?? p.bars.length - 1
  const rows =
    tab === 'casa'
      ? BY_HOUSE.map((r) => ({ ...r, leading: <HouseLogo house={HOUSES.find((h) => h.id === r.house)!} size={40} /> }))
      : BY_COIN.map((r) => ({ ...r, leading: <img alt="" src={r.logo} className="size-10 shrink-0 rounded-full object-cover" /> }))

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
      {/* Header fijo */}
        <div className="shrink-0 flex w-full items-center justify-between px-6 pt-8">
          <TitleHeader title="Comisiones" subtitle="Revisa tus comisiones ganadas" onBack={() => navigate(-1)} />
          <button
            type="button"
            onClick={() => navigate('/comercio/comisiones/configurar')}
            className="shrink-0 rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-3 py-2 text-[12px] leading-4 text-primary active:bg-white/10"
          >
            Configurar tarifas
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6 pb-8">
          <div className="mt-6 flex items-center gap-1">
            {(Object.keys(PERIODS) as Period[]).map((k) => (
              <span key={k} className={k === 'Todo' ? '' : '[&>button]:w-[68px]'}>
                <Badge
                  size="m"
                  active={period === k}
                  onClick={() => {
                    setPeriod(k)
                    setSel(null)
                  }}
                >
                  {k}
                </Badge>
              </span>
            ))}
          </div>
          <div className="mt-4 h-[269px] w-[354px] overflow-clip rounded-[12px] border border-[#4c556e66] bg-[#4c556e33] px-[15px] pt-[15px]">
            <p className="text-body2 text-muted">Total ganado • {p.label}</p>
            <p key={period} className="mt-2 text-h5 font-medium text-white animate-[count-enter_0.5s_ease-out_both]">{p.total}</p>
            <p key={period + 'tx'} className="mt-[8px] text-body2 text-muted animate-[fade-in_0.6s_ease-out_0.1s_both]">{p.tx}</p>
            <div className="mt-[22px] flex w-[322px] flex-col gap-1">
              <div key={period} className={`flex h-[91px] w-full items-end ${p.bars.length > 12 ? 'gap-[3px]' : 'gap-1'}`}>
                {p.bars.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Día ${i + 1}`}
                    onClick={() => setSel(i)}
                    className={`min-w-px flex-1 origin-bottom transition-colors animate-[bar-grow_0.45s_ease-out_both] ${p.bars.length > 12 ? 'rounded-[2px]' : 'rounded-[4px]'} ${i === selected ? 'bg-logo' : 'bg-[#4c556e80]'}`}
                    style={{ height: h, animationDelay: `${i * 0.025}s` }}
                  />
                ))}
              </div>
              <div className="flex w-full items-center justify-between text-body2 text-white">
                <p>{p.from}</p>
                <p>Hoy</p>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { value: 'casa', label: 'Por casa de apuestas' },
                { value: 'moneda', label: 'Por moneda' },
              ]}
            />
          </div>
          <div key={tab} className="mt-6 flex flex-col gap-6">
            {rows.map((r, i) => (
              <div key={r.name} className="flex flex-col gap-3" style={{ animation: `slide-up 0.4s ease-out ${i * 0.1}s both` }}>
                <div className="flex w-full items-start justify-between">
                  <div className="flex items-start gap-2">
                    {r.leading}
                    <div className="flex w-[180px] flex-col gap-[2px]">
                      <p className="text-body2 font-medium text-strong">{r.name}</p>
                      <p className="text-[12px] leading-4 whitespace-nowrap text-soft">{r.sub}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-[2px] whitespace-nowrap">
                    <p className="text-body2 font-medium text-strong">{r.amount}</p>
                    <p className="text-[12px] leading-4 text-muted">{r.pct}</p>
                  </div>
                </div>
                {i < rows.length - 1 && <SubtleDivider />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Screen>
  )
}
