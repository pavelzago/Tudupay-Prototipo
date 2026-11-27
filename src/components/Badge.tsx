/** Badge (size s): etiqueta de filtro en forma de píldora. */
export function Badge({ active, children, onClick }: { active?: boolean; children: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center justify-center rounded-[16px] border px-4 py-[2px] text-center text-[12px] leading-4 whitespace-nowrap text-title ${
        active ? 'border-[#0eb5991a] bg-[#0eb5994d]' : 'border-[#4c556e4d] bg-[#4c556e33]'
      }`}
    >
      {children}
    </button>
  )
}
