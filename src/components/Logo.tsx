import logo from '../assets/brand/logo.svg'

export function Logo({ className = 'h-[54px] w-[173px]' }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <img alt="TuduPay" className="absolute inset-0 block size-full max-w-none" src={logo} />
    </div>
  )
}
