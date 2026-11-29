# AGENTS.md — GymEngine (frontend cliente)

> Guía para agentes de código (Antigravity u otros). Léela completa antes de tocar el repo. Cada tarea llega como un **encargo (prompt) en el chat**. Si este archivo contradice el encargo, manda el encargo; si contradice lo que ves en el código, **repórtalo** en vez de improvisar.

## 1. Qué es este proyecto

Aplicación web de un **gimnasio** pensada para convertirse en **producto vendible**. Tiene dos partes:

| Parte | Estado | Repo |
|---|---|---|
| **Cliente** (socios del gimnasio): sesión, membresía, reserva de clases, rutinas, progreso, perfil, pagos | **En desarrollo (fase actual)** | este repo (frontend) |
| **Administración** (gestión de clientes, pagos, asistencia) | Fase posterior, **no empezar** | por definir |
| **Backend** (FastAPI + PostgreSQL) | Pendiente | repo separado |

Cuando entregues un cambio, explica brevemente el *por qué* en el reporte.

Idioma: **toda la interfaz, mensajes y commits en español**. Identificadores del código en inglés (`user`, `session`, `isLoading`), salvo los nombres de rutas y pantallas ya establecidos en español (`/clases`, `Inicio`, `MisReservas`).

## 2. Pila tecnológica

- **React 19** + **Vite** (JavaScript, **sin TypeScript**)
- **Tailwind CSS v4** (`@import "tailwindcss"` + `@theme` en `src/index.css`; no hay `tailwind.config.js`)
- **react-router v8**, modo declarativo (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, `useNavigate`, `useParams`, `useSearchParams`, `useLocation`)
- **lucide-react** (íconos como componentes), **@fontsource-variable/plus-jakarta-sans** (tipografía)
- **ESLint** (linter, configurado en `eslint.config.js`)
- **No agregar dependencias** sin que el encargo lo pida explícitamente. Hoy no se usan: TypeScript, Redux/Zustand, axios, librerías de formularios, de modales ni de UI.

Backend futuro: **FastAPI + PostgreSQL** (Neon). Hasta entonces, los datos vienen de **servicios simulados** (ver sección 6).

## 3. Comandos

```bash
npm install        # dependencias
npm run dev        # servidor de desarrollo (Vite)
npm run lint       # eslint . → debe terminar sin errores ni warnings nuevos
npm run build      # build de producción → debe compilar
npm run preview    # servir el build
```

**Antes de dar una tarea por terminada:** `npm run lint` y `npm run build` limpios + probar el flujo en el navegador (ancho móvil, ~360 px).

Credenciales de demo (temporales, solo mock): `demo@gym.com` / `Gym12345` (usuario id 1, con datos). Un usuario registrado nuevo (id 2) no tiene membresía ni reservas: sirve para probar estados vacíos.

## 4. Estructura del código

La estructura **real** puede diferir levemente de esta guía. **Busca el archivo antes de crear uno nuevo y respeta la estructura existente.** Actualmente se usan rutas relativas (no hay alias `@` configurado en `vite.config.js`).

```
src/
├── components/   componentes reutilizables (TabBar, FormField, Skeleton, ErrorState, EmptyCard, BottomSheet, StatusBadge, ...)
├── layouts/      AppShell (TabBar + Outlet), AuthLayout
├── pages/        módulos: mod_1_auth/auth/ (con perfil/ y Qr.jsx), mod_2_catalogs/clases/, mod_3_routines/rutina/, mod_4_workouts/inicio/ (con progreso/), mod_5_analytics/NotFound.jsx
├── context/      AuthContext.js + AuthProvider.jsx
├── hooks/        useAuth, useAsync, ... (hooks personalizados)
├── services/     "backend falso": auth.js, gym.js, classes.js
├── lib/          utilidades puras: session.js, dates.js, validators.js, password.js
├── App.jsx       definición de rutas
├── main.jsx      punto de entrada (StrictMode)
└── index.css     Tailwind + tokens de tema
```

### Mapa de rutas

| Zona | Rutas | Acceso |
|---|---|---|
| Públicas | `/`, `/login`, `/registro`, `/recuperar` | sin sesión |
| Privadas **sin** barra inferior | `/notificaciones`, `/qr` (y flujos críticos futuros: checkout) | con sesión |
| Privadas **con** `AppShell` (barra inferior) | `/inicio`, `/clases`, `/clases/mis-reservas`, `/clases/:sesionId`, `/rutina`, `/progreso`, `/perfil`, `/perfil/editar` | con sesión |
| 404 | `*` | todos |

Las privadas van dentro de `<Route element={<RequireAuth />}>`. **Ruta fija gana a ruta dinámica** (`/clases/mis-reservas` vs `/clases/:sesionId`) sin importar el orden.

## 5. Convenciones de código

**Estilo:** funciones declaradas (`function Componente() {}`), `export default` para componentes/páginas, `export function` para hooks y utilidades, comillas simples, **sin punto y coma**, indentación de 2 espacios.

