/**
 * Pinta un ícono SVG descargado de Figma usando su silueta como máscara,
 * para poder cambiarle el color según el estado (p. ej. ítem activo del menú).
 */
export function MaskIcon({ src, className = 'size-6', color = 'currentColor' }: { src: string; className?: string; color?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 ${className}`}
      style={{
        backgroundColor: color,
        maskImage: `url("${src}")`,
        WebkitMaskImage: `url("${src}")`,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }}
    />
  )
}

/** Ícono estático: respeta el SVG tal como viene de Figma. */
export function Icon({ src, className = 'size-6' }: { src: string; className?: string }) {
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <img alt="" className="absolute inset-0 block size-full max-w-none" src={src} />
    </span>
  )
}
