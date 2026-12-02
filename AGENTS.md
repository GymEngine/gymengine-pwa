# AGENTS.md — GymEngine (frontend cliente)

> Guía maestra y mapa de arquitectura para agentes de código (Antigravity u otros). **Léela completa antes de tocar el repositorio.** Cada tarea llega como un **encargo (prompt) en el chat**. Si este archivo contradice el encargo, **manda el encargo**; si contradice lo que ves en el código real, **detente y repórtalo** en vez de improvisar.

---

## 1. Qué es este proyecto

Aplicación web progresiva (mobile-first) de un **gimnasio**, diseñada con arquitectura limpia lista para convertirse en un **producto comercial vendible**. El ecosistema completo contempla tres partes:

| Parte | Estado | Repositorio |
|---|---|---|
| **Cliente** (socios del gimnasio): autenticación, sesión, inicio, reserva de clases, rutinas e historial, progreso corporal y metas, perfil, membresía, planes, pagos y checkout | **En desarrollo activo (fase actual)** | Este repositorio (frontend) |
| **Administración** (gestión de socios, cobros presenciales, control de asistencia, aforo) | Fase posterior (**no empezar**) | Por definir |
| **Backend real** (FastAPI + PostgreSQL en Neon) | Pendiente de conectar | Repositorio separado |

- **Idioma:** toda la interfaz de usuario, mensajes de error/éxito, comentarios explicativos, documentación y mensajes de commit van en **español**. Los identificadores de código (variables, funciones, props, estados, claves internas) van en **inglés** (`user`, `session`, `isLoading`, `reload`), salvo los nombres de rutas y pantallas ya establecidos en español (`/clases`, `Inicio`, `MisReservas`, `DetalleClase`).
- **Propósito formativo y profesional:** cuando entregues un cambio, explica brevemente en palabras simples el *por qué* de las decisiones técnicas en el reporte final.

---

## 2. Pila tecnológica y configuración raíz

- **React 19** (`^19.2.8`) + **Vite 8** (`^8.3.0`) con `@vitejs/plugin-react` — **JavaScript puro (JSX)**, **sin TypeScript**.
- **Tailwind CSS v4** (`^4.3.3` vía `@tailwindcss/vite`): configurado directamente en `src/index.css` mediante `@import "tailwindcss"` y bloque `@theme` (no existe `tailwind.config.js`).
- **React Router v8** (`react-router` `^8.4.0`), modo declarativo importado siempre desde `'react-router'` (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, `useNavigate`, `useParams`, `useSearchParams`, `useLocation`).
- **Íconos:** `lucide-react` (`^1.57.0`), usados como componentes React con `aria-hidden="true"` cuando acompañan texto.
- **Tipografía:** `@fontsource-variable/plus-jakarta-sans` (`Plus Jakarta Sans Variable`).
- **Linter:** **ESLint 10** (`eslint.config.js` con `@eslint/js`, `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`). Regla destacada: `no-unused-vars` ignora variables que empiecen con mayúscula o guion bajo en patrón `^[A-Z_]` (`varsIgnorePattern: '^[A-Z_]'`), pero **sí marca argumentos no usados** si no se usan en el cuerpo.
- **Importaciones:** rutas relativas (`../components/...`, `../../services/...`). **No hay alias `@`** configurado en `vite.config.js`.
- **Cero dependencias extra sin permiso explícito:** hoy **no** se usan TypeScript, Redux, Zustand, TanStack Query (previsto para la fase de conexión al backend), Axios, librerías de formularios, de validación, de gráficos ni de modales.

### Archivos de la raíz del repositorio

| Archivo | Propósito |
|---|---|
| `package.json` | Scripts (`dev`, `build`, `lint`, `preview`) y dependencias del proyecto. |
| `vite.config.js` | Configuración de Vite con plugins `react()` y `tailwindcss()`. |
| `eslint.config.js` | Configuración plana (Flat Config) de ESLint para JS/JSX en navegador, hooks de React y Fast Refresh. |
| `index.html` | Documento HTML base (`lang="es"`, fondo `bg-brand-50`, título `GymEngine`, monta `/src/main.jsx` en `#root`). |
| `.gitignore` | Ignora `node_modules`, `dist`, `dist-ssr`, `*.local`, logs y `.env` / `.env.*`. |
| `AGENTS.md` | Este documento de referencia para agentes y desarrolladores. |
| `README.md` | Plantilla inicial generada por Vite. |

---

## 3. Comandos, usuarios de prueba e interruptores de simulación

### Comandos habituales

```bash
npm install        # instala dependencias
npm run dev        # levanta servidor de desarrollo Vite
npm run lint       # ejecuta eslint . (no introducir errores ni warnings nuevos)
npm run build      # compila el bundle de producción en dist/ (debe pasar siempre)
npm run preview    # sirve localmente el build de producción
```

**Antes de dar cualquier tarea por terminada:** `npm run lint` y `npm run build` limpios + verificación del flujo en vista móvil (~360–430 px).

### Usuarios de prueba (mock)

| Usuario | Credenciales / Cómo obtenerlo | `user.id` | Qué datos tiene sembrados |
|---|---|---|---|
| **Socio con datos (demo)** | `demo@gym.com` / `Gym12345` en `/login` | `1` | Membresía Trimestral activa (vence en 5 días, para probar aviso ámbar), 1 pago histórico, perfil con celular `987654321`, reservas pre-cargadas, 5 entrenamientos en historial (con pesos previos) y 9 mediciones corporales en los últimos ~58 días (sin meta inicial ni registro de hoy). |
| **Socio nuevo (estados vacíos)** | Registrarse en `/registro` con cualquier correo distinto a `demo@gym.com` | `2` | **Sin datos:** sin membresía, sin reservas, sin entrenamientos previos, sin medidas corporales y sin celular guardado. Ideal para probar todos los `EmptyCard`, flujos de primera compra (`NO_MEMBERSHIP`) y primeros registros. |

### Interruptores de prueba en `src/services/` (solo para depuración manual, deben quedar apagados en commits)

- `src/services/gym.js`: `FAIL = { membership: false, plans: false, payments: false }` y `SIMULATE_DECLINE = false` (simula rechazo bancario `PAYMENT_DECLINED`).
- `src/services/classes.js`: `SIMULATE_RACE_TYPE = null` (p. ej. `'spinning'` fuerza una condición de carrera en el primer intento para probar recarga de cupos reales).
- `src/services/routines.js`: `FAIL = { routine: false }` y `TODAY_OVERRIDE = null` (p. ej. `'dom'` para probar día de descanso aunque hoy no sea domingo).
- `src/services/progress.js`: `FAIL = { progress: false }`.
- `src/services/profile.js`: `FAIL = { profile: false }`.

---

## 4. Arquitectura general, árbol completo de `src/` y mapa de rutas

### Árbol completo de archivos en `src/` (75 archivos)

