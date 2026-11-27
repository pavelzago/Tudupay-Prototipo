import { useNavigate } from 'react-router-dom'
import { BottomSheet } from '../../components/BottomSheet'
import { ListItem } from '../../components/ListItem'
import { Icon } from '../../components/MaskIcon'
import handCoins from '../../assets/icons/hand-coins-group.svg'
import qr from '../../assets/icons/qr.svg'
import p2p from '../../assets/icons/p2p-light.svg'
import ticket from '../../assets/icons/ticket.svg'

function HandCoinsIcon() {
  return (
    <span className="relative size-6 shrink-0 overflow-clip">
      <span className="absolute inset-[12.5%_8.33%]">
        <span className="absolute inset-[-4.17%_-3.75%]">
          <img alt="" className="block size-full max-w-none" src={handCoins} />
        </span>
      </span>
    </span>
  )
}

/** Figma: Depósito | Cop › Depósito | Mobile (hoja inferior sobre el Home). */
export function DepositSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="flex w-full flex-col items-start gap-2">
        <p className="w-full text-body2 font-semibold text-title">Depósito</p>
        <p className="w-full text-[12px] leading-4 text-body">Elige cómo quieres agregar dinero a tu cuenta</p>
      </div>
      <div className="flex w-full flex-col items-start gap-3">
        <ListItem leading={<HandCoinsIcon />} title="Depósito cripto" subtitle="Recibe criptomonedas desde otra billetera" onClick={() => navigate('/depositar/cripto')} />
        <ListItem leading={<Icon src={qr} />} title="Recibir dinero" subtitle="Comparte tu QR para recibir dinero al instante." onClick={() => navigate('/depositar/qr')} />
        <ListItem leading={<Icon src={p2p} />} title="Comercio P2P" subtitle="Transfiere desde tu banco y recibe el saldo en tu cuenta Tudupay." onClick={() => navigate('/depositar/p2p')} />
        <ListItem leading={<Icon src={ticket} />} title="Nota de retiro" subtitle="Ingresa la nota de retiro generada por tu casa de apuestas." divider={false} onClick={() => navigate('/depositar/nota')} />
      </div>
    </BottomSheet>
  )
}
