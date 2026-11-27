import line from '../assets/brand/divider-line.svg'

function Line() {
  return (
    <div className="relative h-0 min-w-px flex-1">
      <div className="absolute inset-[-1px_0_0_0]">
        <img alt="" className="block size-full max-w-none" src={line} />
      </div>
    </div>
  )
}

/** Divider horizontal con texto opcional al centro. */
export function Divider({ text }: { text?: string }) {
  return (
    <div className="flex w-full items-center gap-2">
      <Line />
      {text && <p className="text-body2 font-medium whitespace-nowrap text-muted">{text}</p>}
      {text && <Line />}
    </div>
  )
}
