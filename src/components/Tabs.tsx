type Props<T extends string> = {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  className?: string
}

/** Molecule · Tabs: selector segmentado compuesto de ButtonTab (size s). */
export function Tabs<T extends string>({ options, value, onChange, className = 'w-full' }: Props<T>) {
  return (
    <div role="tablist" className={`flex items-center gap-2 rounded-[12px] bg-[#4c556e4d] p-1 ${className}`}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`flex h-8 min-w-px flex-1 items-center justify-center gap-[10px] rounded-md px-2 text-[12px] leading-4 whitespace-nowrap text-title transition-colors ${
              active ? 'bg-[#087261] font-medium' : 'font-normal'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
