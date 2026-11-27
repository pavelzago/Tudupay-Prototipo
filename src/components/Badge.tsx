/** Badge: etiqueta de filtro en forma de píldora. Size s = 12px, m = 14px. */
export function Badge({
  active,
  children,
  onClick,
  size = 's',
}: {
  active?: boolean
  children: string
  onClick?: () => void
  size?: 's' | 'm'
}) {
  const text = size === 'm' ? 'text-body2' : 'text-[12px] leading-4'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center justify-center rounded-[16px] border px-4 py-[2px] text-center whitespace-nowrap text-title ${text} ${
        active ? 'badge-active border-[#0eb5991a] bg-[#0eb5994d]' : 'border-[#4c556e4d] bg-[#4c556e33]'
      }`}
    >
      {children}
    </button>
  )
}
