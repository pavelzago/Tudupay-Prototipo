import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen } from '../../components/Screen'
import { ScreenHeader } from '../../components/ScreenHeader'
import { ListItem } from '../../components/ListItem'
import { Icon } from '../../components/MaskIcon'
import { useToast } from '../../components/Toast'
import { COINS, NETWORKS, DEPOSIT_ADDRESS, coinById, networkById } from '../../lib/crypto'
import search from '../../assets/icons/search.svg'
import qr from '../../assets/deposit/qr.webp'
import copy from '../../assets/icons/copy.svg'
import download from '../../assets/icons/download.svg'
import share from '../../assets/icons/share.svg'
import chevron from '../../assets/icons/chevron-right-white.svg'

function Logo({ src }: { src: string }) {
  return (
    <span className="relative size-6 shrink-0">
      <img alt="" className="absolute inset-0 size-full max-w-none object-cover" src={src} />
    </span>
  )
}

/** Figma: Depositar cripto | Selecciona una moneda | Mobile */
export function SelectCoin({
  title = 'Selecciona una moneda',
  base = '/depositar/cripto',
  back = '/home/depositar',
}: {
  title?: string
  base?: string
  back?: string
}) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const list = COINS.filter((c) => `${c.symbol} ${c.name}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Screen glow={false}>
      <div className="min-h-[874px] px-6 pt-8">
        <ScreenHeader title={title} onBack={() => navigate(back)} />
        <label className="mt-6 flex w-full items-center justify-between rounded-[8px] border border-transparent bg-[#4c556e33] px-[13px] py-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar moneda"
            className="min-w-px flex-1 bg-transparent text-body2 text-body outline-none placeholder:text-[#656d81]"
          />
          <Icon src={search} />
        </label>
        <div className="mt-[22px] flex w-full flex-col items-start gap-3 px-2">
          {list.map((c, i) => (
            <ListItem
              key={c.id}
              leading={<Logo src={c.logo} />}
              title={c.symbol}
              subtitle={c.name}
              divider={i < list.length - 1}
              onClick={() => navigate(`${base}/${c.id}`)}
            />
          ))}
          {list.length === 0 && <p className="py-3 text-body2 text-soft">No encontramos esa moneda.</p>}
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Depositar cripto | Elige la red | Mobile */
export function SelectNetwork() {
  const navigate = useNavigate()
  const { coin } = useParams()
  const c = coinById(coin)
  return (
    <Screen glow={false}>
      <div className="min-h-[874px] px-6 pt-8">
        <ScreenHeader title="Elige la red" onBack={() => navigate('/depositar/cripto')} />
        <p className="mt-6 w-full text-body2 text-body">
          Solo se muestran las redes compatibles con Tudupay. Si realizas el depósito desde una red diferente,{' '}
          <span className="font-semibold">podrías perder tus activos.</span>
        </p>
        <div className="mt-6 flex w-full flex-col items-start gap-3">
          {NETWORKS.map((n, i) => (
            <button
              key={n.id}
              type="button"
              onClick={() => navigate(`/depositar/cripto/${c.id}/${n.id}`)}
              className="relative flex w-full items-center gap-2 py-3 text-left active:opacity-80"
            >
              <Logo src={n.logo} />
              <div className="flex min-w-px flex-1 flex-col items-start gap-1">
                <p className="w-full text-body2 text-strong">{n.name}</p>
                <p className="w-full text-[12px] leading-4 text-body">{`Depósito minimo > ${n.min} ${c.symbol}`}</p>
                <p className="w-full text-[12px] leading-4 text-body">Llegada estimada: 1 Confirmación</p>
              </div>
              <Icon src={chevron} />
              {i < NETWORKS.length - 1 && <div className="absolute right-0 bottom-0 left-0 h-px bg-divider" />}
            </button>
          ))}
        </div>
      </div>
    </Screen>
  )
}

/** Figma: Depositar cripto | Depositar USDT | Mobile */
export function DepositAddress() {
  const navigate = useNavigate()
  const { coin, network } = useParams()
  const c = coinById(coin)
  const n = networkById(network)
  const toast = useToast()

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(DEPOSIT_ADDRESS)
    } catch {
      /* el portapapeles puede no estar disponible fuera de https */
    }
    toast.show('Dirección copiada')
  }

  async function onShare() {
    const data = { title: `Depositar ${c.symbol}`, text: `Mi dirección ${n.name}: ${DEPOSIT_ADDRESS}` }
    if (navigator.share) {
      try {
        await navigator.share(data)
        return
      } catch {
        return
      }
    }
    onCopy()
  }

  return (
    <Screen glow={false}>
      <div className="relative flex min-h-[874px] flex-col px-6 pt-8 pb-6">
        <ScreenHeader title={`Depositar ${c.symbol}`} onBack={() => navigate(`/depositar/cripto/${c.id}`)} />

        <button
          type="button"
          onClick={() => navigate(`/depositar/cripto/${c.id}`)}
          className="mt-6 flex w-full flex-col items-start overflow-clip rounded-[8px] bg-[#4c556e1a] px-4 py-3 text-left"
        >
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo src={n.logo} />
              <div className="flex w-[208px] flex-col items-start gap-1 whitespace-nowrap">
                <p className="text-body2 text-strong">{n.name}</p>
                <p className="text-[12px] leading-4 text-body">{`Depósito minimo > ${n.min} ${c.symbol}`}</p>
              </div>
            </div>
            <Icon src={chevron} />
          </div>
        </button>

        <div className="relative mt-6 h-[372px] w-full rounded-[8px] bg-[#4c556e1a]">
          <div className="absolute top-6 left-[52px] size-[250px] -scale-x-100">
            <img alt={`Código QR de la dirección ${n.name}`} className="absolute inset-0 size-full max-w-none object-cover" src={qr} />
          </div>
          <div className="absolute top-[281px] left-6 flex w-[306px] items-center justify-between">
            <div className="flex w-[246px] flex-col items-start gap-2">
              <p className="w-full text-[12px] leading-4 text-body">Dirección de depósito</p>
              <p className="w-full text-body2 break-all text-strong">{DEPOSIT_ADDRESS}</p>
            </div>
            <button type="button" aria-label="Copiar dirección" onClick={onCopy} className="active:opacity-70">
              <Icon src={copy} />
            </button>
          </div>
        </div>

        <div className="mt-auto flex w-full items-center gap-3">
          <a
            href={qr}
            download={`tudupay-${c.id}-${n.id}.webp`}
            className="flex min-h-12 min-w-px flex-1 items-center justify-center gap-[10px] rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:bg-white/10"
          >
            <Icon src={download} />
            Descargar
          </a>
          <button
            type="button"
            onClick={onShare}
            className="flex min-h-12 min-w-px flex-1 items-center justify-center gap-[10px] rounded-md border-[1.5px] border-[#2c2f3a4d] bg-white/5 px-4 py-2 text-body2 font-medium whitespace-nowrap text-primary active:bg-white/10"
          >
            <Icon src={share} />
            Compartir
          </button>
        </div>
      </div>
      {toast.node}
    </Screen>
  )
}
