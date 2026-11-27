/**
 * Órdenes P2P del comerciante (datos de demo tomados del Figma, sección "Órdenes").
 * kind: venta = Depósito • Venta (recibe fiat, libera USDT) · compra = Retiro • Compra (paga fiat, recibe USDT)
 *       recarga = Recarga a Mas1×2 (recibe fiat del apostador) · retiro = Retiro de Mas1×2 (paga al apostador)
 */
export type OrderKind = 'venta' | 'compra' | 'recarga' | 'retiro'
export type OrderStatus = 'turno' | 'espera' | 'disputa' | 'completada' | 'cancelada' | 'expirada' | 'perdida' | 'oculta' | 'disponible'
/** Etapa del detalle: esperando / verificar (recibe) · transferir / validando (paga) · hecho */
export type OrderStage = 'esperando' | 'verificar' | 'transferir' | 'validando' | 'hecho'

export type Order = {
  id: string
  kind: OrderKind
  code: string
  amount: string
  approx: string
  commission: string
  bank: string
  house?: boolean
  status: OrderStatus
  note?: string
  time: string
  /** Contraparte (@usuario) */
  party: string
  /** Etapa inicial al abrir el detalle */
  stage?: OrderStage
}

export const receives = (k: OrderKind) => k === 'venta' || k === 'recarga'

export const KIND_TAG: Record<OrderKind, { label: string; bg: string; fg: string }> = {
  venta: { label: 'Depósito • Venta', bg: 'bg-[#cef3d73b]', fg: 'text-[#90e0a5]' },
  compra: { label: 'Retiro • Compra', bg: 'bg-[#9e72cd59]', fg: 'text-[#f0e2ff]' },
  recarga: { label: 'Recarga', bg: 'bg-[#ff9b773b]', fg: 'text-[#fabf98]' },
  retiro: { label: 'Retiro', bg: 'bg-[#77fdff3b]', fg: 'text-[#98faeb]' },
}

export const KIND_TITLE: Record<OrderKind, string> = {
  venta: 'Depósito • Venta',
  compra: 'Retiro • Compra',
  recarga: 'Recarga a Mas1×2',
  retiro: 'Retiro de Mas1×2',
}

export const ORDERS: Order[] = [
  // En curso
  { id: '42011', kind: 'venta', code: '42011', amount: '250 USDT', approx: '≈ 250 USD', commission: '+ 1.25 USDT Com.', bank: 'pichincha', status: 'turno', note: 'Verifica el pago recibido', time: 'Hace 3 min', party: '@Carla_V', stage: 'verificar' },
  { id: '42454', kind: 'compra', code: '42454', amount: '250 USDT', approx: '≈ 250 USD', commission: '+ 1.25 USDT Com.', bank: 'pichincha', status: 'turno', note: 'Realiza el pago al vendedor', time: 'Hace 3 min', party: '@Carla_V', stage: 'transferir' },
  { id: '42315', kind: 'recarga', code: '42315', amount: '250 USDT', approx: '≈ 250 USD', commission: '+ 1.25 USDT Com.', bank: 'guayaquil', house: true, status: 'espera', note: '@garcia debe enviarte $1,011.30', time: 'Hace 3 min', party: '@juan', stage: 'esperando' },
  { id: '42712', kind: 'retiro', code: '42712', amount: '250 USDT', approx: '≈ 250 USD', commission: '+ 1.25 USDT Com.', bank: 'pichincha', house: true, status: 'espera', note: '@rmontes debe enviarte $1,011.30', time: 'Hace 3 min', party: '@pepe', stage: 'validando' },
  { id: '42711', kind: 'retiro', code: '42711', amount: '250 USDT', approx: '≈ 250 USD', commission: '+ 1.25 USDT Com.', bank: 'pichincha', house: true, status: 'disputa', time: 'Hace 3 min', party: '@pepe' },
  // Historial
  { id: 'h1', kind: 'venta', code: '42011', amount: '500 USDT', approx: '≈ 500 USD', commission: '+ 2.5 USDT Com.', bank: 'internacional', status: 'completada', time: 'Hoy 10:42', party: '@Carla_V' },
  { id: 'h2', kind: 'compra', code: '42011', amount: '0.42 ETH', approx: '≈ 1,074.85 USD', commission: '+ 0.0021 ETH Com.', bank: 'guayaquil', status: 'completada', time: 'Ayer 19:05', party: '@Carla_V' },
  { id: 'h3', kind: 'recarga', code: '42011', amount: '50 USD', approx: '≈ 50 USD', commission: '+ 2.00 USD Com.', bank: 'guayaquil', house: true, status: 'completada', time: 'Ayer 19:05', party: '@juan' },
  { id: 'c1', kind: 'venta', code: '42011', amount: '500 USDT', approx: '≈ 500 USD', commission: '+ 2.5 USDT Com.', bank: 'internacional', status: 'cancelada', time: 'Ayer 10:42', party: '@Carla_V' },
  { id: 'c2', kind: 'compra', code: '42011', amount: '0.42 ETH', approx: '≈ 1,074.85 USD', commission: '+ 0.0021 ETH Com.', bank: 'bolivariano', status: 'expirada', time: '05 Oct 2026', party: '@Carla_V' },
  { id: 'p1', kind: 'compra', code: '42011', amount: '0.42 ETH', approx: '≈ 1,074.85 USD', commission: '+ 0.0021 ETH Com.', bank: 'bolivariano', status: 'perdida', note: 'Comisión perdida $ 1.0 USD', time: '05 Oct 2026', party: '@Carla_V' },
  { id: 'p2', kind: 'compra', code: '42011', amount: '0.42 ETH', approx: '≈ 1,074.85 USD', commission: '+ 0.0021 ETH Com.', bank: 'bolivariano', status: 'perdida', note: 'Comisión perdida $ 1.0 USD', time: '05 Oct 2026', party: '@Carla_V' },
  // Disponibles (ocultas o vistas tarde)
  { id: 'a1', kind: 'venta', code: '42011', amount: '500 USDT', approx: '≈ 500 USD', commission: '+ 2.5 USDT Com.', bank: 'internacional', status: 'oculta', time: '10:42 am', party: '@Carla_V', stage: 'esperando' },
  { id: 'a2', kind: 'venta', code: '42011', amount: '500 USDT', approx: '≈ 500 USD', commission: '+ 2.5 USDT Com.', bank: 'internacional', status: 'perdida', time: '10:42 am', party: '@Carla_V', stage: 'esperando' },
]

