import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { INITIAL_ACCOUNTS, type Account } from './banks'

export type Role = 'usuario' | 'comerciante'

type SessionData = {
  name: string
  email: string
  role: Role
  verified: boolean
  currency: string
  language: 'es' | 'en'
  online: boolean
  theme: 'dark' | 'light'
}

type Session = SessionData & {
  setSession: (s: Partial<SessionData>) => void
  accounts: Account[]
  setAccounts: Dispatch<SetStateAction<Account[]>>
}

const KEY = 'tudupay-session'
const SessionContext = createContext<Session | null>(null)

/** Estado simulado de la demo (no hay backend). */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionData>(() => {
    const initial: SessionData = {
      name: 'Mario Osorio',
      email: 'mario.osorio@email.com',
      // Las rutas de comerciante abren directamente como comerciante (útil al recargar en una presentación).
      role: location.hash.startsWith('#/comercio') ? 'comerciante' : 'usuario',
      verified: location.hash.startsWith('#/comercio'),
      currency: 'COP',
      language: 'es',
      online: false,
      theme: 'dark',
    }
    try {
      const saved = sessionStorage.getItem(KEY)
      const savedData = saved ? (JSON.parse(saved) as Partial<SessionData>) : {}
      // La URL tiene prioridad sobre el rol guardado: si entras a /comercio eres comerciante siempre.
      const roleOverride: Partial<SessionData> = location.hash.startsWith('#/comercio')
        ? { role: 'comerciante', verified: true }
        : {}
      return { ...initial, ...savedData, ...roleOverride }
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state))
      document.documentElement.dataset.theme = state.theme
    } catch {
      /* sin almacenamiento: la demo sigue funcionando en memoria */
    }
  }, [state])
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS)
  return (
    <SessionContext.Provider value={{ ...state, setSession: (s) => setState((p) => ({ ...p, ...s })), accounts, setAccounts }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession debe usarse dentro de <SessionProvider>')
  return ctx
}

export const useAccounts = () => {
  const { accounts, setAccounts } = useSession()
  return { accounts, setAccounts }
}
