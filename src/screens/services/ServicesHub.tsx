import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { MerchantHeader } from '../../components/MerchantHeader'
import { MenuMobile } from '../../components/MenuMobile'
import { Icon } from '../../components/MaskIcon'
import chevron from '../../assets/icons/chevron-right-white.svg'

const BankIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[21px]" fill="#F5F8FF" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.5 10H4.5V17H6.5V10ZM12.5 10H10.5V17H12.5V10ZM21 19H2V21H21V19ZM18.5 10H16.5V17H18.5V10ZM11.5 3.26L16.71 6H6.29L11.5 3.26ZM11.5 1L2 6V8H21V6L11.5 1Z" />
  </svg>
)

const TicketIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[21px]" fill="#F5F8FF" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M2 6.75C2 6.02065 2.28973 5.32118 2.80546 4.80546C3.32118 4.28973 4.02065 4 4.75 4H19.25C19.9793 4 20.6788 4.28973 21.1945 4.80546C21.7103 5.32118 22 6.02065 22 6.75V10H21.25C20.7859 10 20.3408 10.1844 20.0126 10.5126C19.6844 10.8408 19.5 11.2859 19.5 11.75C19.5 12.2141 19.6844 12.6592 20.0126 12.9874C20.3408 13.3156 20.7859 13.5 21.25 13.5H22V17.25C22 17.6111 21.9289 17.9687 21.7907 18.3024C21.6525 18.636 21.4499 18.9392 21.1945 19.1945C20.9392 19.4499 20.636 19.6525 20.3024 19.7907C19.9687 19.9289 19.6111 20 19.25 20H4.75C4.38886 20 4.03127 19.9289 3.69762 19.7907C3.36398 19.6525 3.06082 19.4499 2.80546 19.1945C2.5501 18.9392 2.34753 18.636 2.20933 18.3024C2.07113 17.9687 2 17.6111 2 17.25V13.5H2.75C3.21413 13.5 3.65925 13.3156 3.98744 12.9874C4.31563 12.6592 4.5 12.2141 4.5 11.75C4.5 11.2859 4.31563 10.8408 3.98744 10.5126C3.65925 10.1844 3.21413 10 2.75 10H2V6.75ZM4.75 5.5C4.06 5.5 3.5 6.06 3.5 6.75V8.587C4.21108 8.75687 4.84418 9.16139 5.29711 9.73527C5.75005 10.3091 5.9964 11.0189 5.9964 11.75C5.9964 12.4811 5.75005 13.1909 5.29711 13.7647C4.84418 14.3386 4.21108 14.7431 3.5 14.913V17.25C3.5 17.94 4.06 18.5 4.75 18.5H14.5V16.5H16V18.5H19.25C19.94 18.5 20.5 17.94 20.5 17.25V14.913C19.7889 14.7431 19.1558 14.3386 18.7029 13.7647C18.25 13.1909 18.0036 12.4811 18.0036 11.75C18.0036 11.0189 18.25 10.3091 18.7029 9.73527C19.1558 9.16139 19.7889 8.75687 20.5 8.587V6.75C20.5 6.06 19.94 5.5 19.25 5.5H16V8.015H14.5V5.5H4.75ZM14.5 9.5V11.5H16V9.5H14.5ZM14.5 15V13H16V15H14.5Z" />
  </svg>
)

function ServiceCard({ title, sub, onClick, icon }: { title: string; sub: string; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-2 rounded-[8px] bg-[rgba(76,85,110,0.3)] px-4 py-3 text-left active:bg-[rgba(76,85,110,0.45)]">
      <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-[rgba(14,181,153,0.4)]">
        {icon}
      </span>
      <span className="flex min-w-px flex-1 flex-col items-start gap-[2px]">
        <span className="text-[14px] leading-[21px] text-[#edf2fd]">{title}</span>
        <span className="text-[12px] leading-4 text-muted">{sub}</span>
      </span>
      <Icon src={chevron} className="size-6" />
    </button>
  )
}

/** Servicios · Figma node 3210:61877 */
export default function ServicesHub() {
  const navigate = useNavigate()
  return (
    <Screen glow={false} layout="fixed">
      <div className="flex h-full flex-col">
        <MerchantHeader />
        <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
          <div className="mx-6 mt-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="text-[18px] leading-6 font-medium text-title">Servicios</p>
              <p className="text-[14px] leading-[21px] text-title">Paga y cobra con tu saldo Tudupay sin salir de la app.</p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-[14px] leading-[21px] text-body">Casas de apuestas</p>
              <ServiceCard
                title="Recargar casa de apuestas"
                sub="Recarga tu cuenta con el saldo de tu billetera."
                onClick={() => navigate('/servicios/recargar')}
                icon={<BankIcon />}
              />
              <ServiceCard
                title="Cobrar premio"
                sub="Canjea tu nota de retiro y recibe tu dinero."
                onClick={() => navigate('/servicios/cobrar')}
                icon={<TicketIcon />}
              />
            </div>
          </div>
        </div>
        <MenuMobile />
      </div>
    </Screen>
  )
}