**Nombres:** componentes y páginas `PascalCase.jsx`; hooks `useCamelCase.js` (sin JSX → `.js`); utilidades y servicios `camelCase.js`; contexto en 3 archivos (`XContext.js`, `XProvider.jsx`, `useX.js`) para no violar `only-export-components`.

**React:**
- Estado mínimo: lo que se puede **derivar**, no se guarda en estado.
- Listas con `.map` y `key` estable (el `id` del dato, **nunca** el índice si la lista cambia).
- Componentes de presentación **controlados** (reciben valor + callback; no guardan estado ajeno).
- Un efecto (`useEffect`) para sincronizar con algo externo; siempre con **limpieza** si se suscribe o hace peticiones, y con **todas** las dependencias (no silenciar `exhaustive-deps`).
- Funciones que se pasan a `useAsync` o a efectos → envolver con `useCallback`.
- No usar `new Date()`, `Math.random()` ni funciones impuras **en el cuerpo del render** (el linter lo marca); el dato se calcula en el servicio o dentro de un efecto/handler.
- Nunca poner un `<button>` dentro de un `<Link>` ni al revés.
- Valores que vienen de la URL (`useParams`, `useSearchParams`) **se validan** antes de usarlos.

**Carga de datos (patrón obligatorio):** toda pantalla que pide datos usa `useAsync(fetchFn, refreshKey?)` y cubre **las 4 fases**:

| Fase | Qué se muestra |
|---|---|
| Primera carga (`isLoading`) | `Skeleton` con la forma del contenido final |
| Error (`error`, `errorCode`) | `ErrorState` con **Reintentar** (sin botón si el error no es recuperable, p. ej. `NOT_FOUND`) |
| Vacío (dato `null` o lista vacía) | `EmptyCard` con mensaje y acción |
| Con datos | Contenido; durante un refresco (`isRefreshing`) se **atenúa** (`opacity-60`) en lugar de volver al esqueleto |

**Acciones (reservar, cancelar, guardar…):** estado `isSubmitting`/`cancellingId` que deshabilita el botón (`fieldset disabled` o `disabled`), `try/catch/finally`, y `reload()` en `finally`. Los errores de negocio son `ReservationError` (o equivalente) **con `code`**: la interfaz decide por **código**, nunca comparando mensajes.

**URL como estado:** filtros y selecciones navegables (`?dia=`, `?tipo=`) viven en la URL con `useSearchParams`; copiar parámetros existentes (`new URLSearchParams(searchParams)`) al modificarlos; `{ replace: true }` en filtros.

**Modales:** usar **solo** `BottomSheet` (`<dialog>` nativo). Cada hoja usa `useId()` para su título (nunca ids fijos). Un `BottomSheet` se abre/cierra con una prop `open` controlada por el padre.

## 6. Servicios simulados (hasta conectar FastAPI)

Los archivos de `src/services/` simulan al backend: `wait(ms)`, datos relativos a **hoy** (nunca fechas fijas que caduquen), y persistencia en `localStorage` solo cuando hace falta.

Reglas para que la migración al backend real sea sencilla:

1. **Cada función de servicio ya devuelve la forma final** de la respuesta de la API. Al conectar FastAPI solo cambia el cuerpo de la función, **no** las pantallas.
2. Devuelven `null` cuando "no hay nada" (estado vacío) y **lanzan error** cuando algo falla. Son cosas distintas.
3. Las **reglas de negocio viven en el servicio/servidor**, no en la UI (membresía vigente, cupos, plazo de cancelación). La UI puede anticipar, pero **el servidor decide**.
4. `userId` llega como parámetro **solo en el mock**. En el backend real saldrá del **token**, nunca del navegador.
5. **Fechas:** solo-fecha = `'YYYY-MM-DD'` (se parsea con `parseDate`, **nunca** `new Date('2026-11-25')`, que usa UTC); fecha+hora = ISO 8601 (`2026-11-25T12:00:00.000Z`). Formatear siempre con `lib/dates.js` (`Intl`, locale `es-PE`). Los meses de `Date` empiezan en 0.

`localStorage` en uso: `gym-session` (usuario logueado), `gym-reservations` (reservas simuladas). Todo acceso va en `try/catch` y **nunca** se guardan contraseñas ni secretos.

## 7. Diseño y UX (mobile-first)

- **Móvil primero** (base 360–430 px). En escritorio la app se muestra centrada en una columna `max-w-md`.
- **Paleta** (tokens en `index.css`, **no inventar colores nuevos**): `brand-50/100/500/600/700` (violeta), `accent-400/500` (lima, para acciones secundarias destacadas), `slate-*` para texto; `emerald` = éxito/activa, `amber` = aviso/por vencer, `red` = error/destructivo.
- **Tipografía:** Plus Jakarta Sans (`font-sans`).
- **Formas:** esquinas muy redondeadas (`rounded-2xl`/`rounded-3xl`/`rounded-full`), tarjetas blancas con `ring-1 ring-brand-100`.
- **Táctil:** áreas ≥ 44×44 px; acción principal al alcance del pulgar; feedback `active:scale-95`.
- **Formularios:** tipo de teclado correcto (`type="email"`, `inputmode="numeric"`), texto ≥ 16 px en inputs (evita zoom en iOS), validar al salir del campo y al enviar, mensajes de error junto al campo.
- **Estado = color + texto**, nunca solo color.
- **Accesibilidad:** `aria-label` en botones solo-ícono, `role="alert"` en errores, `role="status"` en avisos, `aria-pressed`/`aria-selected`/`aria-current` donde apliquen, esqueletos con texto `sr-only`.
- **Mensajes:** amables, en español, accionables. No exponer detalles técnicos ni trazas.
- Respetar el área segura inferior (`env(safe-area-inset-bottom)`) en barras fijas.

