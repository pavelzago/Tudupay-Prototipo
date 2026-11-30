import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { TitleHeader } from '../../components/TitleHeader'
import { Badge } from '../../components/Badge'
import { Tabs } from '../../components/Tabs'
import { HOUSES, HouseLogo } from '../../components/ServiceBits'
import usdt from '../../assets/coins/usdt.webp'
import btc from '../../assets/coins/btc.webp'
import usdc from '../../assets/coins/usdc.webp'

type Period = 'Hoy' | '7D' | '30D' | 'Todo'

// Altura de barras por hora (0–23). Pico entre las 19–23h.
const BASE_BARS = [5, 4, 3, 3, 4, 7, 14, 20, 28, 33, 30, 35, 31, 29, 38, 44, 50, 60, 76, 86, 80, 70, 54, 38]

const PERIODS: Record<Period, { total: string; orders: string; peak: string; bars: number[]; disc: string; noresp: string; discAmt: string; norespAmt: string }> = {
  Hoy:  { total: '$45,30',    orders: '14 de 23',    peak: 'entre las 7:00 pm y la medianoche', bars: BASE_BARS,                            disc: '15', noresp: '9',  discAmt: '$35,30', norespAmt: '$15,30' },
  '7D': { total: '$198,50',   orders: '67 de 112',   peak: 'entre las 6:00 pm y las 11:00 pm',  bars: BASE_BARS.map(h => Math.round(h*1.4)), disc: '58', noresp: '42', discAmt: '$142,10', norespAmt: '$56,40' },
  '30D':{ total: '$840,20',   orders: '234 de 389',  peak: 'entre las 7:00 pm y la 1:00 am',   bars: BASE_BARS.map(h => Math.round(h*2.0)), disc: '187', noresp: '141', discAmt: '$610,00', norespAmt: '$230,20' },
  Todo: { total: '$2.340,00', orders: '891 de 1.423',peak: 'entre las 6:00 pm y la medianoche', bars: BASE_BARS.map(h => Math.round(h*3.0)), disc: '703', noresp: '521', discAmt: '$1.750,00', norespAmt: '$590,00' },
}

const BY_HOUSE_LOST = [
  { id: 'mas1x2',  name: 'Mas1×2',  sub: '3 Órdenes', amount: '$15,00', pct: 0.65 },
  { id: 'databet', name: 'Databet', sub: '2 Órdenes', amount: '$8,50',  pct: 0.40 },
  { id: 'bet365',  name: 'Bet365',  sub: '2 Órdenes', amount: '$3,10',  pct: 0.25 },
]

const BY_COIN_LOST = [
  { logo: usdt, name: 'USDT', sub: '5 órdenes · ≈ 24,50 USDT', amount: '$24,50', pct: 0.72 },
  { logo: btc,  name: 'BTC',  sub: '2 órdenes · ≈ 0,00085 BTC', amount: '$14,00', pct: 0.45 },
  { logo: usdc, name: 'USDC', sub: '1 orden · ≈ 6,80 USDC',    amount: '$6,80',  pct: 0.28 },
]

