export type Asset = { symbol: string; logo: string; usd: string; value: string; change: string; up: boolean }

/** Tarjeta de activo (Mis activos): fondo Card/Background, borde Card/Border. */
export function AssetCard({ a, onClick }: { a: Asset; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full flex-col items-start overflow-clip rounded-[8px] border border-[#11479266] bg-[#11479226] p-3 text-left active:bg-[#11479240]"
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative size-8 shrink-0">
            <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={a.logo} />
          </span>
          <div className="flex w-[72px] flex-col items-start">
            <p className="w-full text-body2 font-medium text-title">{a.symbol}</p>
            <p className="w-full text-caption text-soft">{a.usd}</p>
          </div>
        </div>
        <div className="flex w-[72px] flex-col items-end justify-center whitespace-nowrap">
          <p className="text-body2 font-medium text-title">{a.value}</p>
          <p className={`text-center text-caption ${a.up ? 'text-success' : 'text-danger'}`}>{a.change}</p>
        </div>
      </div>
    </button>
  )
}