```text
src/
├── main.jsx                                  # Punto de entrada React (StrictMode + index.css + App)
├── index.css                                 # Tailwind v4 (@theme tokens) + animación de <dialog>
├── App.jsx                                   # Árbol declarativo de rutas y guardias
├── layouts/
│   ├── AppShell.jsx                          # Layout privado principal (ReservationsProvider + Outlet + TabBar)
│   ├── AuthLayout.jsx                        # Layout para pantallas públicas de autenticación
│   └── FocusLayout.jsx                       # Layout privado sin distracciones ni TabBar (Checkout)
├── context/
│   ├── AuthContext.js                        # Objeto createContext(null) de sesión
│   ├── AuthProvider.jsx                      # Proveedor de sesión (user, login, register, updateUser, logout)
│   ├── ReservationsContext.js                # Objeto createContext(null) de reservas
│   └── ReservationsProvider.jsx              # Proveedor compartido de reservas dentro de AppShell
├── hooks/
│   ├── useAsync.js                           # Hook estándar de carga asíncrona (4 fases + anti-race)
│   ├── useAuth.js                            # Consumidor seguro de AuthContext
│   ├── usePullToRefresh.js                   # Gesto táctil de arrastrar hacia abajo para refrescar
│   └── useReservations.js                    # Consumidor seguro de ReservationsContext
├── lib/
│   ├── billing.js                            # Métodos de pago y formateo de dinero en céntimos (PEN)
│   ├── dates.js                              # Parseo local seguro, cálculos y formateo Intl (es-PE)
│   ├── measurements.js                       # Límites antropométricos, parseo decimal y validadores de progreso
│   ├── password.js                           # Cálculo de fortaleza de contraseña (0 a 3)
│   ├── profile.js                            # Normalización/validación de nombres, teléfono peruano e iniciales
│   ├── session.js                            # Lectura/escritura/borrado seguro de sesión en localStorage
│   └── validators.js                         # Validadores de login, registro y formato de email
├── services/
│   ├── auth.js                               # Login, registro y recuperación de contraseña simulados
│   ├── classes.js                            # Sesiones de clases, reservas, lista de espera y reglas horarias
│   ├── gym.js                                # Membresía, catálogo de planes, resumen de checkout y compras/pagos
│   ├── profile.js                            # Lectura y actualización validada de datos personales
│   ├── progress.js                           # Historial corporal, IMC, alta/edición/borrado de hoy y meta de peso
│   └── routines.js                           # Plan semanal, racha, registro diario con series/pesos e historial
├── components/
│   ├── AvailabilityBadge.jsx                 # Insignia de cupos / estado de clase (Reservada, En espera, Completo...)
│   ├── BottomSheet.jsx                       # Hoja modal inferior sobre <dialog> nativo con useId()
│   ├── ClassCard.jsx                         # Tarjeta resumen de una sesión de clase en el listado
│   ├── DayChips.jsx                          # Tira de 7 chips Lun–Dom para elegir día de rutina
│   ├── DayPicker.jsx                         # Selector horizontal de próximos 7 días para Clases
│   ├── DeleteMeasurementSheet.jsx            # Hoja de confirmación para borrar las medidas de hoy
│   ├── EmptyCard.jsx                         # Tarjeta estándar de estado vacío con CTA opcional
│   ├── ErrorState.jsx                        # Tarjeta estándar de error con botón Reintentar opcional
│   ├── ExerciseRow.jsx                       # Fila de ejercicio con botones de series e input de peso (kg)
│   ├── ExpiryNotice.jsx                      # Aviso contextual cuando la membresía vence pronto o venció
│   ├── FormField.jsx                         # Campo de formulario para Auth (con toggle mostrar/ocultar clave)
│   ├── GuestOnly.jsx                         # Guardia de rutas exclusivas para invitados (/login, /registro)
│   ├── LineChart.jsx                         # Gráfico SVG interactivo y accesible con línea de meta opcional
│   ├── MeasureField.jsx                      # Input numérico decimal con sufijo de unidad (kg, cm, %)
│   ├── MeasurementForm.jsx                   # Formulario dual (guardar hoy / actualizar hoy) de medidas
│   ├── MembershipCard.jsx                    # Tarjeta visual del plan de membresía y fecha de vencimiento
│   ├── NextClassCard.jsx                     # Tarjeta de próxima clase reservada para Inicio
│   ├── PageHeader.jsx                        # Cabecera con botón volver y título para subpantallas
│   ├── PagePlaceholder.jsx                   # Pantalla temporal para módulos aún en construcción (p. ej. Qr)
│   ├── PasswordStrength.jsx                  # Barra visual de 3 niveles de seguridad de contraseña
│   ├── PaymentMethodPicker.jsx               # Selector accesible (radios) de medio de pago (Tarjeta / Yape)
│   ├── PlanCard.jsx                          # Tarjeta de plan comercial con precio, ahorro y link a Checkout
│   ├── RequireAuth.jsx                       # Guardia de rutas privadas (redirige a /login o / tras logout)
│   ├── ReservationSheet.jsx                  # Hoja modal que traduce códigos ReservationError en acciones claras
│   ├── Skeleton.jsx                          # Bloques animados de carga (SkeletonBlock y CardSkeleton)
│   ├── StatusBadge.jsx                       # Insignia semántica de membresía (Activa, Por vencer, Vencida)
│   ├── SubmitButton.jsx                      # Botón primario ancho completo con estado isLoading
│   ├── TabBar.jsx                            # Barra de navegación inferior fija de 5 pestañas
│   ├── TextField.jsx                         # Campo de texto genérico accesible con hint + error combinados
│   ├── TodayRoutineCard.jsx                  # Tarjeta resumen de la rutina del día para Inicio
│   ├── TypeFilter.jsx                        # Chips horizontales de filtro por disciplina en Clases
│   ├── WeightGoalSheet.jsx                   # Hoja modal para definir, cambiar o quitar la meta de peso
│   └── WorkoutTracker.jsx                    # Seguimiento interactivo del entrenamiento del día y guardado
└── pages/
    ├── mod_1_auth/auth/
    │   ├── Bienvenida.jsx                    # Landing pública inicial (/)
    │   ├── Login.jsx                         # Inicio de sesión (/login)
    │   ├── Registro.jsx                      # Alta de cuenta nueva (/registro)
    │   ├── Recuperar.jsx                     # Solicitud de enlace de recuperación (/recuperar)
    │   ├── Qr.jsx                            # Pantalla de código QR de acceso (/qr, placeholder actual)
    │   └── perfil/
    │       ├── Perfil.jsx                    # Menú principal del socio, avatar, membresía y cerrar sesión (/perfil)
    │       ├── EditarPerfil.jsx              # Edición de nombre, apellido y celular (/perfil/editar)
    │       ├── Membresia.jsx                 # Estado de membresía actual + catálogo de planes (/perfil/membresia)
    │       └── Pagos.jsx                     # Historial de recibos y pagos realizados (/perfil/pagos)
    ├── mod_2_catalogs/clases/
    │   ├── Clases.jsx                        # Horario filtrable por día y disciplina (/clases)
    │   ├── DetalleClase.jsx                  # Ficha de sesión: reservar, cancelar o lista de espera (/clases/:sesionId)
    │   └── MisReservas.jsx                   # Pestañas Próximas/Historial y cancelación confirmada (/clases/mis-reservas)
    ├── mod_3_routines/rutina/
    │   ├── Rutina.jsx                        # Plan semanal por día, racha, series/pesos y aviso sin guardar (/rutina)
    │   └── Historial.jsx                     # Últimos 20 entrenamientos registrados (/rutina/historial)
    ├── mod_4_workouts/inicio/
    │   ├── Inicio.jsx                        # Dashboard con saludo, pull-to-refresh, accesos y 3 secciones (/inicio)
    │   ├── MembershipSection.jsx             # Sección autónoma de membresía (usada en Inicio, Perfil y Membresia)
    │   ├── NextClassSection.jsx              # Sección de próxima clase conectada a ReservationsContext
    │   ├── RoutineSection.jsx                # Sección autónoma de rutina de hoy para Inicio
    │   ├── Notificaciones.jsx                # Bandeja de avisos del gimnasio (/notificaciones)
    │   └── progreso/
    │       └── Progreso.jsx                  # Gráfico evolutivo, meta de peso, formulario hoy e historial (/progreso)
    ├── mod_5_analytics/
    │   └── NotFound.jsx                      # Página 404 para cualquier ruta inexistente (*)
    └── mod_6_checkout/checkout/
        └── Checkout.jsx                      # Resumen de compra, pago simulado y comprobante (/checkout/:planId)
```

### Mapa completo de rutas (`src/App.jsx`)

