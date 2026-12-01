import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PhoneFrame } from './components/PhoneFrame'
import { SessionProvider } from './lib/session'
import Login from './screens/auth/Login'
import Register from './screens/auth/Register'
import VerifyCode from './screens/auth/VerifyCode'
import ForgotPassword from './screens/auth/ForgotPassword'
import NewPassword from './screens/auth/NewPassword'
import PasswordUpdated from './screens/auth/PasswordUpdated'
import HomeUser from './screens/home/HomeUser'
import { SelectCoin, SelectNetwork, DepositAddress } from './screens/deposit/DepositCrypto'
import { ReceiveForm, ReceiveCode } from './screens/deposit/ReceiveMoney'
import ScanQR from './screens/send/ScanQR'
import { SendForm, SendProcessing } from './screens/send/SendCrypto'
import Convert from './screens/convert/Convert'
import Profile from './screens/profile/Profile'
import { PersonalInfo, CurrencyScreen, LanguageScreen, SecurityScreen, TwoFactor, PermissionsScreen } from './screens/profile/ProfileScreens'
import Accounts from './screens/profile/Accounts'
import Invite from './screens/profile/Invite'
import SupportCenter, { FaqAnswer, SupportCase } from './screens/support/Support'
import Verification from './screens/profile/Verification'
import BecomeMerchant, { MerchantWelcome } from './screens/profile/BecomeMerchant'
import ServicesHub from './screens/services/ServicesHub'
import Recharge from './screens/services/Recharge'
import Prize from './screens/services/Prize'
import CardScreen from './screens/card/Card'
import Orders from './screens/merchant/Orders'
import OrderDetail, { DisputeChat, OrderDispute } from './screens/merchant/OrderDetail'
import Commissions from './screens/merchant/Commissions'
import P2PMarket, { MyOrders } from './screens/merchant/P2PMarket'
import CommissionConfig from './screens/merchant/CommissionConfig'
import LostCommissions from './screens/merchant/LostCommissions'
import { MerchantPoints, MerchantRetos, MerchantLeaderboard } from './screens/merchant/MerchantGamification'
import SendWallet, { SendWalletDone } from './screens/send/SendWallet'
import P2PFlow from './screens/p2p/P2PFlow'
import MagicLink from './screens/magic/MagicLink'
import { Notifications, Points } from './screens/extra/Extras'
import { LearnHub, LessonDetail, VideoFeedScreen } from './screens/learn/Learn'
import Pending from './screens/Pending'
import { TuduMindChat, TuduMindAutomations } from './screens/merchant/TuduMind'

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
            <Route path="/recuperar" element={<ForgotPassword />} />
            <Route
              path="/recuperar/codigo"
              element={
                <VerifyCode
                  title="Ingresa el código"
                  description="Escribe el código que enviamos a tu correo. Si no lo encuentras, revisa tu carpeta de spam."
                  next="/recuperar/nueva"
                  cancel="/login"
                />
              }
            />
            <Route path="/recuperar/nueva" element={<NewPassword />} />
            <Route path="/recuperar/listo" element={<PasswordUpdated />} />
            <Route path="/home" element={<HomeUser />} />
            <Route path="/home/depositar" element={<HomeUser sheet="deposito" />} />
            <Route path="/depositar/cripto" element={<SelectCoin />} />
            <Route path="/depositar/cripto/:coin" element={<SelectNetwork />} />
            <Route path="/depositar/cripto/:coin/:network" element={<DepositAddress />} />
            <Route path="/home/enviar" element={<HomeUser sheet="enviar" />} />
            <Route path="/depositar/qr" element={<ReceiveForm />} />
            <Route path="/depositar/qr/codigo" element={<ReceiveCode />} />
            <Route path="/enviar/qr" element={<ScanQR />} />
            <Route path="/enviar/cripto" element={<SelectCoin title="Selecciona una moneda para envío" base="/enviar/cripto" back="/home/enviar" />} />
            <Route path="/enviar/cripto/procesando" element={<SendProcessing />} />
            <Route path="/enviar/cripto/:coin" element={<SendForm />} />
            <Route path="/convertir" element={<Convert />} />
            <Route path="/perfil" element={<Profile />} />
            <Route path="/perfil/informacion" element={<PersonalInfo />} />
            <Route path="/perfil/moneda" element={<CurrencyScreen />} />
            <Route path="/perfil/idioma" element={<LanguageScreen />} />
            <Route path="/perfil/seguridad" element={<SecurityScreen />} />
            <Route path="/perfil/seguridad/2fa" element={<TwoFactor />} />
            <Route path="/perfil/permisos" element={<PermissionsScreen />} />
            <Route path="/perfil/cuentas" element={<Accounts />} />
            <Route path="/invitar" element={<Invite />} />
            <Route path="/soporte" element={<SupportCenter />} />
            <Route path="/soporte/faq/:id" element={<FaqAnswer />} />
            <Route path="/soporte/caso/:id" element={<SupportCase />} />
            <Route path="/perfil/verificacion" element={<Verification />} />
            <Route path="/perfil/comerciante" element={<BecomeMerchant />} />
            <Route path="/comerciante/bienvenida" element={<MerchantWelcome />} />
            <Route path="/servicios" element={<ServicesHub />} />
            <Route path="/servicios/recargar" element={<Recharge />} />
            <Route path="/servicios/cobrar" element={<Prize />} />
            <Route path="/tarjeta" element={<CardScreen />} />
            <Route path="/comercio" element={<HomeUser merchant />} />
            <Route path="/comercio/depositar" element={<HomeUser merchant sheet="deposito" />} />
            <Route path="/comercio/enviar" element={<HomeUser merchant sheet="enviar" />} />
            <Route path="/comercio/ordenes" element={<Orders />} />
            <Route path="/comercio/ordenes/:id" element={<OrderDetail />} />
            <Route path="/comercio/ordenes/:id/disputa" element={<OrderDispute />} />
            <Route path="/comercio/ordenes/:id/disputa/chat" element={<DisputeChat />} />
            <Route path="/comercio/comisiones" element={<Commissions />} />
            <Route path="/comercio/comisiones/configurar" element={<CommissionConfig />} />
            <Route path="/comercio/comisiones-perdidas" element={<LostCommissions />} />
            <Route path="/comercio/puntos" element={<MerchantPoints />} />
            <Route path="/comercio/retos" element={<MerchantRetos />} />
            <Route path="/comercio/ranking" element={<MerchantLeaderboard />} />
            <Route path="/comercio/p2p" element={<P2PMarket />} />
            <Route path="/comercio/p2p/ordenes" element={<MyOrders />} />
            <Route path="/comercio/perfil" element={<Profile />} />
            <Route path="/enviar/billetera" element={<SendWallet />} />
            <Route path="/enviar/billetera/listo" element={<SendWalletDone />} />
            <Route path="/depositar/nota" element={<Prize variant="nota" />} />
            <Route path="/depositar/p2p" element={<P2PFlow key="dep" mode="deposito" />} />
            <Route path="/enviar/p2p" element={<P2PFlow key="env" mode="envio" />} />
            <Route path="/p2p" element={<P2PFlow key="dep" mode="deposito" />} />
            <Route path="/magic/recarga" element={<MagicLink key="rec" kind="recarga" />} />
            <Route path="/magic/retiro" element={<MagicLink key="ret" kind="retiro" />} />
            <Route path="/notificaciones" element={<Notifications />} />
            <Route path="/puntos" element={<Points />} />
            <Route path="/aprender" element={<LearnHub />} />
            <Route path="/aprender/videos" element={<VideoFeedScreen />} />
            <Route path="/aprender/:id" element={<LessonDetail />} />
            <Route path="/comercio/tudumind" element={<TuduMindChat />} />
            <Route path="/comercio/tudumind/automatizaciones" element={<TuduMindAutomations />} />
            <Route path="*" element={<Pending />} />
          </Routes>
        </PhoneFrame>
      </HashRouter>
    </SessionProvider>
  )
}
