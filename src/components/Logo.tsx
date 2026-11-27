import logo from '../assets/brand/logo.svg'

export function Logo({ className = 'h-[54px] w-[173px]' }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span
        role="img"
        aria-label="TuduPay"
        className="absolute inset-0 block bg-logo"
        style={{ maskImage: `url("${logo}")`, WebkitMaskImage: `url("${logo}")`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }}
      />
    </div>
  )
}