## 8. Seguridad (no negociable)

- Un guardia de rutas en el frontend es **solo experiencia de usuario**; la seguridad real está en el backend.
- No guardar contraseñas, tokens ni datos sensibles en `localStorage`/`sessionStorage` sin que el encargo lo pida (con el backend real el token irá en cookie `HttpOnly`).
- **Prevención de enumeración de usuarios:** en recuperar contraseña, mismo mensaje exista o no el correo.
- Todo lo que llega de la URL o de un formulario se trata como **no confiable** y se valida.
- **Nunca** `dangerouslySetInnerHTML` con datos de usuario. No ejecutar ni insertar HTML de terceros.
- No exponer `userId` ni permisos como decisión del cliente.
- No añadir `console.log` con datos personales; no dejar credenciales ni claves reales en el repo (`.env` va en `.gitignore`).

## 9. Flujo de trabajo con Git

- **Nunca** commitear directo a `main`. Una rama por tarea: `feature/<tema>`, `fix/<tema>`, `docs/<tema>`.
- **Commits pequeños**, en español, convencionales: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:` (ej.: `feat: confirmar antes de cancelar una reserva`).
- Un **Pull Request** por rama hacia `main`; el dueño del repo (o su compañero) lo revisa y fusiona. La descripción del PR resume el encargo y los cambios.
- `.gitignore` debe incluir `node_modules`, `dist` y `.env`.
- No reescribir historia compartida (`push --force`) ni borrar ramas ajenas.

## 10. Cómo trabajar (agentes)

1. **Lee el encargo completo** que recibes en el chat. Contiene alcance, tareas, textos exactos y criterios de aceptación. No empieces hasta haberlo leído entero.
2. **Explora antes de editar:** localiza los archivos reales y entiende el patrón existente; **reutiliza** componentes y hooks antes de crear nuevos.
3. **Cambios mínimos y enfocados:** toca solo lo que el encargo permite. Nada de refactors "de paso".
4. **Verifica:** lint, build y prueba manual en ancho móvil. Documenta evidencia.
5. **Reporta** (máx. ~25 líneas): archivos tocados con su ruta real, checklist de criterios con ✅/❌, salida resumida de lint/build, desviaciones y por qué, y una explicación en palabras simples de lo no obvio (el dueño está aprendiendo).
6. **Si algo no cuadra** (archivo inexistente, requisito contradictorio, ambigüedad que cambia el diseño): **detente y pregunta/reporta**; no inventes.

### Prohibido salvo que el encargo lo pida explícitamente

- Instalar o actualizar dependencias; cambiar `vite.config.js`, `package.json`, `index.css` (tokens) o la configuración del linter.
- Tocar la sesión/autenticación (`AuthProvider`, `RequireAuth`, `session.js`) o las reglas de negocio de `services/`.
- Empezar trabajo de **administración** o del **backend**.
- Añadir TypeScript, estado global externo o librerías de UI/modales/formularios.
- Eliminar o "limpiar" archivos que no pidió el encargo.

## 11. Estado del producto (referencia)

**Hecho:** estructura y diseño base · login/registro/recuperar (con validación) · sesión compartida con Context y persistencia · rutas protegidas · Inicio con carga independiente por sección, esqueletos, estados vacíos/error, actualizar con botón y arrastre · Clases (selector de días, filtro por URL, detalle, reservar/cancelar/lista de espera, Mis reservas, hoja inferior).

**Siguiente (secuencia prevista):** prácticas pendientes de Clases → Rutina (chips de días, ejercicios, registrar entrenamiento) → Progreso (formulario de medidas, gráfico) → Perfil (editar, membresía, planes, checkout simulado, pagos, asistencias, seguridad, privacidad) → conexión con FastAPI (`fetch`, luego TanStack Query) → PWA.

**Decisiones abiertas** (no resolver por cuenta propia, preguntar): ¿QR solo en Inicio o también en la barra inferior? · ¿"Membresía y pagos" dentro de Perfil o pestaña propia? · ¿Registro con Google? · ¿Modo oscuro desde ya?

## 12. Definición de "terminado"

Criterios del encargo en ✅ · `lint` y `build` limpios · sin errores de consola · estados de carga/error/vacío cubiertos · probado en ancho móvil · sin cambios fuera de alcance · commits y PR según la sección 9 · reporte entregado.