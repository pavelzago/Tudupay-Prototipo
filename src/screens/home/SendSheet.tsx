import { useNavigate } from 'react-router-dom'
import { BottomSheet } from '../../components/BottomSheet'
import { ListItem } from '../../components/ListItem'
import { Icon } from '../../components/MaskIcon'
import coinInsert from '../../assets/icons/coin-insert.svg'
import walletUp from '../../assets/icons/wallet-up.svg'
import walletUpMask from '../../assets/icons/wallet-up-mask.svg'
import p2p from '../../assets/icons/p2p-light.svg'
import qr from '../../assets/icons/qr.svg'

/** reicon:wallet-up: el grupo va recortado por su clip-path, igual que en Figma. */
function WalletUpIcon() {
  return (
    <span className="relative block size-6 shrink-0 overflow-clip">
      <span
        className="absolute inset-[1.02%_1.04%_1.04%_1.04%]"
        style={{
          maskImage: `url("${walletUpMask}")`,
          WebkitMaskImage: `url("${walletUpMask}")`,
          maskPosition: '-0.25px -0.245px',
          WebkitMaskPosition: '-0.25px -0.245px',
          maskSize: '24px 24px',
          WebkitMaskSize: '24px 24px',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
      >
        <img alt="" className="absolute inset-0 block size-full max-w-none" src={walletUp} />
      </span>
    </span>
  )
}

/** Figma: Enviar | Mobile (hoja inferior sobre el Home). */
export function SendSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="flex w-full flex-col items-start gap-2">
        <p className="w-full text-body2 font-semibold text-title">Enviar</p>
        <p className="w-full text-[12px] leading-4 text-body">Elige cómo quieres enviar dinero</p>
      </div>
      <div className="flex w-full flex-col items-start gap-3">
        <ListItem leading={<Icon src={coinInsert} />} title="Enviar cripto" subtitle="Envía criptomonedas a una dirección externa." onClick={() => navigate('/enviar/cripto')} />
        <ListItem leading={<WalletUpIcon />} title="Enviar a otra billetera" subtitle="Envía dinero a otro usuario de Tudupay." onClick={() => navigate('/enviar/billetera')} />
        <ListItem leading={<Icon src={p2p} />} title="Enviar por P2P" subtitle="Transfiere desde tu cuenta Tudupay y recibe el saldo en tu banco." onClick={() => navigate('/enviar/p2p')} />
        <ListItem leading={<Icon src={qr} />} title="Pagar con QR" subtitle="Escanea un código QR para enviar dinero al instante." divider={false} onClick={() => navigate('/enviar/qr')} />
      </div>
    </BottomSheet>
  )
}
