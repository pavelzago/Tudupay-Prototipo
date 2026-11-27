import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PhoneFrame } from './components/PhoneFrame'
import Login from './screens/auth/Login'
import Pending from './screens/Pending'

export default function App() {
  return (
    <HashRouter>
      <PhoneFrame>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Pending />} />
        </Routes>
      </PhoneFrame>
    </HashRouter>
  )
}
