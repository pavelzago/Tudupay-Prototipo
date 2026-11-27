import { Icon } from './MaskIcon'

/** Button Set alone (size s): acción circular de 56px con etiqueta de 12px. */
export function ActionButton({
  icon,
  label,
  main,
  onClick,
}: {
  icon: string | React.ReactNode
  label: string
  main?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" onClick={onClick} className="flex w-14 flex-col items-start gap-1">
      <span
        className={`flex h-14 w-full items-center justify-center rounded-[50px] transition-transform active:scale-95 ${
          main ? 'set-main bg-[#0eb59966]' : 'bg-[#4c556e4d]'
        }`}
      >
        {typeof icon === 'string' ? <Icon src={icon} /> : icon}
      </span>
      <span className={`w-full text-center text-[12px] leading-4 ${main ? 'text-primary' : 'text-body'}`}>{label}</span>
    </button>
  )
}
