# TuduPay · Prototipo interactivo (Mobile)

Prototipo navegable construido a partir del diseño de Figma (*Prototipo Tudupay*), pensado para presentar el diseño.

## Correr en local

```bash
npm install
npm run dev        # http://localhost:5173
```

En computador se muestra dentro de un marco de teléfono de 402 × 874; en un celular ocupa toda la pantalla.

## Publicación (GitHub Pages)

Sitio: https://pavelzago.github.io/Tudupay-Prototipo/

**Cada push a `main` se publica solo**: el workflow `.github/workflows/deploy.yml` compila y sube `dist/` a la rama
`gh-pages` (tarda 1–2 min; el progreso se ve en la pestaña *Actions* del repo). Si el build falla (p. ej. un error de
TypeScript), no se publica y queda la versión anterior. `npm run deploy` sigue sirviendo para publicar a mano.

## Tema claro / oscuro

La página **Main — Light** del Figma son las mismas pantallas con las variables en modo Light. Se cambia de tema con:
- el botón **☀ Modo claro / ☾ Modo oscuro** (arriba a la derecha, en computador), o
- **Perfil › Modo oscuro**.

Los colores con nombre (`title`, `body`, `muted`…) cambian en `src/index.css`. Las clases con color fijo se traducen en
`src/theme-light.css`, que genera `python3 scripts/gen-light.py` (volver a correrlo si se agregan colores nuevos).

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4: los tokens de Figma están en `src/index.css` (`@theme`)
- React Router (`HashRouter`, funciona en cualquier hosting estático, incluido GitHub Pages)

## Estructura

```
src/
  components/   Átomos del design system (Button, Input, Divider, Logo, Screen, PhoneFrame)
  screens/      Pantallas agrupadas por flujo (auth/, home/, merchant/, p2p/, magic/, …)
  assets/       SVG e imágenes descargados de Figma
scripts/shot.mjs  Captura de pantalla 402×874 para comparar con Figma
```

## Reglas de la demo

| Pantalla | Comportamiento |
|---|---|
| Login | El correo se valida al salir del campo. Contraseña < 6 caracteres → "Correo o contraseña incorrectos". Cualquier otra → Home. Google/Facebook → Home. |
| Registro | Se activa con todos los campos, correo válido, contraseña de 8+ caracteres con número y mayúscula, y los términos aceptados. |
| Validar código | Cualquier código de 6 dígitos es válido; `000000` muestra el error. |
| Recuperar contraseña | Un correo que empiece por `error` simula la falla del servidor. |
| Nueva contraseña | Las dos contraseñas deben coincidir y cumplir los requisitos. |
| Home | El ojo oculta el balance; los filtros de actividad y la pestaña "Mis activos" funcionan. Depositar y Enviar abren su hoja inferior. |
| Depósito cripto | Buscar moneda → red → dirección con QR (copiar, descargar y compartir). |
| Recibir dinero | Montos rápidos o libre + concepto → ticket con QR. |
| Enviar cripto | La dirección necesita 20+ caracteres; saldo disponible 30 USDT (+1 de comisión). Si se supera aparece "Saldo insuficiente". Continuar → confirmación → procesando. |
| Pagar con QR | Simula la lectura a los 2,5 s y alterna los dos errores del diseño. |
| Convertir | Toca el monto para abrir el teclado. Si el monto supera el saldo aparece el toast de error; si no, convierte y vuelve al Home. La cotización se renueva cada 15 s. |
| Enviar a Tudupay | Un ID/correo que termine en `0000` no existe; más de 30 → "Saldo insuficiente". |
| Depositar / Enviar P2P | Monto con teclado → banco (Bolivariano no disponible) → comerciante → pago. Depósito: subir comprobante y a los 4,5 s se acredita. Envío: a los 4 s el comerciante paga y confirmas la recepción. |
| Nota de retiro / Cobrar premio | Código que empiece por `1` → ya usado; distinto de 6 dígitos → inválido; `999999` → rechazado. A cuenta bancaria crea una orden que se completa a los 5 s. |
| Recargar casa de apuestas | Usuario que empiece por `0` → no encontrado; PIN `0000` → recarga fallida. |
| Cuentas | Un número que empiece por `0000` simula el error al agregar. |
| Verificación | Completa la verificación; luego "Quiero ser comerciante" activa el rol comerciante y abre `/comercio`. |
| Tarjeta | Toca la tarjeta para ver el saldo (reverso). Congelar/Activar. |
| Comerciante | El chip "Pausado" pasa a "En línea" y a los 1,5 s llega una "Nueva solicitud" (25 s; desliza o toca la flecha para tomarla). Las solicitudes rotan entre Recarga, Retiro, Venta y Compra. |
| Órdenes | Venta/Recarga: el comprador sube el comprobante a los 5 s → "Sí, recibí el pago" libera. Compra/Retiro: subir comprobante → validación de 4 s → completada. "No recibí el pago" abre la disputa. |
| Magic Link | `/magic/recarga` y `/magic/retiro` (flujo web que abre Mas1×2). Recarga: Produbanco → sin comerciantes; Guayaquil → búsqueda lenta. Errores con `?error=valor\|proceso\|bancos\|cuentas\|orden\|comerciantes`. |

## Rutas

`/login` · `/registro` · `/registro/verificar` · `/recuperar` · `/recuperar/codigo` · `/recuperar/nueva` · `/recuperar/listo`
`/home` · `/home/depositar` · `/home/enviar`
`/depositar/cripto` · `/depositar/cripto/:moneda` · `/depositar/cripto/:moneda/:red` · `/depositar/qr` · `/depositar/qr/codigo`
`/enviar/cripto` · `/enviar/cripto/:moneda` · `/enviar/cripto/procesando` · `/enviar/qr` · `/convertir`
`/enviar/billetera` · `/depositar/p2p` · `/enviar/p2p` · `/depositar/nota`
`/perfil` (+ `/informacion`, `/moneda`, `/idioma`, `/seguridad`, `/seguridad/2fa`, `/permisos`, `/cuentas`, `/verificacion`, `/comerciante`) · `/invitar` · `/soporte` · `/notificaciones` · `/puntos`
`/servicios` · `/servicios/recargar` · `/servicios/cobrar` · `/tarjeta`
`/comercio` · `/comercio/ordenes` · `/comercio/ordenes/:id` (+ `/disputa`, `/disputa/chat`) · `/comercio/comisiones` · `/comercio/p2p` · `/comercio/p2p/ordenes` · `/comercio/perfil`
`/magic/recarga` · `/magic/retiro`

Pantallas armadas con el design system porque no tienen frame mobile en el Figma: portada de Servicios, Permisos, Notificaciones y Mis puntos.
