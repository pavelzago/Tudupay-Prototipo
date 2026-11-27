import pichincha from '../assets/banks/pichincha.webp'
import guayaquil from '../assets/banks/guayaquil.webp'
import internacional from '../assets/banks/internacional.webp'
import produbanco from '../assets/banks/produbanco.webp'
import bolivariano from '../assets/banks/bolivariano.webp'

export type Bank = { id: string; name: string; short: string; logo?: string }
export type Account = { id: string; bank: string; holder: string; last4: string; type: 'Ahorros' | 'Corriente' }

export const BANKS: Bank[] = [
  { id: 'pichincha', name: 'Banco Pichincha', short: 'Pichincha', logo: pichincha },
  { id: 'guayaquil', name: 'Banco de Guayaquil', short: 'Guayaquil', logo: guayaquil },
  { id: 'internacional', name: 'Banco Internacional', short: 'Internacional', logo: internacional },
  { id: 'produbanco', name: 'Produbanco', short: 'Produbanco', logo: produbanco },
  { id: 'bolivariano', name: 'Banco Bolivariano', short: 'Bolivariano', logo: bolivariano },
]

export const bankById = (id: string) => BANKS.find((b) => b.id === id) ?? BANKS[0]

export const INITIAL_ACCOUNTS: Account[] = [
  { id: 'a1', bank: 'pichincha', holder: 'Mario Osorio', last4: '2034', type: 'Ahorros' },
  { id: 'a2', bank: 'guayaquil', holder: 'Mario Osorio', last4: '0923', type: 'Ahorros' },
]