export const orderById = (id: string) => ORDERS.find((o) => o.id === id)

/** Solicitudes entrantes (hoja "Nueva solicitud" del Home comerciante). Cada una abre una orden existente. */
export type IncomingRequest = {
  kind: OrderKind
  tag: string
  amount: string
  sub: string
  title: string
  desc: string
  bank: string
  rows: [string, string][]
  commissionLabel: string
  commission: string
  orderId: string
}

export const REQUESTS: IncomingRequest[] = [
  { kind: 'recarga', tag: 'Recarga', amount: '120 USD', sub: '120 USDT', title: 'Casa de apuestas Mas1×2', desc: '@juan quiere hacer una recarga', bank: 'internacional', rows: [['Recibirás del apostador', '$120.00 USD'], ['Liberarás a MAS1X2', '$120.00 USD']], commissionLabel: 'Tu comisión', commission: '+ 1,00 USDT', orderId: '42315' },
  { kind: 'retiro', tag: 'Retiro', amount: '250 USD', sub: '250 USDT', title: 'Casa de apuestas Mas1×2', desc: '@pepe quiere retirar saldo', bank: 'pichincha', rows: [['Pagarás al apostador', '$250.00 USD'], ['Recibirás de MAS1X2', '$250.00 USD']], commissionLabel: 'Tu comisión', commission: '+ 1,50 USDT', orderId: '42712' },
  { kind: 'venta', tag: 'Depósito • Venta', amount: '600 USDT', sub: '≈ 600 USD', title: '@Carla_V', desc: 'Quiere comprar USDT', bank: 'internacional', rows: [['Recibirás', '$601.20 USD'], ['Liberarás', '$600.00 USDT']], commissionLabel: 'Ganancia', commission: '+ 1,20 USDT', orderId: '42011' },
  { kind: 'compra', tag: 'Retiro • Compra', amount: '600 USDT', sub: '≈ 600 USD', title: '@Carla_V', desc: 'Quiere vender USDT', bank: 'pichincha', rows: [['Pagarás', '$597.60 USD'], ['Recibirás', '$600.00 USDT']], commissionLabel: 'Tu comisión', commission: '+ 2,40 USDT', orderId: '42454' },
]