| Zona / Guardia | Layout | Ruta | Componente | Notas clave |
|---|---|---|---|---|
| Pública (`GuestOnly`) | `AuthLayout` interno | `/login` | `Login` | Si ya hay sesión activa, redirige a `/inicio`. |
| Pública (`GuestOnly`) | `AuthLayout` interno | `/registro` | `Registro` | Si ya hay sesión activa, redirige a `/inicio`. |
| Pública libre | Sin layout | `/` | `Bienvenida` | Accesible siempre. |
| Pública libre | `AuthLayout` interno | `/recuperar` | `Recuperar` | Accesible con o sin sesión. |
| Privada (`RequireAuth`) | Sin `AppShell` | `/notificaciones` | `Notificaciones` | Pantalla completa sin barra inferior. |
| Privada (`RequireAuth`) | Sin `AppShell` | `/qr` | `Qr` | Pensada para mostrar el pase de entrada sin distracciones. |
| Privada (`RequireAuth`) | `AppShell` (`TabBar` + `ReservationsProvider`) | `/inicio` | `Inicio` | Pestaña 1 de `TabBar`. |
| Privada (`RequireAuth`) | `AppShell` | `/clases` | `Clases` | Pestaña 2. Usa `?dia=YYYY-MM-DD&tipo=<id>`. |
| Privada (`RequireAuth`) | `AppShell` | `/clases/mis-reservas` | `MisReservas` | Ruta estática (gana sobre `:sesionId`). |
| Privada (`RequireAuth`) | `AppShell` | `/clases/:sesionId` | `DetalleClase` | Valida `:sesionId` numérico positivo. |
| Privada (`RequireAuth`) | `AppShell` | `/rutina` | `Rutina` | Pestaña 3. Usa `?dia=lun..dom`. |
| Privada (`RequireAuth`) | `AppShell` | `/rutina/historial` | `Historial` | Subpantalla con `PageHeader` hacia `/rutina`. |
| Privada (`RequireAuth`) | `AppShell` | `/progreso` | `Progreso` | Pestaña 4. Usa `?metrica=peso\|grasa\|cintura&rango=30\|90`. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil` | `Perfil` | Pestaña 5. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/editar` | `EditarPerfil` | Edición de datos básicos y sincronización con `AuthContext`. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/membresia` | `Membresia` | Estado actual + tarjetas `PlanCard` hacia Checkout. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/pagos` | `Pagos` | Historial cronológico inverso de cobros. |
| Privada (`RequireAuth`) | `FocusLayout` (sin `TabBar`) | `/checkout/:planId` | `Checkout` | Flujo crítico de pago sin barra inferior para evitar salidas accidentales. |
| Comodín | Sin layout | `*` | `NotFound` | Pantalla 404 con enlace a `/inicio`. |

---

## 5. Referencia detallada archivo por archivo

### 5.1 Punto de entrada, estilos y layouts

- **`src/main.jsx`**: importa `@fontsource-variable/plus-jakarta-sans`, `./index.css` y monta `<StrictMode><App /></StrictMode>` sobre `#root`.
- **`src/index.css`**: importa Tailwind v4 (`@import "tailwindcss"`), define en `@theme` la fuente `--font-sans` y la paleta oficial (`--color-brand-50: #f7f4ff`, `brand-100: #ede6ff`, `brand-500: #7c3aed`, `brand-600: #6d28d9`, `brand-700: #5b21b6`, `--color-accent-400: #a3e635`, `accent-500: #84cc16`), suavizado tipográfico global y la animación `@keyframes sheet-up` para `dialog[open]` respetando `prefers-reduced-motion: reduce`.
- **`src/layouts/AppShell.jsx`**: envuelve las pantallas principales en `<ReservationsProvider>`, centra el contenido en `mx-auto min-h-dvh max-w-md bg-brand-50 pb-24`, renderiza `<Outlet />` y fija `<TabBar />` abajo.
- **`src/layouts/AuthLayout.jsx`**: recibe `{ title, subtitle, children, backTo = '/' }`. Muestra botón circular superior para regresar, `h1` grande y contenedor `max-w-md` para login, registro y recuperar clave.
- **`src/layouts/FocusLayout.jsx`**: contenedor limpio `mx-auto min-h-dvh max-w-md bg-brand-50` con `<Outlet />` y **sin** `TabBar` ni `ReservationsProvider`. Reservado para flujos críticos donde no queremos navegación lateral (actualmente `/checkout/:planId`).

### 5.2 Contextos y Hooks personalizados (`src/context/` y `src/hooks/`)

> Cada contexto se divide en **3 archivos** (`XContext.js`, `XProvider.jsx`, `useX.js`) para cumplir la regla `react-refresh/only-export-components` de ESLint.

- **`src/context/AuthContext.js` + `AuthProvider.jsx` + `src/hooks/useAuth.js`**:
  - Inicializa `user` de forma perezosa con `loadSession()`.
  - Expone `{ user, loggedOut, login, register, updateUser, logout }`:
    - `login(email, password)`: delega en `services/auth.login`, guarda sesión en `localStorage`, limpia `loggedOut` y devuelve el usuario.
    - `register(data)`: delega en `services/auth.register`, guarda sesión y devuelve el nuevo usuario (`id: 2`).
    - `updateUser(changes)`: fusiona cambios parciales (p. ej. `{ firstName, lastName }` tras editar perfil) en el estado `user` y en `localStorage` para que toda la app (como el saludo en `Inicio`) se actualice al instante sin reloguear.
    - `logout()`: pide confirmación (`window.confirm`), activa `loggedOut = true` (para que `RequireAuth` envíe a `/` en vez de `/login`), borra `gym-session` y pone `user = null`.
  - `useAuth()` lanza un `Error` explícito si se invoca fuera de `<AuthProvider>`.

- **`src/context/ReservationsContext.js` + `ReservationsProvider.jsx` + `src/hooks/useReservations.js`**:
  - Vive montado dentro de `AppShell` (al cerrar sesión se desmonta y descarta automáticamente la caché en memoria).
  - Llama una sola vez a `getMyReservations(user.id)` mediante `useAsync`.
  - Expone `{ reservations, error, isLoading, isRefreshing, reload }` donde `reservations` es `{ upcoming: [...], history: [...] }` (por defecto listas vacías mientras carga).
  - Sincroniza automáticamente `Inicio` (`NextClassSection`), `MisReservas` y `DetalleClase`.

- **`src/hooks/useAsync.js`**:
  - Firma: `export function useAsync(asyncFn, refreshKey = 0)`.
  - Gestiona el ciclo completo de lectura asíncrona con bandera `let ignore = false` en el `cleanup` del `useEffect` para evitar condiciones de carrera si el usuario cambia rápido de filtro o pantalla.
  - Devuelve `{ data, error, errorCode, isLoading, isRefreshing, reload }`:
    - `isLoading`: `true` únicamente antes de completar la primera carga exitosa o fallida (`!hasLoaded`).
    - `isRefreshing`: `true` en recargas posteriores (`hasLoaded === true`), permitiendo mantener el contenido en pantalla con `opacity-60` en vez de parpadear con esqueletos.
    - `error`: mensaje legible (`err?.message`); `errorCode`: código de negocio (`err?.code ?? null`, p. ej. `'NOT_FOUND'`).
    - `reload()`: incrementa un contador interno `manualTick` para relanzar `asyncFn`.

- **`src/hooks/usePullToRefresh.js`**:
  - Firma: `export function usePullToRefresh(onRefresh)`.
  - Escucha eventos táctiles (`touchstart`, `touchmove`, `touchend`) en `window` solo cuando `window.scrollY === 0`. Aplica amortiguación (`delta * 0.5`, tope `MAX_PULL = 110`) y dispara `onRefresh()` al soltar superando `THRESHOLD = 70`.
  - Devuelve `{ distance, isPulling, isReady }`.

### 5.3 Utilidades puras (`src/lib/`)

Ningún archivo en `src/lib/` hace llamadas de red ni depende de React:

- **`src/lib/session.js`**: encapsula `localStorage` bajo la clave `'gym-session'` con `try/catch`. Exporta `loadSession()`, `saveSession(user)` y `clearSession()`.
- **`src/lib/dates.js`**: manejo seguro de fechas en zona horaria local y formato `es-PE`:
  - `parseDate(isoDate)`: convierte `'YYYY-MM-DD'` a `new Date(year, month - 1, day)` en medianoche local (**prohibido** usar `new Date('YYYY-MM-DD')` directo porque interpreta UTC y desfasa un día en América).
  - `toISODate(date = new Date())`: devuelve `'YYYY-MM-DD'` local.
  - `addDays(isoDate, days)`: suma o resta días sobre `'YYYY-MM-DD'` y devuelve `'YYYY-MM-DD'`.
  - `daysUntil(isoDate)`: diferencia entera en días entre hoy local y `isoDate` (negativo si ya venció, `0` si es hoy).
  - `formatDate(isoDate)`: formato medio peruano (p. ej. `'15 abr 2026'`).
  - `formatLongDate(date = new Date())`: fecha larga con día de semana (p. ej. `'martes, 1 de diciembre'`).
  - `formatDayAndTime(isoDateTime)`: combina etiqueta relativa (`'Hoy'`, `'Mañana'` o día corto + número) con hora 24 h (`'Mañana · 07:00'`).
  - `formatWeekdayShort(isoDate)`: 3 letras sin punto (`'lun'`, `'mar'`, ...).
  - `dayOfMonth(isoDate)`: número del día del mes (`1`–`31`).
  - `formatTime(isoDateTime)`: hora `'HH:MM'` en formato 24 h (`hour12: false`).
