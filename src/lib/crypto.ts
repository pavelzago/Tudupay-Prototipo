import usdt from '../assets/coins/usdt-sm.png'
import cop from '../assets/coins/cop.png'
import btc from '../assets/coins/btc.webp'
import eth from '../assets/coins/eth.webp'
import tron from '../assets/networks/tron.png'
import polygon from '../assets/networks/polygon.png'
import solana from '../assets/networks/solana.webp'
import algorand from '../assets/networks/algorand.webp'

export type Coin = { id: string; symbol: string; name: string; logo: string }
export type Network = { id: string; name: string; logo: string; min: string }

export const COINS: Coin[] = [
  { id: 'usdt', symbol: 'USDT', name: 'TetherUS', logo: usdt },
  { id: 'cop', symbol: 'COP', name: 'Pesos colombianos', logo: cop },
  { id: 'btc', symbol: 'BTC', name: 'Bitcoin', logo: btc },
  { id: 'eth', symbol: 'ETH', name: 'Ethereum', logo: eth },
]

export const NETWORKS: Network[] = [
  { id: 'trc20', name: 'Tron (TRC20)', logo: tron, min: '100.00' },
  { id: 'polygon', name: 'Polygon', logo: polygon, min: '0.1' },
]

/** Redes disponibles para enviar (lista desplegable de Enviar cripto). */
export const SEND_NETWORKS: Network[] = [
  { id: 'trc20', name: 'Tron (TRC20)', logo: tron, min: '1' },
  { id: 'solana', name: 'Solana', logo: solana, min: '1' },
  { id: 'algorand', name: 'Algorand', logo: algorand, min: '1' },
  { id: 'polygon', name: 'Polygon', logo: polygon, min: '0.1' },
]

/** Saldo simulado disponible para enviar. */
export const AVAILABLE = 30
export const NETWORK_FEE = 1

export const DEPOSIT_ADDRESS = 'TXuD8xefd8qg29yvs4PK8nu1wJspAXkPFc'

export const coinById = (id?: string) => COINS.find((c) => c.id === id) ?? COINS[0]
export const networkById = (id?: string) => NETWORKS.find((n) => n.id === id) ?? NETWORKS[0]
