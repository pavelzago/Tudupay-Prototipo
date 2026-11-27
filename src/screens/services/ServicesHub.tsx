import { useNavigate } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { HeaderMobile } from '../../components/HeaderMobile'
import { MenuMobile } from '../../components/MenuMobile'
import { Icon } from '../../components/MaskIcon'
import { HOUSES, HouseLogo } from '../../components/ServiceBits'
import chevron from '../../assets/icons/chevron-right-white.svg'
import ticket from '../../assets/icons/ticket.svg'

function ServiceCard({ title, sub, onClick, leading }: { title: string; sub: string; onClick: () => void; leading: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-[8px] bg-[#4c556e33] p-4 text-left active:bg-[#4c556e4d]">
      {leading}
      <span className="flex min-w-px flex-1 flex-col items-start gap-1">
        <span className="text-body2 font-medium text-strong">{title}</span>
        <span className="text-[12px] leading-4 text-body">{sub}</span>
      </span>
      <Icon src={chevron} />
    </button>
  )
}

/**
 * Servicios (pestaña del menú inferior). No hay un frame mobile de esta portada en el Figma;
 * se arma con HeaderMobile, tarjetas del design system y MenuMobile para dar acceso a los dos flujos que sí existen.
 */
export default function ServicesHub() {
  const navigate = useNavigate()
  return (
    <Screen glow={false}>
      <div className="flex min-h-[874px] flex-col pb-4">
        <HeaderMobile />
        <div className="mx-6 mt-6 flex flex-col items-start gap-2">
          <p className="text-[18px] leading-6 font-medium text-title">Servicios</p>
          <p className="text-body2 text-body">Recarga tus casas de apuestas y cobra tus premios desde tu billetera Tudupay.</p>
        </div>
        <div className="mx-6 mt-6 flex flex-col gap-3">
          <ServiceCard
            title="Recargar casa de apuestas"
            sub="Usa tu saldo USDT o en pesos para recargar al instante."
            onClick={() => navigate('/servicios/recargar')}
            leading={
              <span className="flex -space-x-2">
                {HOUSES.map((h) => (
                  <span key={h.id} className="rounded-[6px] ring-2 ring-bg-up">
                    <HouseLogo house={h} size={24} />
                  </span>
                ))}
              </span>
            }
          />
          <ServiceCard
            title="Cobrar premio"
            sub="Cobra la nota de retiro de tu casa de apuestas en USDT o en tu banco."
            onClick={() => navigate('/servicios/cobrar')}
            leading={
              <span className="flex size-10 items-center justify-center rounded-[8px] bg-[#0eb5994d]">
                <Icon src={ticket} />
              </span>
            }
          />
        </div>
        <MenuMobile />
      </div>
    </Screen>
  )
}