- **`src/lib/validators.js`**:
  - `validateEmail(email)`: valida presencia y patrón básico `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
  - `validateLogin({ email, password })`: devuelve `{ email?, password? }`.
  - `validateRegister(values)`: exige `firstName`, `lastName`, `email` válido, `password` ≥ 8 caracteres con al menos una letra y un número, `confirmPassword` idéntica y `acceptTerms === true`.
- **`src/lib/password.js`**:
  - `getPasswordStrength(password)`: devuelve `0` (vacía), `1` (< 8 caracteres), `2` (≥ 8 caracteres pero menos de 3 criterios extra) o `3` (≥ 8 caracteres + al menos 3 entre: minúscula, mayúscula, número, símbolo o longitud ≥ 12).
- **`src/lib/measurements.js`**:
  - `LIMITS`: metadatos y rangos válidos por campo:
    - `weightKg`: `20`–`300` kg (obligatorio)
    - `heightCm`: `100`–`250` cm (obligatorio)
    - `bodyFatPercent`: `3`–`60` % (opcional)
    - `waistCm`: `40`–`200` cm (opcional)
  - `parseDecimal(text)`: acepta punto o coma decimal (`'62,5'` → `62.5`), devuelve `null` si está vacío y `NaN` si no es un número finito válido.
  - `validateMeasurement(values)`: valida un objeto con medidas numéricas o `null` contra `LIMITS` y retorna mapa `{ [key]: mensaje }`.
  - `validateWeightGoal(value)`: valida la meta de peso entre `20` y `300` kg y devuelve string de error (`''` si es válida).
- **`src/lib/profile.js`**:
  - Constantes `NAME_LIMITS = { min: 2, max: 40 }`, `NAME_PATTERN` (letras Unicode `\p{L}`, espacios, guiones y apóstrofos) y `PHONE_PATTERN = /^9\d{8}$/` (celular peruano de 9 dígitos iniciado en `9`).
  - `normalizePhone(text)`: quita espacios y guiones.
  - `cleanName(text)`: recorta extremos y colapsa espacios múltiples internos.
  - `validateProfile({ firstName, lastName, phone })`: devuelve errores por campo (`phone` es opcional, pero si se escribe debe cumplir `PHONE_PATTERN`).
  - `getInitials(firstName, lastName)`: devuelve iniciales en mayúscula para el avatar (o `'?'` si no hay datos).
- **`src/lib/billing.js`**:
  - `PAYMENT_METHODS`: catálogo de medios aceptados (`tarjeta` y `yape`, con `id`, `name`, `description`).
  - `methodShortLabel(methodId)`: devuelve `'Yape'` o `'Tarjeta'`.
  - `formatMoney(cents)`: convierte **céntimos enteros** a soles peruanos (`12000` → `'S/ 120.00'`). Regla clave: el dinero jamás viaja ni se opera en decimales flotantes.

### 5.4 Servicios simulados — "Backend falso" (`src/services/`)

Todos simulan latencia real con `wait(ms)`, generan fechas dinámicas relativas a **hoy** y lanzan errores tipados con propiedad `.code` para las reglas de negocio:

1. **`src/services/auth.js`**:
   - `login(email, password)`: valida credenciales contra `demo@gym.com` / `Gym12345`; devuelve `{ id: 1, firstName: 'Darki', lastName: 'Demo', email: 'demo@gym.com' }` o lanza error de credenciales.
   - `register(data)`: rechaza `demo@gym.com` (correo ya registrado); para cualquier otro correo devuelve `{ id: 2, firstName, lastName, email }`.
   - `requestPasswordReset(_email)`: espera `800 ms` y **siempre** resuelve `{ ok: true }` exista o no el correo (anti-enumeración de usuarios).

2. **`src/services/gym.js`** (clave `localStorage`: `'gym-billing'`):
   - Clase `GymError(code, message)`.
   - Catálogo `PLANS`: `mensual` (30 días, `12000` céntimos = S/ 120.00), `trimestral` (90 días, `30000` = S/ 300.00, popular, ahorra 17 %), `anual` (365 días, `96000` = S/ 960.00, ahorra 33 %).
   - Semilla usuario `1`: membresía Trimestral que vence en `hoy + 5 días` y 1 pago previo con tarjeta. Usuario `2`: `{ membership: null, payments: [] }`.
   - `getMembership(userId)`: devuelve `{ planName, startDate, endDate, status }` calculando `status` al vuelo (`'expired'` si `daysLeft < 0`, `'expiring'` si `daysLeft <= 7`, `'active'` si `> 7`), o `null` si no tiene membresía.
   - `getPlans()`: devuelve copia de `PLANS`.
   - `getCheckoutSummary(userId, planId)`: busca el plan (`NOT_FOUND` si no existe) y calcula qué pasaría al comprarlo hoy: si el socio ya tiene una membresía vigente (`daysUntil(endDate) >= 0`), la nueva **suma días a partir de su `endDate` actual** (`extendsCurrent: true`); si no tenía o estaba vencida, arranca hoy (`extendsCurrent: false`).
   - `getPayments(userId)`: devuelve pagos ordenados del más reciente al más antiguo.
   - `purchasePlan(userId, planId, method)`: el cliente **solo** envía `planId` y `method` (jamás monto ni fechas). Valida `NOT_FOUND`, `INVALID_METHOD` y `PAYMENT_DECLINED`, persiste la nueva membresía + recibo (`paidAt` ISO, `amountCents` oficial del servidor) y devuelve `{ membership, payment }`.

3. **`src/services/profile.js`** (clave `localStorage`: `'gym-profile'`):
   - Clase `ProfileError(code, message, fields = {})`.
   - `getProfile(userId)`: devuelve `{ firstName, lastName, email, phone }` (semilla para `userId === 1` o datos básicos de `loadSession()` para usuarios registrados).
   - `updateProfile(userId, values)`: limpia nombres (`cleanName`), normaliza teléfono (`normalizePhone`), valida con `validateProfile` (lanza `ProfileError('INVALID_DATA', ..., errors)` si falla) y guarda `firstName`, `lastName` y `phone` (**el `email` no se modifica por esta vía**, requiere verificación aparte).

4. **`src/services/classes.js`** (clave `localStorage`: `'gym-reservations'`):
   - Constantes exportadas: `CANCEL_LIMIT_HOURS = 2`, `WEEKLY_LIMIT = 3`, `CLASS_TYPES` (`all`, `spinning`, `yoga`, `funcional`, `zumba`, `box`).
   - Clase `ReservationError(code, message)`.
   - Genera sesiones dinámicas para una ventana de `-7` a `+13` días respecto a hoy a partir de `TEMPLATES` (incluye cruce deliberado los martes y jueves entre Zumba 19:30–20:25 y Boxeo 20:00–20:50 para probar conflicto horario).
   - Cada sesión expuesta por `toPublicSession` incluye `{ id, type, title, coach, room, startsAt, durationMinutes, capacity, reservedCount, spotsLeft, isFull, isReserved, isWaitlisted, hasStarted }`.
   - Funciones de lectura: `getSessions(userId, date, type = 'all')`, `getSession(userId, sessionId)` (`NOT_FOUND` si no existe), `getMyReservations(userId)` (`{ upcoming, history }`), `getNextReservation(userId)`.
   - `reserveSession(userId, sessionId)` — verifica en este orden estricto:
     1. `NOT_FOUND` (sesión inexistente)
     2. `CLASS_STARTED` (la hora de inicio ya pasó)
     3. `NO_MEMBERSHIP` (el socio no tiene membresía contratada)
     4. `MEMBERSHIP_EXPIRED` (la membresía venció antes de hoy)
     5. `ALREADY_RESERVED` (ya tiene cupo en esta sesión)
     6. `TIME_CONFLICT` (se cruza en horario con otra reserva activa del socio)
     7. `WEEKLY_LIMIT` (ya alcanzó `WEEKLY_LIMIT = 3` reservas futuras activas)
     8. `FULL` (sin cupos disponibles; incluye simulación opcional `SIMULATE_RACE_TYPE`)
     - Si el socio estaba en lista de espera de esa sesión, lo promueve limpiando su entrada de espera.
   - `joinWaitlist(userId, sessionId)`: exige membresía vigente, clase no iniciada, no tener reserva previa, no estar ya en espera (`ALREADY_WAITLISTED`) y que la clase realmente esté llena (`NOT_FULL` si aún quedan cupos).
   - `cancelReservation(userId, sessionId)`: permite salir de lista de espera en cualquier momento; para reservas confirmadas aplica la regla de anticipación mínima (`TOO_LATE` si faltan menos de `CANCEL_LIMIT_HOURS = 2` horas o si ya empezó).

5. **`src/services/routines.js`** (clave `localStorage`: `'gym-workouts'`):
   - Clase `WorkoutError(code, message)`.
   - `WEEK_DAYS` (`lun`..`dom`) y `PLAN` de 6 días (`Fuerza — 6 días`, domingo de descanso, 20 ejercicios con `id`, `name`, `muscle`, `sets`, `reps`, `restSeconds`).
   - `getRoutine(userId)`: devuelve `null` si el usuario no tiene plan (`userId !== 1`), o `{ name, todayKey, loggedToday, lastWorkout, lastWeights, week: { trainedDays, plannedDays }, days }` marcando qué días de la semana actual (lunes a domingo) ya fueron entrenados (`day.trained`). `lastWeights` recolecta el último peso registrado históricamente para cada ejercicio.
   - `getWorkoutHistory(userId)`: devuelve los últimos 20 entrenamientos del más nuevo al más viejo con `{ date, dayKey, dayName, setsDone, totalSets, percent }`.
   - `getTodayRoutine(userId)`: resumen ligero para `Inicio` (`{ dayLabel, isRestDay, loggedToday, name, muscleGroup, exerciseCount, durationMinutes }`).
   - `saveWorkout(userId, dayKey, completed, weights = {})`: verifica en orden `NO_ROUTINE` → `NOT_FOUND` (día inválido o de descanso) → `NOT_TODAY` (solo se registra el día actual) → `INVALID_DATA` (series fuera de `0..ex.sets`) → `INVALID_WEIGHT` (peso no finito o fuera de `0.5`–`500` kg) → `ALREADY_LOGGED` (máximo 1 registro por día) → `EMPTY_WORKOUT` (`setsDone === 0`). Guarda pesos redondeados a 1 decimal únicamente en ejercicios con al menos 1 serie completada.

6. **`src/services/progress.js`** (claves `localStorage`: `'gym-measurements'` y `'gym-weight-goal'`):
   - Clase `MeasurementError(code, message, fields = {})`.
   - `getProgress(userId)`: ordena registros cronológicamente, normaliza registros antiguos (`waistCm: entry.waistCm ?? null`), calcula `bmi` (`IMC = peso / (altura_m)²` a 1 decimal) y devuelve `{ today, loggedToday, lastHeightCm, goalWeightKg, entries }`.
   - `saveMeasurement(userId, values)`: valida con `validateMeasurement` (`INVALID_DATA` con `fields`), verifica que no exista registro hoy (`ALREADY_LOGGED`) y crea el registro con fecha del servidor (`buildTodayEntry`).
   - `updateMeasurement(userId, values)`: valida datos (`INVALID_DATA`), exige que ya exista un registro hoy (`NOT_FOUND`) y lo reemplaza manteniendo un único registro diario.
   - `saveWeightGoal(userId, goalKg)`: si `goalKg === null` borra la meta; si es número lo valida con `validateWeightGoal` (`INVALID_GOAL` fuera de `20`–`300` kg) y lo guarda redondeado a 1 decimal.
   - `deleteMeasurement(userId, date)`: compara `date` contra el `today` del servidor (`NOT_TODAY` si intenta borrar días pasados, `NOT_FOUND` si hoy no hay registro) y elimina la entrada de hoy.

### 5.5 Componentes reutilizables (`src/components/`)

#### Navegación, guardias y estructura
- **`RequireAuth.jsx`**: si `!user && loggedOut` redirige a `/`; si `!user` redirige a `/login` guardando `state={{ from: location }}`; si hay sesión renderiza `<Outlet />`.
- **`GuestOnly.jsx`**: si `user` existe, redirige a `/inicio`; si no, renderiza `<Outlet />`.
- **`TabBar.jsx`**: barra inferior fija (`Inicio`, `Clases`, `Rutina`, `Progreso`, `Perfil`) con `NavLink`, estado activo visual y `pb-[env(safe-area-inset-bottom)]`.
- **`PageHeader.jsx`**: cabecera reutilizable con `<Link to={backTo}>` accesible (`min-h-11 min-w-11`) y `<h1>`. Props: `{ title, backTo = '/perfil', backLabel = 'Perfil' }`.
- **`PagePlaceholder.jsx`**: plantilla limpia para pantallas pendientes (`icon`, `title`, `description`, `backTo`).

#### Estados de carga, vacío, error y hoja modal
- **`Skeleton.jsx`**: exporta `SkeletonBlock({ className })` y `CardSkeleton({ lines = 3 })` con `role="status"` y `<span className="sr-only">Cargando…</span>`.
- **`ErrorState.jsx`**: tarjeta con ícono `AlertTriangle`, `title`, `description` y botón opcional `onRetry` ("Reintentar"). Cuando el error es definitivo (como `NOT_FOUND`), no se pasa `onRetry`.
- **`EmptyCard.jsx`**: tarjeta amable para estados sin datos con `icon`, `title`, `description`, `actionLabel` y `actionTo` (`<Link>`).
- **`BottomSheet.jsx`**: **único modal permitido en el proyecto.** Envuelve `<dialog>` nativo sincronizando `showModal()` / `close()` con la prop `open`, genera id único con `useId()` para `aria-labelledby`, cierra al tocar el backdrop o presionar `Escape` (`onCancel`) y expone `{ open, onClose, title, children }`.

#### Formularios de cuenta y genéricos
- **`FormField.jsx`**: campo usado en `Login`, `Registro` y `Recuperar`. Incluye botón de ojo para mostrar/ocultar `type="password"` y asociación `aria-invalid` / `aria-describedby`.
- **`TextField.jsx`**: campo controlado reutilizable (`EditarPerfil`, etc.) que usa `useId()` y combina `hint` y `error` en `aria-describedby` sin perder ninguno.
- **`PasswordStrength.jsx`**: barra de 3 tramos (`Débil`, `Media`, `Fuerte`) basada en `getPasswordStrength`.
- **`SubmitButton.jsx`**: botón principal redondeado (`bg-brand-600`) que se deshabilita y muestra `loadingText` cuando `isLoading` es `true`.

#### Membresía, planes y facturación
- **`MembershipCard.jsx`**: tarjeta con nombre del plan, `StatusBadge` y fecha de vencimiento formateada.
- **`StatusBadge.jsx`**: insignia de estado (`active` → `'Activa'` esmeralda, `expiring` → `'Por vencer'` ámbar, `expired` → `'Vencida'` rojo).
- **`ExpiryNotice.jsx`**: banner informativo con CTA hacia `/perfil/membresia` cuando la membresía vence en ≤ 7 días o ya venció (`role="status"`).
- **`PlanCard.jsx`**: muestra nombre, duración, precio mensualizado, total con `formatMoney`, insignia `'Más elegido'` o porcentaje de ahorro y `<Link to={`/checkout/${plan.id}`}>`. Resalta si coincide con `currentPlanName`.
- **`PaymentMethodPicker.jsx`**: `<fieldset>` de radios estilizados para elegir entre `'tarjeta'` y `'yape'` (`PAYMENT_METHODS`).

#### Clases y reservas
- **`DayPicker.jsx`**: tira de 7 días desde `today` con etiqueta corta (`Hoy`, `lun`, `mar`...) y número de día (`aria-pressed`).
- **`TypeFilter.jsx`**: chips horizontales para filtrar por disciplina (`Todas`, `Spinning`, `Yoga`, `Funcional`, `Zumba`, `Boxeo`).
- **`ClassCard.jsx`**: tarjeta de sesión con hora, duración, título, instructor, sala, `AvailabilityBadge` y atenuación (`opacity-60`) si `session.hasStarted`.
- **`AvailabilityBadge.jsx`**: muestra `'Reservada'`, `'En espera'`, `'Finalizada'` (si empezó), `'Completo'`, `'¡Últimos X!'` (≤ 3 cupos) o `'X cupos'`.
- **`NextClassCard.jsx`**: tarjeta destacada para `Inicio` con acceso directo a la ficha de la próxima clase reservada.
- **`ReservationSheet.jsx`**: hoja inferior especializada que traduce los códigos de `ReservationError` (`NO_MEMBERSHIP`, `MEMBERSHIP_EXPIRED`, `FULL`, `TOO_LATE`, `CLASS_STARTED`, `TIME_CONFLICT`, `WEEKLY_LIMIT`) en títulos humanos y enlaces de acción (p. ej. ir a `/perfil/membresia` o `/clases/mis-reservas`).

#### Rutinas y entrenamiento
- **`TodayRoutineCard.jsx`**: resumen del entrenamiento del día en `Inicio` (distingue día de descanso, entrenamiento completado hoy o pendiente).
- **`DayChips.jsx`**: 7 chips (`Lun`–`Dom`) que muestran check (`Check`) si el día ya fue entrenado esta semana (`day.trained`), punto indicador si tiene rutina asignada o nada si es descanso.
- **`ExerciseRow.jsx`**: fila controlada de un ejercicio con botones `S1..Sn` (`aria-pressed`) para marcar series completadas e input decimal `Peso (kg)` que muestra como `placeholder` el último peso levantado (`Última vez: X`).
- **`WorkoutTracker.jsx`**: muestra barra de progreso de series, lista de `ExerciseRow` y botón `'Guardar entrenamiento'` (solo si `isToday` y no `loggedToday`), abriendo un `BottomSheet` informativo ante errores como `INVALID_WEIGHT` o `EMPTY_WORKOUT`.

#### Progreso corporal
- **`LineChart.jsx`**: gráfico SVG artesanal (`viewBox="0 0 320 160"`, `role="group"`) sin librerías externas. Soporta 0, 1 o N puntos, escala vertical adaptativa que incluye tanto los datos como la `goal` opcional, línea punteada de objetivo (`strokeDasharray="4 4"`) y puntos `<circle>` enfocables por teclado (`tabIndex={0}`, `Enter`/`Espacio`) con área táctil invisible de `r="14"` (~40 px) y anillo de foco visible.
- **`MeasureField.jsx`**: input de texto con `inputMode="decimal"`, tamaño `text-base` (16 px, evita auto-zoom en iOS), sufijo de unidad fijo y validación accesible.
- **`MeasurementForm.jsx`**: formulario inteligente que recibe `{ userId, defaultHeightCm, todayEntry, onSaved }`. Deriva sus valores combinando `base` (datos de `todayEntry` si existe, o `defaultHeightCm` si no) con las ediciones del usuario (`edits`), sin `useEffect`. Si `todayEntry === null` llama a `saveMeasurement` (`'Guardar medidas'`); si existe llama a `updateMeasurement` (`'Actualizar medidas de hoy'`).
- **`WeightGoalSheet.jsx`**: hoja modal para guardar o quitar (`saveWeightGoal(userId, null)`) la meta de peso corporal. Monta su formulario interno solo cuando `open` es `true` para reiniciar estado limpio al abrir.
- **`DeleteMeasurementSheet.jsx`**: hoja modal destructiva que confirma antes de ejecutar `deleteMeasurement(userId, date)` sobre el registro de hoy.

### 5.6 Pantallas por módulo (`src/pages/`)

#### `mod_1_auth/auth/` — Autenticación, acceso y Perfil
- **`Bienvenida.jsx` (`/`)**: portada de marca con enlaces a `/registro` y `/login` (o acceso directo si el usuario vuelve).
- **`Login.jsx` (`/login`)**: formulario validado al salir del campo (`onBlur`) y al enviar (`onSubmit`), manejo de errores del servidor y redirección inteligente a `location.state?.from?.pathname || '/inicio'`.
- **`Registro.jsx` (`/registro`)**: alta de socio nuevo con `PasswordStrength`, confirmación de clave y aceptación de términos; inicia sesión automáticamente y navega a `/inicio`.
- **`Recuperar.jsx` (`/recuperar`)**: solicita correo, llama a `requestPasswordReset` y muestra pantalla de confirmación neutra (sin revelar si el correo existe).
- **`Qr.jsx` (`/qr`)**: usa `PagePlaceholder` con ícono `QrCode` y retorno a `/inicio` (listo para futura integración de pase dinámico).
- **`perfil/Perfil.jsx` (`/perfil`)**: tarjeta de identidad con avatar de iniciales (`getInitials`), enlace a `/perfil/editar`, bloque reutilizado `<MembershipSection />`, menú hacia `/perfil/membresia` y `/perfil/pagos`, y botón de cerrar sesión.
- **`perfil/EditarPerfil.jsx` (`/perfil/editar`)**: carga con `getProfile`, renderiza `ProfileForm` separado, muestra correo como solo lectura con explicación de seguridad, guarda con `updateProfile` y sincroniza `updateUser({ firstName, lastName })` + aviso `'Cambios guardados'`.
- **`perfil/Membresia.jsx` (`/perfil/membresia`)**: combina `<MembershipSection />` arriba, acceso a `/perfil/pagos` y sección independiente `PlansSection` (`getPlans`) con tarjetas `PlanCard`.
- **`perfil/Pagos.jsx` (`/perfil/pagos`)**: lista de recibos (`getPayments`) con plan, fecha, medio (`methodShortLabel`) e importe (`formatMoney`), o `EmptyCard` hacia `/perfil/membresia`.

#### `mod_2_catalogs/clases/` — Catálogo y reservas de clases
- **`Clases.jsx` (`/clases`)**: lee y valida `?dia=` (dentro de los 7 días permitidos) y `?tipo=` (contra `CLASS_TYPES`) desde `useSearchParams`, actualizándolos con `{ replace: true }` y preservando otros parámetros.
- **`DetalleClase.jsx` (`/clases/:sesionId`)**: valida que `:sesionId` sea entero positivo, carga la ficha y permite reservar, unirse a lista de espera o cancelar; en `finally` llama tanto a `reload()` local como a `reloadReservations()` del contexto compartido.
- **`MisReservas.jsx` (`/clases/mis-reservas`)**: consume `useReservations()`, alterna pestañas `'Próximas'` e `'Historial'`, exige confirmación en un `BottomSheet` antes de cancelar una reserva o salir de lista de espera y delega errores de negocio (p. ej. `TOO_LATE`) a `ReservationSheet`.

#### `mod_3_routines/rutina/` — Plan de entrenamiento e historial
- **`Rutina.jsx` (`/rutina`)**: envuelve `RoutineView` tras resolver las 4 fases de `getRoutine`. Gestiona el día activo en `?dia=lun..dom` (por defecto `routine.todayKey`), muestra banner de racha semanal (`trainedDays de plannedDays días`) con acceso a `/rutina/historial`, levanta el estado `marks = { dayKey, completed, weights }` e intercepta el cambio de chip con un `BottomSheet` (`'¿Descartar tus series marcadas?'`) si el usuario intenta cambiar de día con series sin guardar.
- **`Historial.jsx` (`/rutina/historial`)**: lista hasta 20 sesiones pasadas con fecha, grupo muscular, fracción de series, porcentaje e insignia `'Completo'` (100 %, esmeralda) o `'Parcial'` (violeta).

#### `mod_4_workouts/inicio/` — Inicio, Notificaciones y Progreso
- **`Inicio.jsx` (`/inicio`)**: saludo según hora local (`Buenos días` / `Buenas tardes` / `Buenas noches`), fecha larga, soporte simultáneo de gesto `usePullToRefresh` y botón manual "Actualizar" (incrementa `refreshKey` y ejecuta `reloadReservations()`), accesos rápidos a `/qr` y `/clases`, y tres secciones independientes (`MembershipSection`, `NextClassSection`, `RoutineSection`) para que un fallo en una no tumbe toda la pantalla.
- **`MembershipSection.jsx`**, **`NextClassSection.jsx`**, **`RoutineSection.jsx`**: bloques desacoplados con sus propios estados de carga, error y vacío. `MembershipSection` se reutiliza también en `Perfil` y `Membresia`.
- **`Notificaciones.jsx` (`/notificaciones`)**: pantalla privada con recordatorios y avisos del gimnasio.
- **`progreso/Progreso.jsx` (`/progreso`)**:
  - Controla `?metrica=` (`peso` | `grasa` | `cintura`) y `?rango=` (`30` | `90`) en la URL.
  - Calcula variación respecto al primer punto del rango, IMC actual y diferencia frente a `goalWeightKg` (`¡Meta alcanzada!`, `Te faltan X kg para bajar...` o `...para subir...`).
  - Permite tocar cualquier punto del `LineChart` para inspeccionar su valor y fecha exacta.
  - Integra `WeightGoalSheet`, `MeasurementForm` (con `key={formKey}` que se incrementa al borrar el registro de hoy para vaciar los inputs limpiamente) y el listado `"Tus registros"` donde únicamente la fila cuya fecha coincide con `progress.today` muestra el botón `'Eliminar'` conectado a `DeleteMeasurementSheet`.

#### `mod_5_analytics/` y `mod_6_checkout/checkout/`
- **`NotFound.jsx` (`*`)**: página 404 amigable con retorno a `/inicio`.
- **`Checkout.jsx` (`/checkout/:planId`)**: corre dentro de `FocusLayout`. Valida `:planId` contra `getCheckoutSummary` (si devuelve `NOT_FOUND`, muestra `ErrorState` sin botón Reintentar y enlace a planes). Muestra resumen oficial calculado por el servidor (vigencia nueva o extensión de la actual), `PaymentMethodPicker`, aviso didáctico de que en producción aquí irá el widget certificado de Culqi/Mercado Pago/Niubiz (sin tocar números de tarjeta propios), ejecuta `purchasePlan(userId, plan.id, method)` y al completar renderiza la vista de comprobante exitoso (`Confirmation`).

---

## 6. Claves de `localStorage` y forma de los datos persistidos

Todo acceso a `localStorage` está envuelto en `try/catch` para no romper la app en modo incógnito restringido o cuotas llenas:

| Clave | Archivo dueño | Qué guarda y estructura |
|---|---|---|
| `gym-session` | `src/lib/session.js` | Sesión activa: `{ id, firstName, lastName, email }`. Se borra en `logout()`. |
| `gym-billing` | `src/services/gym.js` | Mapa por `userId`: `{ [userId]: { membership: { planId, planName, startDate, endDate } \| null, payments: [{ id, planName, amountCents, method, paidAt }] } }`. |
| `gym-profile` | `src/services/profile.js` | Mapa por `userId`: `{ [userId]: { firstName, lastName, email, phone } }`. |
| `gym-reservations` | `src/services/classes.js` | Mapa por `userId`: `{ [userId]: { reserved: [sessionId, ...], waitlist: [sessionId, ...] } }`. |
| `gym-workouts` | `src/services/routines.js` | Mapa por `userId`: `{ [userId]: [{ date: 'YYYY-MM-DD', dayKey, setsDone, totalSets, completed: { [exId]: sets }, weights: { [exId]: kg } }] }`. |
| `gym-measurements` | `src/services/progress.js` | Mapa por `userId`: `{ [userId]: [{ date: 'YYYY-MM-DD', weightKg, heightCm, bodyFatPercent: number \| null, waistCm: number \| null }] }`. |
| `gym-weight-goal` | `src/services/progress.js` | Mapa por `userId`: `{ [userId]: number }` (meta en kg; la propiedad se elimina con `delete` al quitar la meta). |

> **Tip para pruebas manuales:** borrar estas claves en DevTools (`Application > Local Storage`) restaura los datos semilla del usuario demo (`id: 1`) en la siguiente recarga.

---

## 7. Convenciones de código y patrones obligatorios en React

- **Estilo de código:** funciones declaradas (`function Componente() {}`), `export default` para componentes y páginas, `export function` para hooks, utilidades y servicios; comillas simples `'...'`; **sin punto y coma**; indentación de **2 espacios**.
- **Nombres:** componentes y páginas en `PascalCase.jsx`; hooks en `useCamelCase.js` (extensión `.js` si no contienen JSX); utilidades y servicios en `camelCase.js`.
- **Estado mínimo y derivado:**
  - Lo que se puede calcular a partir de props, URL o respuesta del servicio **se deriva en el render**, nunca se duplica en `useState` ni se sincroniza con `useEffect` (el linter `react-hooks/set-state-in-effect` prohíbe llamar `setState` síncronamente dentro de un efecto).
  - **Patrón `base + edits` en formularios precargados** (ej. `MeasurementForm.jsx`): el formulario guarda solo `edits` (`{}`) y calcula `const values = { ...base, ...edits }`, de modo que refleja cambios externos sin efectos y respeta lo que el usuario ya editó.
  - **Patrón de montaje condicional o `key` para reiniciar estado:** dentro de un `BottomSheet` (`DeleteMeasurementSheet`, `WeightGoalSheet`), renderizar el subcomponente con estado solo cuando `open` es `true` (`{open && <SheetContent />}`) limpia errores e inputs automáticamente al cerrar y reabrir.
- **Pureza del render:** prohibido llamar `new Date()`, `Date.now()` o `Math.random()` directamente en el cuerpo del render. Las fechas relativas (`today`, `hasStarted`, `loggedToday`) vienen calculadas por el servicio o se leen dentro de manejadores de eventos / efectos.
- **HTML válido:** nunca anidar `<button>` dentro de `<Link>` ni `<Link>` dentro de `<button>`. Listas siempre con `key` estable basada en `id` o `date`, nunca el índice si la lista puede mutar.
- **Las 4 fases obligatorias de carga (`useAsync`):**
  1. **Primera carga (`isLoading`):** mostrar `Skeleton` con proporciones similares al contenido real.
  2. **Error (`error`, `errorCode`):** mostrar `ErrorState` con botón **Reintentar** (omitir `onRetry` si el error no se arregla reintentando, como `NOT_FOUND`).
  3. **Vacío (`null` o `length === 0`):** mostrar `EmptyCard` explicativa con acción clara.
  4. **Con datos:** mostrar contenido; si `isRefreshing` es `true`, atenuar con `opacity-60 transition-opacity` en lugar de desmontar la vista.
- **Mutaciones / acciones (`save`, `update`, `delete`, `reserve`, `purchase`):** estado `isSubmitting` que deshabilita controles (`<fieldset disabled={isSubmitting}>` o `disabled`), bloque `try / catch / finally` y `reload()` cuando corresponda. La UI reacciona siempre por **`err.code`**, jamás comparando textos de `err.message`.
- **Estado en la URL:** filtros y vistas compartibles (`?dia=`, `?tipo=`, `?metrica=`, `?rango=`) viven en `useSearchParams`. Siempre clonar `new URLSearchParams(searchParams)` antes de mutar, usar `{ replace: true }` en filtros para no ensuciar el historial del botón Atrás y **validar siempre** el valor leído contra una lista blanca o rango permitido.

---

## 8. Diseño, UX (mobile-first) y accesibilidad

- **Móvil primero:** diseñado para pantallas de **360–430 px** de ancho; en escritorio se presenta centrado en una columna `max-w-md`.
- **Paleta estricta** (definida en `src/index.css`, **no inventar colores fuera del sistema**):
  - Marca: `brand-50`, `brand-100`, `brand-500`, `brand-600`, `brand-700` (violeta).
  - Acento secundario: `accent-400`, `accent-500` (lima).
  - Texto y neutros: escala `slate-*`.
  - Semánticos: `emerald-*` (éxito / activa / meta lograda), `amber-*` (aviso / por vencer), `red-*` (error / acción destructiva).
- **Superficies y táctil:** tarjetas blancas `rounded-2xl` o `rounded-3xl` con `ring-1 ring-brand-100`, botones principales `rounded-full`, áreas interactivas mínimas de **44×44 px** (`min-h-11 min-w-11`) y respuesta táctil `active:scale-95` / `active:scale-[0.99]`.
- **Inputs móviles:** fuente mínima de **16 px** (`text-base`) para impedir zoom forzado en Safari iOS; teclados adecuados (`type="email"`, `inputMode="tel"`, `type="text"` con `inputMode="decimal"` para números decimales donde se aceptan comas).
- **Accesibilidad obligatoria:**
  - Estado = **color + texto/ícono** (nunca depender solo del color).
  - `aria-label` en botones de solo ícono; `aria-hidden="true"` en íconos decorativos.
  - `role="alert"` en mensajes de error dinámicos; `role="status"` en avisos de éxito, carga o vencimiento.
  - `aria-pressed` en botones de filtro/toggle, `aria-current` en navegación/fechas activas, `aria-invalid` y `aria-describedby` en campos de formulario.
  - Respetar `env(safe-area-inset-bottom)` en barras fijas inferiores.

---

## 9. Seguridad (no negociable)

1. **El servidor es la única autoridad:** guardias de ruta (`RequireAuth`), botones ocultos y validaciones en cliente son **solo UX**. Toda regla de negocio (precios, vigencia de membresía, ventana de 2 h de cancelación, límite semanal, "solo se edita/borra hoy") se verifica en el servicio/backend.
2. **Integridad en pagos:** el cliente jamás envía montos ni fechas al pagar (`purchasePlan` recibe únicamente `planId` y `method`). El dinero se almacena y procesa en **céntimos enteros** (`amountCents`). Nunca capturar ni guardar PAN/CVV de tarjetas en estado propio ni `localStorage`.
3. **Sin secretos en el navegador:** prohibido guardar contraseñas, tokens reales o claves privadas en `localStorage`/`sessionStorage`. Con FastAPI la sesión viajará en cookie `HttpOnly`.
4. **Prevención de enumeración de cuentas:** en `/recuperar` la respuesta visual es idéntica exista o no el correo.
5. **Entradas no confiables:** todo parámetro de URL (`useParams`, `useSearchParams`) y entrada de usuario se valida antes de usarse.
6. **Prevención XSS y fugas:** prohibido `dangerouslySetInnerHTML`. No dejar `console.log` con información personal ni subir archivos `.env`.

---

## 10. Flujo de trabajo con Git y reglas operativas para agentes

### Git y Pull Requests
- **Prohibido commitear directo a `main`.** Siempre partir de `main` actualizado y crear una rama descriptiva: `feature/<tema>`, `fix/<tema>` o `docs/<tema>`.
- **Commits pequeños y atómicos en español** siguiendo Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Cada rama se integra mediante **Pull Request hacia `main`** con resumen claro del encargo y los cambios realizados. Nunca usar `push --force` sobre ramas compartidas.

### Cómo debe ejecutar un encargo cualquier agente
1. **Leer el encargo completo** antes de escribir código.
2. **Explorar los archivos reales** involucrados y reutilizar los componentes/hooks/utilidades ya listados en la sección 5.
3. **Hacer cambios mínimos y quirúrgicos:** tocar exclusivamente los archivos autorizados por el encargo. Nada de refactors "de paso" ni limpiezas no solicitadas.
4. **Verificar:** correr `npm run lint` y `npm run build`, y comprobar el flujo en vista móvil (~360 px).
5. **Entregar reporte conciso** (~25 líneas máx.): rutas reales modificadas, checklist ✅/❌ de criterios de aceptación, resultado de `lint`/`build`, desviaciones justificadas (si las hubo) y explicación didáctica breve de lo no obvio.

### Prohibido salvo autorización explícita del encargo
- Instalar, actualizar o quitar paquetes NPM; modificar `package.json`, `vite.config.js`, `eslint.config.js` o los tokens de `src/index.css`.
- Alterar `AuthProvider`, `RequireAuth`, `session.js` o reglas de negocio existentes en `src/services/` fuera de lo pedido.
- Iniciar código del panel de **administración** o del **backend**.
- Borrar archivos o "arreglar" detalles ajenos al encargo actual.

---

## 11. Estado actual del proyecto, detalles técnicos conocidos y hoja de ruta

### Módulos completados hasta hoy (`main`)
- **Base y Autenticación:** diseño mobile-first con Tailwind v4, `Bienvenida`, `Login`, `Registro`, `Recuperar`, `AuthContext` persistente y guardias `RequireAuth` / `GuestOnly`.
- **Inicio y Notificaciones:** dashboard por secciones independientes (`MembershipSection`, `NextClassSection`, `RoutineSection`), esqueletos, pull-to-refresh táctil + botón manual y bandeja `/notificaciones`.
- **Clases y Reservas:** selector de 7 días y filtro de disciplina en URL, `DetalleClase`, `MisReservas` (Próximas/Historial), `ReservationsContext` compartido, lista de espera, límite semanal (3), detección de cruce horario, bloqueo de clases iniciadas, plazo de cancelación de 2 h con confirmación previa y manejo de condiciones de carrera.
- **Rutina e Historial:** plan semanal de 6 días + descanso en URL (`?dia=`), banner de racha semanal, marcado de series completadas, registro de peso levantado (kg) con recordatorio del último peso usado, protección ante cambios de día sin guardar e historial de los últimos 20 entrenamientos (`/rutina/historial`).
- **Progreso Corporal:** gráfico `LineChart` en SVG accesible con selección táctil/teclado de puntos, filtros `?metrica=` (`peso`, `grasa`, `cintura`) y `?rango=` (`30`, `90`), cálculo de IMC, meta de peso (`WeightGoalSheet` + línea punteada en el SVG + distancia restante), creación y actualización de medidas del día (`MeasurementForm`) y eliminación confirmada exclusiva del registro de hoy (`DeleteMeasurementSheet`).
- **Perfil, Membresía, Pagos y Checkout:** menú de perfil con avatar de iniciales (`Perfil`), edición validada de datos personales sincronizada con la sesión (`EditarPerfil`), consulta de membresía y planes (`Membresia`), historial de pagos en soles formateado desde céntimos (`Pagos`) y flujo completo de compra sin barra inferior (`FocusLayout` + `Checkout`) con extensión automática de vigencia y comprobante.

### Detalles técnicos preexistentes a tener en cuenta (no tocar salvo encargo)
- En `src/services/auth.js` (línea 27), el parámetro `_email` en `requestPasswordReset(_email)` dispara actualmente 1 error preexistente en `npm run lint` (`'_email' is defined but never used`). Al validar `npm run lint`, verificar que **ningún archivo tocado por tu tarea** tenga errores ni warnings.
- En `src/App.jsx` (líneas 72–75), las rutas `/perfil` y `/perfil/editar` aparecen declaradas dos veces seguidas dentro de `AppShell` (inocuo en React Router, pendiente de limpiar cuando un encargo toque `App.jsx`).
- En `src/layouts/AppShell.jsx` (línea 7), existe un `console.log(location.pathname)` de depuración previa.
- En `src/context/AuthProvider.jsx` (línea 34), `logout()` usa `window.confirm(...)` nativo (candidato futuro a migrarse a `BottomSheet`).
- En `src/services/classes.js`, `getNextReservation` se conserva exportada aunque `NextClassSection` ahora deriva la próxima clase directamente desde `ReservationsContext`.
- En `src/services/progress.js`, `getProgress` sigue devolviendo `loggedToday` por compatibilidad aunque `Progreso.jsx` ahora usa `progress.today` (objeto completo o `null`).

### Siguientes pasos previstos en la hoja de ruta
1. **Acceso QR y asistencias:** pase QR dinámico en `/qr` e historial de asistencias al gimnasio.
2. **Seguridad y privacidad de cuenta:** cambio de contraseña, cierre de sesiones y opciones de privacidad dentro de Perfil.
3. **Conexión con Backend real (FastAPI + PostgreSQL en Neon):** reemplazar internamente las implementaciones mock de `src/services/` por `fetch` contra la API real (manteniendo intactos los contratos de las pantallas), cookies `HttpOnly` e incorporación posterior de TanStack Query.
4. **PWA:** Web App Manifest, íconos instalables y Service Worker.

### Decisiones de producto abiertas (preguntar al dueño antes de asumir)
- ¿El acceso a `/qr` se queda solo en `Inicio` o también tendrá botón destacado en `TabBar`?
- ¿Inicio de sesión / registro con Google OAuth al conectar FastAPI?
- ¿Soporte de modo oscuro en una iteración futura?

---

## 12. Definición de "terminado" (Definition of Done)

- Todos los criterios del encargo en ✅.
- `npm run lint` sin errores ni warnings nuevos y `npm run build` compilando limpio.
- Sin errores en consola del navegador.
- Las 4 fases (`Skeleton`, `ErrorState`, `EmptyCard`, datos + `isRefreshing`) cubiertas donde haya carga asíncrona.
- Probado en ancho móvil (~360 px) respetando accesibilidad y áreas táctiles ≥ 44 px.
- Sin cambios fuera del alcance autorizado.
- Rama, commits en español y reporte final listos según la sección 10.
