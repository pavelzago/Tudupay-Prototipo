# TuduPay · Prototipo interactivo (Mobile)

Prototipo navegable construido a partir del diseño de Figma (*Prototipo Tudupay*), pensado para presentar el diseño.

## Correr en local

```bash
npm install
npm run dev        # http://localhost:5173
```

En computador se muestra dentro de un marco de teléfono de 402 × 874; en un celular ocupa toda la pantalla.

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4: los tokens de Figma están en `src/index.css` (`@theme`)
- React Router (`HashRouter`, funciona en cualquier hosting estático, incluido GitHub Pages)

## Estructura

```
src/
  components/   Átomos del design system (Button, Input, Divider, Logo, Screen, PhoneFrame)
  screens/      Pantallas agrupadas por flujo (auth/, home/, …)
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
| Home | El ojo oculta el balance; los filtros de actividad funcionan. |

## Rutas

`/login` · `/registro` · `/registro/verificar` · `/recuperar` · `/recuperar/codigo` · `/recuperar/nueva` · `/recuperar/listo` · `/home`

Las rutas sin construir muestran una pantalla "En construcción".
