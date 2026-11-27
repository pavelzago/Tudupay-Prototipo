import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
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
}

type Session = SessionData & {
  setSession: (s: Partial<SessionData>) => void
  accounts: Account[]
  setAccounts: Dispatch<SetStateAction<Account[]>>
}

const SessionContext = createContext<Session | null>(null)

/** Estado simulado de la demo (no hay backend). */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionData>({
    name: 'Mario Osorio',
    email: 'mario.osorio@email.com',
    role: 'usuario',
    verified: false,
    currency: 'COP',
    language: 'es',
    online: false,
  })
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