/** Figma: Comisiones perdidas (node 3210:53849) */
export default function LostCommissions() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<Period>('7D')
  const [tab, setTab] = useState<'casa' | 'moneda'>('casa')
  const [sel, setSel] = useState<number | null>(null)
  const p = PERIODS[period]
  const maxBar = Math.max(...p.bars)
  const selectedBar = sel ?? p.bars.indexOf(maxBar)

  const rows =
    tab === 'casa'
      ? BY_HOUSE_LOST.map((r) => ({ ...r, leading: <HouseLogo house={HOUSES.find((h) => h.id === r.id)!} size={40} /> }))
      : BY_COIN_LOST.map((r) => ({ ...r, leading: <img alt="" src={r.logo} className="size-10 shrink-0 rounded-full object-cover" /> }))

  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        {/* Header fijo */}
        <div className="shrink-0 px-6 pt-8">
          <TitleHeader title="Comisiones perdidas" subtitle="Revisa las comisiones que pudiste ganar" onBack={() => navigate(-1)} />
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] px-6 pb-8">
          {/* Badges de período */}
          <div className="mt-6 flex items-center gap-1">
            {(['Hoy', '7D', '30D', 'Todo'] as Period[]).map((k) => (
              <span key={k} className={k === 'Todo' ? '' : '[&>button]:w-[68px]'}>
                <Badge
                  size="m"
                  active={period === k}
                  onClick={() => { setPeriod(k); setSel(null) }}
                >
                  {k}
                </Badge>
              </span>
            ))}
          </div>

          {/* Tarjeta del gráfico */}
          <div className="mt-4 overflow-clip rounded-[12px] border border-[#4c556e66] bg-[#4c556e33] px-[15px] pt-[15px] pb-4">
            <p className="text-body2 text-muted">Órdenes perdidas</p>
            <p key={period} className="mt-2 text-h5 font-medium text-white animate-[count-enter_0.5s_ease-out_both]">{p.total}</p>
            <p key={period + 's'} className="mt-[6px] text-[12px] leading-4 text-soft animate-[fade-in_0.6s_ease-out_0.1s_both]">
              {p.orders} {p.peak}
            </p>

            {/* Barras por hora */}
            <div className="mt-[18px] flex flex-col gap-1">
              <div key={period} className="flex h-[80px] w-full items-end gap-[2.5px]">
                {p.bars.map((h, i) => {
                  const height = Math.max(4, Math.round((h / maxBar) * 80))
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`${i}h`}
                      onClick={() => setSel(i)}
                      className={`min-w-px flex-1 origin-bottom rounded-[2px] transition-colors animate-[bar-grow_0.4s_ease-out_both] ${
                        i === selectedBar ? 'bg-[#b07878]' : 'bg-[#4c556e80]'
                      }`}
                      style={{ height, animationDelay: `${i * 0.018}s` }}
                    />
                  )
                })}
              </div>
              {/* Etiquetas de hora */}
              <div className="relative h-4 w-full">
                {([0, 6, 12, 18, 23] as const).map((h) => (
                  <span
                    key={h}
                    className="absolute text-[10px] leading-4 text-soft"
                    style={{
                      left: `${(h / 23) * 100}%`,
                      transform: h === 23 ? 'translateX(-100%)' : h === 0 ? 'translateX(0)' : 'translateX(-50%)',
                    }}
                  >
                    {h}h
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Tarjetas de razón */}
          <div className="mt-4 flex gap-3">
            <div className="flex flex-1 flex-col gap-[6px] rounded-[8px] border border-[#4c556e66] bg-[#4c556e1a] px-3 py-3 animate-[slide-up_0.4s_ease-out_0.1s_both]">
              <p className="text-[11px] leading-4 text-soft">Estabas desconectado</p>
              <p key={period + 'd'} className="text-[22px] leading-7 font-semibold text-title animate-[count-enter_0.4s_ease-out_both]">{p.disc}</p>
              <p key={period + 'da'} className="text-body2 font-medium text-[#b07878] animate-[count-enter_0.4s_ease-out_both]">{p.discAmt}</p>
            </div>
            <div className="flex flex-1 flex-col gap-[6px] rounded-[8px] border border-[#4c556e66] bg-[#4c556e1a] px-3 py-3 animate-[slide-up_0.4s_ease-out_0.18s_both]">
              <p className="text-[11px] leading-4 text-soft">No respondiste a tiempo</p>
              <p key={period + 'n'} className="text-[22px] leading-7 font-semibold text-title animate-[count-enter_0.4s_ease-out_both]">{p.noresp}</p>
              <p key={period + 'na'} className="text-body2 font-medium text-[#b07878] animate-[count-enter_0.4s_ease-out_both]">{p.norespAmt}</p>
            </div>
          </div>

          {/* Tabs por casa / por moneda */}
          <div className="mt-6">
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { value: 'casa',   label: 'Por casa de apuestas' },
                { value: 'moneda', label: 'Por moneda'           },
              ]}
            />
          </div>

          {/* Lista con barras de progreso rojas */}
          <div key={tab} className="mt-6 flex flex-col gap-5">
            {rows.map((r, i) => (
              <div key={r.name} className="flex flex-col gap-3" style={{ animation: `slide-up 0.4s ease-out ${i * 0.09}s both` }}>
                <div className="flex w-full items-center gap-3">
                  {r.leading}
                  <div className="flex flex-1 flex-col gap-[3px]">
                    <div className="flex items-center justify-between">
                      <p className="text-body2 font-medium text-strong">{r.name}</p>
                      <p className="text-body2 font-medium text-[#b07878]">{r.amount}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[12px] leading-4 text-soft">{r.sub}</p>
                    </div>
                    {/* Barra de progreso roja */}
                    <div className="mt-[4px] h-[3px] w-full overflow-hidden rounded-full bg-[#4c556e33]">
                      <div
                        className="h-full rounded-full bg-[#b07878]"
                        style={{ width: `${r.pct * 100}%`, animation: 'bar-grow 0.5s ease-out both', animationDelay: `${i * 0.1 + 0.2}s` }}
                      />
                    </div>
                  </div>
                </div>
                {i < rows.length - 1 && <div className="h-px w-full bg-[#4c556e33]" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Screen>
  )
}
