import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PhoneFrame } from './components/PhoneFrame'
import { SessionProvider } from './lib/session'
import Login from './screens/auth/Login'
import Register from './screens/auth/Register'
import VerifyCode from './screens/auth/VerifyCode'
import Pending from './screens/Pending'

export default function App() {
  return (
    <SessionProvider>
      <HashRouter>
        <PhoneFrame>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route
              path="/registro/verificar"
              element={
                <VerifyCode
                  title="Verifica tu correo"
                  description="Escribe el código que enviamos a tu correo para validar e iniciar sesión. Si no lo encuentras, revisa tu carpeta de spam."
                  next="/home"
                  cancel="/registro"
                />
              }
            />
            <Route path="*" element={<Pending />} />
          </Routes>
        </PhoneFrame>
      </HashRouter>
    </SessionProvider>
  )
}
