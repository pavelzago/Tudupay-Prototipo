import usdt from '../assets/coins/usdt.webp'
import btc from '../assets/coins/btc.webp'
import usdc from '../assets/coins/usdc.webp'
import eth from '../assets/coins/eth.webp'
import type { Asset } from '../components/AssetCard'

/** Datos de ejemplo tomados del diseño. */
export const ASSETS: Asset[] = [
  { symbol: 'USDT', logo: usdt, usd: '129,90 USD', value: '$ 129,90', change: '+0,01%', up: true },
  { symbol: 'BTC', logo: btc, usd: '0,00 USD', value: '$ 0.00', change: '-0,09%', up: false },
  { symbol: 'USDC', logo: usdc, usd: '10,78 USD', value: '$ 10,78', change: '+0,01%', up: true },
  { symbol: 'Ethereum', logo: eth, usd: '0,00 USD', value: '$ 0,00', change: '+0,01%', up: true },
]

export const COIN_LOGOS = { usdt, btc, usdc, eth }
