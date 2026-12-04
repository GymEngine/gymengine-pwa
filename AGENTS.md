# AGENTS.md — GymEngine (frontend cliente)

> Guía maestra y mapa de arquitectura para agentes de código (Antigravity u otros). **Léela completa antes de tocar el repositorio.** Cada tarea llega como un **encargo (prompt) en el chat**. Si este archivo contradice el encargo, **manda el encargo**; si contradice lo que ves en el código real, **detente y repórtalo** en vez de improvisar.

---

## 1. Qué es este proyecto

Aplicación web progresiva (mobile-first) de un **gimnasio**, diseñada con arquitectura limpia lista para convertirse en un **producto comercial vendible**. El ecosistema completo contempla tres partes:

| Parte | Estado | Repositorio |
|---|---|---|
| **Cliente** (socios del gimnasio): autenticación, sesión, inicio, reserva de clases, rutinas e historial, progreso corporal y metas, perfil, membresía, planes, pagos, checkout, asistencias, seguridad y privacidad | **En desarrollo activo (fase actual)** | Este repositorio (frontend) |
| **Administración** (gestión de socios, cobros presenciales, control de asistencia, aforo) | Fase posterior (**no empezar**) | Por definir |
| **Backend real** (FastAPI + PostgreSQL en Neon) | Pendiente de conectar | Repositorio separado |

- **Idioma:** toda la interfaz de usuario, mensajes de error/éxito, comentarios explicativos, documentación y mensajes de commit van en **español**. Los identificadores de código (variables, funciones, props, estados, claves internas) van en **inglés** (`user`, `session`, `isLoading`, `reload`), salvo los nombres de rutas y pantallas ya establecidos en español (`/clases`, `Inicio`, `MisReservas`, `DetalleClase`, `Asistencias`, `Seguridad`, `Privacidad`, `PagoDetalle`).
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
npm run lint       # ejecuta eslint . (debe terminar con 0 errores y 0 warnings)
npm run build      # compila el bundle de producción en dist/ (debe pasar siempre)
npm run preview    # sirve localmente el build de producción
```

**Antes de dar cualquier tarea por terminada:** `npm run lint` y `npm run build` limpios + verificación del flujo en vista móvil (~360–430 px).

### Usuarios de prueba (mock)

| Usuario | Credenciales / Cómo obtenerlo | `user.id` | Qué datos tiene sembrados |
|---|---|---|---|
| **Socio con datos (demo)** | `demo@gym.com` / `Gym12345` en `/login` | `1` | Membresía **Mensual** activa (vence en `hoy + 21 días`), **3 pagos históricos** (`pay-1` tarjeta hace 69d, `pay-2` yape hace 39d, `pay-3` tarjeta hace 9d), perfil con celular `987654321`, reservas pre-cargadas, 5 entrenamientos en historial (con pesos previos), 9 mediciones corporales en los últimos ~58 días (sin meta inicial ni registro de hoy), **asistencias de las últimas 12 semanas** (lun/mié/vie con corte en semana 7) y privacidad inicial (`promotions: false`, `reminders: true`, `deletion: null`). |
| **Socio nuevo (estados vacíos)** | Registrarse en `/registro` con cualquier correo distinto a `demo@gym.com` | `2` | **Sin datos previos:** sin membresía, sin pagos (puede aplicar cupón `PRIMERA20`), sin reservas, sin entrenamientos, sin medidas corporales, sin asistencias ni perfil guardado. Ideal para probar todos los `EmptyCard` y flujos de primera compra (`NO_MEMBERSHIP`). *(Nota: su contraseña en `auth.js` vive solo en memoria; al recargar la página el mock ya no puede verificarla en Seguridad.)* |

### Interruptores de prueba en `src/services/` (solo para depuración manual, deben quedar apagados en commits)

- `src/services/gym.js`: `FAIL = { membership: false, plans: false, payments: false }` y `SIMULATE_DECLINE = false` (simula rechazo bancario `PAYMENT_DECLINED`).
- `src/services/classes.js`: `SIMULATE_RACE_TYPE = null` (p. ej. `'spinning'` fuerza una condición de carrera en el primer intento para probar recarga de cupos reales).
- `src/services/routines.js`: `FAIL = { routine: false }` y `TODAY_OVERRIDE = null` (p. ej. `'dom'` para probar día de descanso aunque hoy no sea domingo).
- `src/services/progress.js`: `FAIL = { progress: false }`.
- `src/services/profile.js`: `FAIL = { profile: false }`.
- `src/services/attendance.js`: `FAIL = { attendance: false }`.
- `src/services/privacy.js`: `FAIL = { privacy: false }`.

---

## 4. Arquitectura general, árbol completo de `src/` y mapa de rutas

### Árbol completo de archivos en `src/` (97 archivos)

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
│   ├── calendar.js                           # Utilidades puras de meses 'YYYY-MM', semanas y títulos es-PE
│   ├── dates.js                              # Parseo local seguro, cálculos y formateo Intl (es-PE)
│   ├── measurements.js                       # Límites antropométricos, parseo decimal y validadores de progreso
│   ├── password.js                           # Cálculo de fortaleza de contraseña (0 a 3)
│   ├── profile.js                            # Normalización/validación de nombres, teléfono peruano e iniciales
│   ├── security.js                           # Reglas de cambio de contraseña (PASSWORD_RULES, validadores)
│   ├── session.js                            # Lectura/escritura/borrado seguro de sesión en localStorage
│   └── validators.js                         # Validadores de login, registro y formato de email
├── services/
│   ├── attendance.js                         # Consultas de asistencias, racha semanal y progreso semanal (solo lectura)
│   ├── auth.js                               # Login, registro, recuperación de clave y cambio con bloqueo temporal
│   ├── classes.js                            # Sesiones de clases, reservas, lista de espera y reglas horarias
│   ├── gym.js                                # Membresía, planes, cupones, checkout idempotente y comprobantes
│   ├── privacy.js                            # Consentimientos, descarga JSON y eliminación programada a 30 días
│   ├── profile.js                            # Lectura y actualización validada de datos personales
│   ├── progress.js                           # Historial corporal, IMC, alta/edición/borrado de hoy y meta de peso
│   └── routines.js                           # Plan semanal, racha, registro diario con series/pesos e historial
├── components/
│   ├── AttendanceCalendar.jsx                # Cuadrícula de calendario mensual accesible con leyenda
│   ├── AvailabilityBadge.jsx                 # Insignia de cupos / estado de clase (Reservada, En espera, Completo...)
│   ├── BottomSheet.jsx                       # Hoja modal inferior sobre <dialog> nativo con useId()
│   ├── ClassCard.jsx                         # Tarjeta resumen de una sesión de clase en el listado
│   ├── CouponField.jsx                       # Campo de código promocional validado contra applyCoupon (bloquea Enter)
│   ├── DayChips.jsx                          # Tira de 7 chips Lun–Dom para elegir día de rutina
│   ├── DayPicker.jsx                         # Selector horizontal de próximos 7 días para Clases
│   ├── DeleteAccountSheet.jsx                # Hoja de confirmación escrita (ELIMINAR) + aviso de membresía vigente
│   ├── DeleteMeasurementSheet.jsx            # Hoja de confirmación para borrar las medidas de hoy
│   ├── DiscardChangesSheet.jsx               # Hoja de confirmación para descartar cambios sin guardar en perfil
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
│   ├── MembershipPanel.jsx                   # Componente puro de presentación de las 4 fases de membresía
│   ├── NextClassCard.jsx                     # Tarjeta de próxima clase reservada para Inicio
│   ├── PageHeader.jsx                        # Cabecera con botón volver (y onBackClick opcional) y título
│   ├── PagePlaceholder.jsx                   # Pantalla temporal para módulos aún en construcción (p. ej. Qr)
│   ├── PasswordField.jsx                     # Campo contraseña sobre TextField con ojo local por instancia
│   ├── PasswordStrength.jsx                  # Barra visual de 3 niveles de seguridad de contraseña
│   ├── PaymentMethodPicker.jsx               # Selector accesible (radios) de medio de pago (Tarjeta / Yape)
│   ├── PlanCard.jsx                          # Tarjeta de plan con soporte isCurrent ("Tu plan actual" / Renovar)
│   ├── RequireAuth.jsx                       # Guardia de rutas privadas (redirige a /login o / tras logout)
│   ├── ReservationSheet.jsx                  # Hoja modal que traduce códigos ReservationError en acciones claras
│   ├── Skeleton.jsx                          # Bloque animado de carga configurable vía className
│   ├── StatusBadge.jsx                       # Insignia semántica de membresía (Activa, Por vencer, Vencida)
│   ├── SubmitButton.jsx                      # Botón primario ancho completo con estado isLoading
│   ├── SwitchRow.jsx                         # Botón interruptor accesible (role="switch") con estado en texto
│   ├── TabBar.jsx                            # Barra de navegación inferior fija de 5 pestañas
│   ├── TextField.jsx                         # Campo de texto genérico accesible con hint, error y endAction opcional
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
    │       ├── Perfil.jsx                    # Menú principal (6 opciones), avatar, membresía y cerrar sesión (/perfil)
    │       ├── EditarPerfil.jsx              # Edición de nombre/apellido/celular con confirmación al salir (/perfil/editar)
    │       ├── Membresia.jsx                 # Carga única de membresía + catálogo de planes (/perfil/membresia)
    │       ├── Pagos.jsx                     # Historial de pagos filtrable (?metodo=) hacia comprobantes (/perfil/pagos)
    │       ├── PagoDetalle.jsx               # Comprobante individual de pago (/perfil/pagos/:pagoId)
    │       ├── Asistencias.jsx               # Estadísticas, progreso semanal y calendario mensual (?mes=) (/perfil/asistencias)
    │       ├── Seguridad.jsx                 # Cambio de contraseña con requisitos, medidor y bloqueo (/perfil/seguridad)
    │       └── Privacidad.jsx                # Datos guardados, consentimientos, exportación JSON y borrado (/perfil/privacidad)
    ├── mod_2_catalogs/clases/
    │   ├── Clases.jsx                        # Horario filtrable por día y disciplina (/clases)
    │   ├── DetalleClase.jsx                  # Ficha de sesión: reservar, cancelar o lista de espera (/clases/:sesionId)
    │   └── MisReservas.jsx                   # Pestañas Próximas/Historial y cancelación confirmada (/clases/mis-reservas)
    ├── mod_3_routines/rutina/
    │   ├── Rutina.jsx                        # Plan semanal por día, racha, series/pesos y aviso sin guardar (/rutina)
    │   └── Historial.jsx                     # Últimos 20 entrenamientos registrados (/rutina/historial)
    ├── mod_4_workouts/inicio/
    │   ├── Inicio.jsx                        # Dashboard con saludo, pull-to-refresh, accesos y 3 secciones (/inicio)
    │   ├── MembershipSection.jsx             # Contenedor useAsync de membresía para Inicio y Perfil
    │   ├── NextClassSection.jsx              # Sección de próxima clase conectada a ReservationsContext
    │   ├── RoutineSection.jsx                # Sección autónoma de rutina de hoy para Inicio
    │   ├── Notificaciones.jsx                # Bandeja de avisos del gimnasio (/notificaciones)
    │   └── progreso/
    │       └── Progreso.jsx                  # Gráfico evolutivo, meta de peso, formulario hoy e historial (/progreso)
    ├── mod_5_analytics/
    │   └── NotFound.jsx                      # Página 404 para cualquier ruta inexistente (*)
    └── mod_6_checkout/checkout/
        └── Checkout.jsx                      # Resumen, cupón de descuento, pago idempotente y comprobante (/checkout/:planId)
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
| Privada (`RequireAuth`) | `AppShell` | `/perfil` | `Perfil` | Pestaña 5. Menú de 6 secciones. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/editar` | `EditarPerfil` | Edición de datos básicos con confirmación si hay cambios sin guardar. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/membresia` | `Membresia` | Estado actual + catálogo de planes marcando el plan vigente. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/pagos` | `Pagos` | Historial cronológico inverso filtrable con `?metodo=tarjeta\|yape`. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/pagos/:pagoId` | `PagoDetalle` | Comprobante individual (solo del usuario autenticado). |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/asistencias` | `Asistencias` | Progreso semanal, racha, visitas y calendario mensual (`?mes=YYYY-MM`). |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/seguridad` | `Seguridad` | Cambio de contraseña con medidor, requisitos y bloqueo temporal. |
| Privada (`RequireAuth`) | `AppShell` | `/perfil/privacidad` | `Privacidad` | Información de datos, consentimientos, descarga JSON y borrado a 30d. |
| Privada (`RequireAuth`) | `FocusLayout` (sin `TabBar`) | `/checkout/:planId` | `Checkout` | Flujo crítico de pago sin barra inferior, con cupón e idempotencia. |
| Comodín | Sin layout | `*` | `NotFound` | Pantalla 404 con enlace a `/inicio`. |

---

## 5. Referencia detallada archivo por archivo

### 5.1 Punto de entrada, estilos y layouts

- **`src/main.jsx`**: importa `@fontsource-variable/plus-jakarta-sans`, `./index.css` y monta `<StrictMode><App /></StrictMode>` sobre `#root`.
- **`src/index.css`**: importa Tailwind v4 (`@import "tailwindcss"`), define en `@theme` la fuente `--font-sans` y la paleta oficial (`--color-brand-50: #f7f4ff`, `brand-100: #ede6ff`, `brand-500: #7c3aed`, `brand-600: #6d28d9`, `brand-700: #5b21b6`, `--color-accent-400: #a3e635`, `accent-500: #84cc16`), suavizado tipográfico global y la animación `@keyframes sheet-up` para `dialog[open]` respetando `prefers-reduced-motion: reduce`.
- **`src/layouts/AppShell.jsx`**: envuelve las pantallas principales en `<ReservationsProvider>`, centra el contenido en `mx-auto min-h-dvh max-w-md bg-brand-50 pb-24`, renderiza `<Outlet />` y fija `<TabBar />` abajo.
- **`src/layouts/AuthLayout.jsx`**: recibe `{ title, subtitle, children, backTo = '/' }`. Muestra botón circular superior para regresar, `h1` grande y contenedor `max-w-md` para login, registro y recuperar clave.
- **`src/layouts/FocusLayout.jsx`**: contenedor limpio `mx-auto min-h-dvh max-w-md bg-brand-50` con `<Outlet />` y **sin** `TabBar` ni `ReservationsProvider`. Reservado para flujos críticos donde no queremos navegación lateral (`/checkout/:planId`).

### 5.2 Contextos y Hooks personalizados (`src/context/` y `src/hooks/`)

> Cada contexto se divide en **3 archivos** (`XContext.js`, `XProvider.jsx`, `useX.js`) para cumplir la regla `react-refresh/only-export-components` de ESLint.

- **`src/context/AuthContext.js` + `AuthProvider.jsx` + `src/hooks/useAuth.js`**:
  - Inicializa `user` de forma perezosa con `loadSession()`.
  - Expone `{ user, loggedOut, login, register, updateUser, logout }`:
    - `login(email, password)`: delega en `services/auth.login`, guarda sesión en `localStorage`, limpia `loggedOut` y devuelve el usuario.
    - `register(data)`: delega en `services/auth.register`, guarda sesión y devuelve el nuevo usuario (`id: 2`).
    - `updateUser(changes)`: fusiona cambios parciales (p. ej. `{ firstName, lastName }` tras editar perfil) en el estado `user` y en `localStorage` para que toda la app (como el saludo en `Inicio` y la tarjeta de `Perfil`) se actualice al instante sin reloguear.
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
  - `formatDayAndTime(isoDateTime)`: combina día abreviado y hora (`'mar, 7:00'`).
  - `formatWeekdayShort(isoDate)`: día corto (`'lun'`, `'mar'`, ...).
  - `dayOfMonth(isoDate)`: número del día del mes (`1`–`31`).
  - `formatTime(isoDateTime)`: hora `'HH:MM'` en formato 24 h (`hour12: false`).
- **`src/lib/calendar.js`**:
  - `WEEKDAYS`: arreglo `L, M, X, J, V, S, D` (semana inicia en lunes).
  - `isValidMonthKey(value)`: valida formato `'YYYY-MM'` (`01`–`12`), útil para limpiar `?mes=` de la URL.
  - `monthOf(isoDate)`: extrae `'YYYY-MM'` con `.slice(0, 7)`.
  - `shiftMonth(monthKey, delta)`: suma/resta meses delegando en `Date(year, month - 1 + delta, 1)` para cruzar años automáticamente.
  - `buildMonth(monthKey)`: devuelve `{ blanks, days }` alineado a lunes (`(getDay() + 6) % 7`) y usando día `0` del mes siguiente para obtener la cantidad exacta de días.
  - `formatMonthTitle(monthKey)`: formato largo capitalizado en `es-PE` (p. ej. `'Diciembre de 2026'`).
  - `startOfWeek(isoDate)`: devuelve la fecha `'YYYY-MM-DD'` del lunes de esa semana.
- **`src/lib/validators.js`**:
  - `validateEmail(email)`: valida presencia y patrón básico `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
  - `validateLogin({ email, password })`: devuelve `{ email?, password? }`.
  - `validateRegister(values)`: exige `firstName`, `lastName`, `email` válido, `password` ≥ 8 caracteres con al menos una letra ASCII (`/[A-Za-z]/`) y un número (`/\d/`), `confirmPassword` idéntica y `acceptTerms === true`.
- **`src/lib/password.js`**:
  - `getPasswordStrength(password)`: devuelve `0` (vacía), `1` (débil: < 8 chars o ≤ 2 puntos), `2` (media: 3 puntos) o `3` (fuerte: ≥ 4 puntos), sumando puntos por longitud ≥ 8 (base 1), ≥ 12, letras, números y símbolos. Lo usan `PasswordStrength.jsx` en `Registro` y `Seguridad`.
- **`src/lib/security.js`**:
  - `PASSWORD_RULES`: 4 reglas Unicode (`length >= 8`, mayúscula `/\p{Lu}/u`, minúscula `/\p{Ll}/u`, número `/\d/`).
  - `getPasswordChecks(password)`: devuelve `[{ id, label, ok }]` para la lista de requisitos en vivo.
  - `validateNewPassword(password)`: devuelve `''` si cumple las 4 reglas o `'La contraseña no cumple los requisitos.'`.
  - `validatePasswordChange({ current, next, confirm })`: devuelve `{ current?, next?, confirm? }`, exigiendo además que `next !== current`.
- **`src/lib/measurements.js`**:
  - `LIMITS`: `weightKg` (`20`–`300` kg, obligatorio), `heightCm` (`100`–`250` cm, obligatorio), `bodyFatPercent` (`3`–`60` %, opcional), `waistCm` (`40`–`200` cm, opcional).
  - `parseDecimal(text)`: acepta punto o coma decimal (`'62,5'` → `62.5`), devuelve `null` si está vacío y `NaN` si es inválido.
  - `validateMeasurement(values)`: valida medidas contra `LIMITS` y retorna mapa `{ [key]: mensaje }`.
  - `validateWeightGoal(value)`: valida la meta de peso entre `20` y `300` kg (`''` si es válida).
- **`src/lib/profile.js`**:
  - `NAME_LIMITS = { min: 2, max: 40 }`, `NAME_PATTERN` (Unicode `\p{L}`), `PHONE_PATTERN = /^9\d{8}$/`.
  - `normalizePhone(text)`, `cleanName(text)`, `validateProfile({ firstName, lastName, phone })`, `getInitials(firstName, lastName)`.
- **`src/lib/billing.js`**:
  - `PAYMENT_METHODS`: `[{ id: 'tarjeta', label: 'Tarjeta de crédito o débito', short: 'Tarjeta' }, { id: 'yape', label: 'Yape', short: 'Yape' }]`.
  - `methodShortLabel(methodId)`: devuelve `'Tarjeta'` o `'Yape'`.
  - `formatMoney(cents)`: formatea **céntimos enteros** a soles peruanos (`12000` → `'S/ 120.00'`). El dinero jamás se opera en punto flotante.

### 5.4 Servicios simulados — "Backend falso" (`src/services/`)

Todos simulan latencia real con `wait(ms)`, generan fechas dinámicas relativas a **hoy** y lanzan errores tipados con propiedad `.code` para que la UI decida por código:

1. **`src/services/auth.js`** *(contraseñas y contador de fallos viven **solo en memoria**, jamás en `localStorage`)*:
   - `passwords = { 1: 'Gym12345' }`, `MAX_FAILED_ATTEMPTS = 5`, `LOCK_MINUTES = 15`, `failedAttempts = {}`.
   - Clase `AuthError(code, message, retryInMinutes = null)` + helper `lockedError(msLeft)`.
   - `login(email, password)`: valida `demo@gym.com` contra `passwords[1]` (si el usuario cambió la clave en esa sesión de memoria, la nueva es la válida).
   - `register(data)`: rechaza `demo@gym.com`, memoriza `passwords[2] = data.password` en memoria y devuelve `{ id: 2, ... }`.
   - `changePassword(userId, currentPassword, newPassword)` — orden estricto:
     1. Comprueba bloqueo activo (`msLeft > 0` → `TOO_MANY_ATTEMPTS` antes de mirar la contraseña para no dar pistas).
     2. Comprueba contraseña actual (`passwords[userId] === undefined` o distinta → **fallar cerrado**): suma intento; al 5.º fallo fija `lockedUntil` a 15 min y lanza `TOO_MANY_ATTEMPTS`, si no lanza `WRONG_PASSWORD`.
     3. Al acertar la actual, reinicia `failedAttempts[userId]` a cero.
     4. Revalida `validateNewPassword` (`WEAK_PASSWORD`) y `newPassword === currentPassword` (`SAME_PASSWORD`), y actualiza `passwords[userId]`.
   - `requestPasswordReset(_email)`: silenciado en lint con comentario explicativo; siempre resuelve `{ ok: true }` (anti-enumeración).

2. **`src/services/gym.js`** (clave `localStorage`: `'gym-billing'`):
   - Clase `GymError(code, message)`.
   - Catálogo `PLANS`: `mensual` (30d, `12000` = S/ 120.00), `trimestral` (90d, `30000` = S/ 300.00), `anual` (365d, `96000` = S/ 960.00).
   - Cupones en servidor `COUPONS`: `'GYM10'` (10 %) y `'PRIMERA20'` (20 %, `firstPurchaseOnly: true`). Helper interno `calcDiscount(account, plan, rawCode)` opera en céntimos enteros (`Math.round`).
   - `getMembership(userId)`: devuelve `{ planId, plan, endDate }` o `null`.
   - `getPlans()`: devuelve `PLANS`.
   - `getCheckoutSummary(userId, planId)`: busca plan (`NOT_FOUND`) y calcula `{ plan, startDate, endDate, extendsCurrent }` (suma días si `daysUntil(endDate) > 0`).
   - `getPayments(userId)`: lista de más reciente a más antiguo.
   - `getPayment(userId, paymentId)`: busca **solo** dentro de `readStore()[userId]?.payments`; si no existe o pertenece a otro usuario, responde igual (`NOT_FOUND`) para evitar enumeración.
   - `applyCoupon(userId, planId, couponCode)`: valida sin guardar (`NOT_FOUND`, `INVALID_COUPON`, `COUPON_NOT_ELIGIBLE`).
   - `purchasePlan(userId, planId, method, couponCode = '', idempotencyKey = '')` — orden estricto:
     1. Valida formato de `idempotencyKey` (`^[A-Za-z0-9-]{8,64}$`, rechaza `''`, `'__proto__'`, etc. con `INVALID_REQUEST`).
     2. Lee `store` y busca `account.idempotency` con `Object.hasOwn(...)`; si ya existe, retorna el `{ payment, membership }` original sin cobrar de nuevo. *(Lectura y escritura ocurren sin `await` intermedio).*
     3. Valida plan (`NOT_FOUND`), método (`INVALID_METHOD`), recalcula cupón (`calcDiscount`, nunca confía en montos del cliente) y revisa `SIMULATE_DECLINE` (`PAYMENT_DECLINED` **sin** guardar la clave para permitir reintento).
     4. Persiste `membership`, el nuevo `payment` (`amountCents: discount.totalCents`, `couponCode`, `discountCents`) y guarda el resultado en `idempotency[idempotencyKey]`.

3. **`src/services/profile.js`** (clave `localStorage`: `'gym-profile'`):
   - Clase `ProfileError(code, message, fields = {})`.
   - `getProfile(userId)`: devuelve `{ firstName, lastName, phone }` (semilla para `userId === 1`) o `null` si aún no completó su perfil.
   - `updateProfile(userId, values)`: limpia nombres (`cleanName`), normaliza teléfono (`normalizePhone`), valida (`INVALID_DATA` con `fields`) y persiste sin tocar el email.

4. **`src/services/attendance.js`** *(solo lectura, sin escritura y sin clave `localStorage`)*:
   - Constante de negocio: `MIN_VISITS_PER_WEEK = 3`. Clase `AttendanceError(code, message)`.
   - Genera visitas relativas a hoy para usuario `1` (últimas 12 semanas lun/mié/vie, con corte en semana 7 para visualizar racha) y lista vacía para usuario `2`.
   - `getAttendance(userId, requestedMonth = null)`: valida formato `isValidMonthKey` (`INVALID_MONTH`), nunca muestra meses futuros (clampa a `currentMonth`) y devuelve `{ today, month, currentMonth, firstMonth, visits, stats: { visitsInMonth, totalVisits, streakWeeks }, week: { visits, goal } }`. Tanto `streakWeeks` como `week` se calculan en el servidor respecto a `today` aunque el calendario muestre otro mes.

5. **`src/services/privacy.js`** (clave `localStorage`: `'gym-privacy'`):
   - Constantes: `DELETION_GRACE_DAYS = 30`, `CONFIRMATION_WORD = 'ELIMINAR'`, `DEFAULT_CONSENTS = { promotions: false, reminders: true }`. Clase `PrivacyError(code, message)`.
   - `getPrivacy(userId)`: devuelve `{ consents, deletion, membershipEndDate }` consultando `getMembership(userId)` y decidiendo `isActive` (`daysUntil(endDate) > 0`) en el servidor.
   - `updateConsent(userId, key, value)`: solo acepta llaves de `DEFAULT_CONSENTS` con valor booleano (`INVALID_DATA`).
   - `exportMyData(userId)`: reúne `profile`, `membership`, `payments` y `consents` vía `Promise.all` (jamás incluye contraseñas) y retorna `{ filename, content }`.
   - `requestAccountDeletion(userId, confirmation)`: revalida `CONFIRMATION_WORD` sin distinguir mayúsculas (`INVALID_CONFIRMATION`) y programa `deletion.scheduledFor` a `+30 días` (idempotente si ya existía).
   - `cancelAccountDeletion(userId)`: limpia `deletion: null`.

6. **`src/services/classes.js`** (clave `localStorage`: `'gym-reservations'`):
   - Constantes: `CANCEL_LIMIT_HOURS = 2`, `WEEKLY_LIMIT = 3`, `CLASS_TYPES` (`all`, `spinning`, `yoga`, `funcional`, `zumba`, `box`). Clase `ReservationError(code, message)`.
   - Genera sesiones de `-7` a `+13` días (cruce deliberado mar/jue Zumba vs Boxeo).
   - `getSessions(userId, date, type = 'all')`, `getSession(userId, sessionId)`, `getMyReservations(userId)`, `getNextReservation(userId)`.
   - `reserveSession(userId, sessionId)`: `NOT_FOUND` → `CLASS_STARTED` → `NO_MEMBERSHIP` → `MEMBERSHIP_EXPIRED` → `ALREADY_RESERVED` → `TIME_CONFLICT` → `WEEKLY_LIMIT` → `FULL`. Promueve desde lista de espera si correspondía.
   - `joinWaitlist(userId, sessionId)` y `cancelReservation(userId, sessionId)` (`TOO_LATE` si faltan < 2 h en confirmadas).

7. **`src/services/routines.js`** (clave `localStorage`: `'gym-workouts'`):
   - `WEEK_DAYS` (`lun`..`dom`), `PLAN` (`Fuerza — 6 días`, domingo descanso, 20 ejercicios), `WorkoutError`.
   - `getRoutine(userId)`, `getWorkoutHistory(userId)`, `getTodayRoutine(userId)`, `saveWorkout(userId, dayKey, completed, weights = {})` (`NO_ROUTINE` → `NOT_FOUND` → `NOT_TODAY` → `INVALID_DATA` → `INVALID_WEIGHT` → `ALREADY_LOGGED` → `EMPTY_WORKOUT`).

8. **`src/services/progress.js`** (claves `localStorage`: `'gym-measurements'` y `'gym-weight-goal'`):
   - `MeasurementError(code, message, fields = {})`.
   - `getProgress(userId)`, `saveMeasurement(userId, values)`, `updateMeasurement(userId, values)`, `saveWeightGoal(userId, goalKg)`, `deleteMeasurement(userId, date)`.

### 5.5 Componentes reutilizables (`src/components/`, 40 archivos)

#### Navegación, guardias y estructura
- **`RequireAuth.jsx`**: si `!user && loggedOut` redirige a `/`; si `!user` redirige a `/login` guardando `state={{ from: location }}`; si hay sesión renderiza `<Outlet />`.
- **`GuestOnly.jsx`**: si `user` existe, redirige a `/inicio`; si no, renderiza `<Outlet />`.
- **`TabBar.jsx`**: barra inferior fija (`Inicio`, `Clases`, `Rutina`, `Progreso`, `Perfil`) con `NavLink`, estado activo visual y `pb-[env(safe-area-inset-bottom)]`.
- **`PageHeader.jsx`**: cabecera reutilizable `{ title, backTo = '/perfil', backLabel = 'Perfil', onBackClick }` con `<Link>` táctil `size-11` y `<h1>`. Permite interceptar el regreso (p. ej. `EditarPerfil`).
- **`PagePlaceholder.jsx`**: plantilla limpia para pantallas pendientes (`icon`, `title`, `description`, `backTo`).

#### Estados de carga, vacío, error y hojas modales
- **`Skeleton.jsx`**: bloque animado configurable con `className`.
- **`ErrorState.jsx`**: tarjeta `role="alert"` con `TriangleAlert`, `message` y botón opcional `onRetry` ("Reintentar").
- **`EmptyCard.jsx`**: tarjeta con borde punteado, `message` y `<Link>` opcional (`actionLabel`, `to`).
- **`BottomSheet.jsx`**: **único modal permitido en el proyecto.** Envuelve `<dialog>` nativo sincronizando `showModal()`/`close()` con `open`, genera id único con `useId()` para `aria-labelledby`, cierra en backdrop/`Escape` y expone `{ open, onClose, title, children }`.
- **`DiscardChangesSheet.jsx`**: hoja modal sobre `BottomSheet` (`{ open, onKeepEditing, onDiscard }`) para confirmar descarte de cambios sin guardar.
- **`DeleteAccountSheet.jsx`**: hoja modal sobre `BottomSheet` (`{ open, userId, membershipEndDate, onClose, onRequested }`) que monta `DeleteContent` solo cuando `open` es `true`, exige escribir `ELIMINAR` (case-insensitive) y muestra `<p role="note">` ámbar si `membershipEndDate` existe.

#### Formularios de cuenta, genéricos y accesibles
- **`FormField.jsx`**: campo usado en `Login`, `Registro` y `Recuperar` (con toggle de contraseña y `aria-invalid`/`aria-describedby`).
- **`TextField.jsx`**: campo controlado reutilizable `{ label, optional = false, hint, error, endAction = null, ...inputProps }` que usa `useId()`, combina `hint` + `error` en `aria-describedby` y reserva espacio (`pr-14`) cuando recibe `endAction`.
- **`PasswordField.jsx`**: envuelve `TextField` con estado local `isVisible` y botón `type="button"` (`size-11`, `Eye`/`EyeOff`, `aria-pressed`, `aria-label`) independiente por campo.
- **`PasswordStrength.jsx`**: barra de 3 tramos (`Débil`, `Media`, `Fuerte`) basada en `lib/password.js`.
- **`SubmitButton.jsx`**: botón primario redondeado (`bg-brand-600`) con estado `isLoading`.
- **`SwitchRow.jsx`**: `<button type="button" role="switch" aria-checked={checked}>` controlado (`{ label, description, checked, onChange, disabled }`) con indicador de color + texto (`"Activado"` / `"Desactivado"`).

#### Membresía, planes y facturación
- **`MembershipCard.jsx`**: tarjeta visual del plan con `StatusBadge`, toggle de detalles (`Ver detalles`) y vencimiento.
- **`StatusBadge.jsx`**: insignia de estado (`active` → `'Activa'`, `expiring` → `'Por vencer'`, `expired` → `'Vencida'`).
- **`ExpiryNotice.jsx`**: banner `role="status"` cuando la membresía vence en ≤ 7 días o ya venció.
- **`MembershipPanel.jsx`**: componente puro de presentación (`{ membership, error, isLoading, isRefreshing, onRetry }`) que renderiza las 4 fases de membresía (`Skeleton`, `ErrorState`, `EmptyCard` hacia `/perfil/membresia`, `MembershipCard` + `ExpiryNotice`). Reutilizado por `MembershipSection` y `Membresia`.
- **`PlanCard.jsx`**: recibe `{ plan, isCurrent = false }`; si `isCurrent` usa `ring-2 ring-brand-600`, badge `"Tu plan actual"` y enlace `"Renovar {plan.name}"` en lugar de `"Elegir {plan.name}"`.
- **`PaymentMethodPicker.jsx`**: `<fieldset>` de radios accesibles para `'tarjeta'` y `'yape'`.
- **`CouponField.jsx`**: entrada de código promocional dentro de `CheckoutForm`; valida contra `applyCoupon`, bloquea `Enter` con `event.preventDefault()` para no enviar el pago sin querer y permite quitar el cupón aplicado.

#### Clases, Rutinas, Asistencias y Progreso
- **`DayPicker.jsx`**, **`TypeFilter.jsx`**, **`ClassCard.jsx`**, **`AvailabilityBadge.jsx`**, **`NextClassCard.jsx`**, **`ReservationSheet.jsx`**: catálogo de 7 días, filtros por disciplina, tarjetas atenuadas al iniciar, próxima clase y resolución por código de `ReservationError`.
- **`TodayRoutineCard.jsx`**, **`DayChips.jsx`**, **`ExerciseRow.jsx`**, **`WorkoutTracker.jsx`**: resumen del día, tira semanal con marca de días entrenados, seguimiento de series/pesos e historial.
- **`AttendanceCalendar.jsx`**: calendario mensual puro (`month`, `visitDates`, `today`) con `Set`, `aria-current="date"`, `(asististe)`/`(hoy)` en `sr-only` y leyenda visual.
- **`LineChart.jsx`**, **`MeasureField.jsx`**, **`MeasurementForm.jsx`**, **`WeightGoalSheet.jsx`**, **`DeleteMeasurementSheet.jsx`**: gráfico SVG accesible con línea de meta, formulario dual crear/editar de hoy y hojas modales de meta y borrado.

### 5.6 Pantallas por módulo (`src/pages/`, 26 archivos)

#### `mod_1_auth/auth/` — Autenticación, acceso y Perfil
- **`Bienvenida.jsx` (`/`)**, **`Login.jsx` (`/login`)**, **`Registro.jsx` (`/registro`)**, **`Recuperar.jsx` (`/recuperar`)**, **`Qr.jsx` (`/qr`)**: acceso público, sesión inicial, recuperación anti-enumeración y placeholder para QR.
- **`perfil/Perfil.jsx` (`/perfil`)**: tarjeta de iniciales, `<MembershipSection />`, menú de 6 secciones (`Editar perfil`, `Membresía y planes`, `Historial de pagos`, `Asistencias`, `Seguridad`, `Privacidad`) y botón cerrar sesión.
- **`perfil/EditarPerfil.jsx` (`/perfil/editar`)**: `ProfileForm` renderiza su propio `<PageHeader onBackClick={handleBackClick} />` (en carga/error lo dibuja `EditarPerfil`), protege cambios sin guardar con `DiscardChangesSheet` (saltándose la guarda si `isRefreshing` para evitar falsos positivos tras guardar) y sincroniza `updateUser({ firstName, lastName })`.
- **`perfil/Membresia.jsx` (`/perfil/membresia`)**: realiza **una** sola llamada a `getMembership(user.id)`, dibuja `<MembershipPanel />`, deriva `currentPlanId` (solo si `daysUntil(endDate) > 0`) y lo pasa a `<PlansSection />` (carga independiente con `getPlans`).
- **`perfil/Pagos.jsx` (`/perfil/pagos`)**: filtra pagos de forma derivada mediante `?metodo=` (`todos` | `tarjeta` | `yape`) validado en `FILTERS` (`replace: true`), distingue vacío total vs vacío por filtro y enlaza cada fila con `<Link>` + `ChevronRight` hacia `/perfil/pagos/:pagoId`.
- **`perfil/PagoDetalle.jsx` (`/perfil/pagos/:pagoId`)**: consulta `getPayment(user.id, pagoId)` (misma respuesta `NOT_FOUND` sin Reintentar para ids inexistentes o ajenos) y muestra plan, monto, estado, fecha, método y número de comprobante.
- **`perfil/Asistencias.jsx` (`/perfil/asistencias`)**: valida `?mes=` con `isValidMonthKey`, muestra las 3 estadísticas, `<WeekProgress />` (`role="progressbar"`, derivado de `attendance.week` calculado en el servidor), calendario con flechas limitadas entre `firstMonth` y `currentMonth` (`aria-live="polite"`) y lista textual de visitas del mes.
- **`perfil/Seguridad.jsx` (`/perfil/seguridad`)**: formulario con `<PasswordField>` para actual/nueva/confirmación, `<PasswordStrength>` + requisitos en vivo, validación local y manejo por `AuthError.code` (`TOO_MANY_ATTEMPTS` con aviso ámbar y `"Intentar de nuevo"`, `WRONG_PASSWORD`, `WEAK_PASSWORD`, `SAME_PASSWORD`); vacía los campos al guardar.
- **`perfil/Privacidad.jsx` (`/perfil/privacidad`)**: muestra `STORED_DATA`, interruptores `<SwitchRow>` controlados por `updateConsent`, descarga de JSON en memoria (`Blob` + `URL.createObjectURL` + `revokeObjectURL`), y bloque de eliminación con aviso ámbar a 30 días + cancelación o `<DeleteAccountSheet />`.

#### `mod_2_catalogs/clases/` — Catálogo y reservas de clases
- **`Clases.jsx` (`/clases`)**: filtros `?dia=` y `?tipo=` en `useSearchParams` (`replace: true`).
- **`DetalleClase.jsx` (`/clases/:sesionId`)**: reserva, lista de espera, cancelación y sincronización con `reloadReservations()`.
- **`MisReservas.jsx` (`/clases/mis-reservas`)**: pestañas Próximas/Historial, confirmación en `BottomSheet` y manejo de `ReservationSheet`.

#### `mod_3_routines/rutina/` y `mod_4_workouts/inicio/` — Rutina, Inicio, Notificaciones y Progreso
- **`Rutina.jsx` (`/rutina`)** y **`Historial.jsx` (`/rutina/historial`)**: plan diario `?dia=lun..dom`, racha semanal, series, pesos por ejercicio, confirmación al cambiar de día sin guardar y últimos 20 entrenamientos.
- **`Inicio.jsx` (`/inicio`)**, **`MembershipSection.jsx`**, **`NextClassSection.jsx`**, **`RoutineSection.jsx`**, **`Notificaciones.jsx` (`/notificaciones`)**: saludo por hora local, `usePullToRefresh` + botón actualizar, accesos rápidos y 3 secciones independientes.
- **`Progreso.jsx` (`/progreso`)**: gráfico `LineChart` interactivo (`?metrica=`, `?rango=`), meta de peso (`WeightGoalSheet`), formulario crear/actualizar hoy (`MeasurementForm` con `key={formKey}`) e historial con borrado exclusivo del día actual (`DeleteMeasurementSheet`).

#### `mod_5_analytics/` y `mod_6_checkout/checkout/`
- **`NotFound.jsx` (`*`)**: página 404 con enlace a `/inicio`.
- **`Checkout.jsx` (`/checkout/:planId`)**: corre dentro de `FocusLayout`, monta `<CheckoutForm key={summary.plan.id}>`, integra `<CouponField>` recalculando `totalCents` derivado, genera clave única de intento por clic (`attemptKeyRef` con `crypto.randomUUID?.()` + fallback local, limpiándose solo ante `GymError` y nunca ante fallos de red) y muestra comprobante final.

---

## 6. Claves de `localStorage` y estado en memoria

Todo acceso a `localStorage` va en `try/catch`:

| Clave | Archivo dueño | Qué guarda y estructura |
|---|---|---|
| `gym-session` | `src/lib/session.js` | Sesión activa: `{ id, firstName, lastName, email }`. Se borra en `logout()`. |
| `gym-billing` | `src/services/gym.js` | Mapa por `userId`: `{ [userId]: { membership: { planId, plan, endDate } \| null, payments: [{ id, date, planName, amountCents, couponCode?, discountCents?, method, status }], idempotency?: { [key]: { payment, membership } } } }`. |
| `gym-profile` | `src/services/profile.js` | Mapa por `userId`: `{ [userId]: { firstName, lastName, phone } }`. |
| `gym-reservations` | `src/services/classes.js` | Mapa por `userId`: `{ [userId]: { reserved: [sessionId, ...], waitlist: [sessionId, ...] } }`. |
| `gym-workouts` | `src/services/routines.js` | Mapa por `userId`: `{ [userId]: [{ date: 'YYYY-MM-DD', dayKey, setsDone, totalSets, completed: { [exId]: sets }, weights: { [exId]: kg } }] }`. |
| `gym-measurements` | `src/services/progress.js` | Mapa por `userId`: `{ [userId]: [{ date: 'YYYY-MM-DD', weightKg, heightCm, bodyFatPercent: number \| null, waistCm: number \| null }] }`. |
| `gym-weight-goal` | `src/services/progress.js` | Mapa por `userId`: `{ [userId]: number }` (meta en kg; la clave se borra al quitar la meta). |
| `gym-privacy` | `src/services/privacy.js` | Mapa por `userId`: `{ [userId]: { consents: { promotions: boolean, reminders: boolean }, deletion: { scheduledFor: 'YYYY-MM-DD' } \| null } }`. |

- **Solo en memoria (jamás en `localStorage`):** contraseñas simuladas (`passwords`) y bloqueo por intentos fallidos (`failedAttempts`) en `src/services/auth.js`. Al recargar el navegador vuelven a su estado inicial.
- **Generado al vuelo (sin almacenamiento):** asistencias de prueba en `src/services/attendance.js`.

---

## 7. Convenciones de código y patrones obligatorios en React

- **Estilo de código:** funciones declaradas (`function Componente() {}`), `export default` para componentes y páginas, `export function` para hooks, utilidades y servicios; comillas simples `'...'`; **sin punto y coma**; indentación de **2 espacios**.
- **Nombres:** componentes y páginas en `PascalCase.jsx`; hooks en `useCamelCase.js` (`.js` si no usan JSX); utilidades y servicios en `camelCase.js`.
- **Estado mínimo y derivado:**
  - Todo valor deducible de props, URL o respuesta del servidor (`isDirty`, `totalCents`, `currentPlanId`, `visiblePayments`, `percent`, `done`, `errors`, `checks`) **se deriva en el render**, nunca se duplica en `useState` ni se sincroniza en `useEffect`.
  - **Patrón `base + edits`** en formularios precargados (`EditarPerfil.jsx`, `MeasurementForm.jsx`).
  - **Patrón de montaje condicional o `key`** para reiniciar formularios/hojas (`{open && <DeleteContent />}` en `DeleteMeasurementSheet`/`DeleteAccountSheet`, `key={summary.plan.id}` en `CheckoutForm`, `key={formKey}` en `MeasurementForm`).
- **Pureza del render:** prohibido llamar `new Date()`, `Date.now()`, `Math.random()` o `crypto.randomUUID()` directamente en el cuerpo del render. Las claves de intento van en manejadores de eventos (`handleSubmit`) usando `useRef`; las fechas relativas vienen del servidor.
- **HTML válido:** nunca anidar `<button>` dentro de `<Link>` ni `<Link>` dentro de `<button>`. Listas con `key` estable.
- **Las 4 fases obligatorias de carga (`useAsync`):**
  1. `isLoading` → `Skeleton` con proporciones del contenido final.
  2. `error` / `errorCode` → `ErrorState` (sin botón Reintentar si es error definitivo como `NOT_FOUND`).
  3. Vacío (`null` o `length === 0`) → `EmptyCard` con acción clara.
  4. Datos → contenido atenuado con `opacity-60 transition-opacity` cuando `isRefreshing` es `true`.
- **Mutaciones / acciones:** estado `isSubmitting` deshabilitando `<fieldset>` o botón, `try / catch / finally`, decisión estricta por **`err.code`** (nunca por `err.message`) y recarga (`reload()`) cuando aplique.
- **Estado en la URL:** filtros y vistas compartibles (`?dia=`, `?tipo=`, `?metrica=`, `?rango=`, `?metodo=`, `?mes=`) en `useSearchParams`, clonando `new URLSearchParams(searchParams)`, borrando parámetros por defecto para mantener URLs limpias, usando `{ replace: true }` y **validando siempre** el valor leído.

---

## 8. Diseño, UX (mobile-first) y accesibilidad

- **Móvil primero:** pensado para **360–430 px**; centrado en `max-w-md` en escritorio.
- **Paleta estricta (`src/index.css`):** `brand-50/100/500/600/700`, `accent-400/500`, `slate-*`, `emerald-*` (éxito/activo/cumplido), `amber-*` (advertencia preventiva/por vencer) y `red-*` (error/destructivo).
- **Táctil y tipografía:** áreas ≥ **44×44 px** (`min-h-11` / `size-11`), feedback `active:scale-95` / `active:scale-[0.98]`, fuente mínima **16 px** (`text-base`) en inputs móviles y anchos dinámicos de barras de progreso en `style={{ width }}` (no clases Tailwind armadas por concatenación).
- **Accesibilidad obligatoria:**
  - Estado = **color + texto/ícono** (nunca solo color).
  - `aria-label` en botones solo-ícono; `aria-hidden="true"` en elementos decorativos; `sr-only` para contexto de lectores de pantalla (p. ej. días del calendario o requisitos).
  - `role="alert"` en errores, `role="status"` en avisos de éxito/estado, `role="note"` en advertencias contextuales dentro de hojas, `role="switch"` en interruptores, `role="progressbar"` en barras de progreso y `aria-live="polite"` en encabezados cambiantes sin quitarles su jerarquía `<h2>`.
  - Respetar `env(safe-area-inset-bottom)` en barras fijas inferiores.

---

## 9. Seguridad (no negociable)

1. **El servidor es la única autoridad:** guardias de ruta, botones deshabilitados y validaciones en cliente son **solo UX**. Precios, cupones, idempotencia de pagos, vigencia de membresía, racha/progreso semanal, bloqueo por intentos fallidos, cancelaciones y ventana de "solo hoy" se deciden en el servicio/backend.
2. **Integridad e idempotencia en pagos:** el cliente envía únicamente `planId`, `method`, texto de `couponCode` y `idempotencyKey`. El dinero se calcula en **céntimos enteros**. Un `GymError` reinicia la clave de intento; un error desconocido la conserva para evitar doble cobro al reintentar.
3. **Sin secretos en el navegador:** prohibido guardar contraseñas, tokens reales o tarjetas en `localStorage`/`sessionStorage`. En el mock, las contraseñas y bloqueos viven solo en memoria; con FastAPI se usarán hashes en BD y cookies `HttpOnly`.
4. **Anti-enumeración y fallar cerrado:** `/recuperar` responde igual exista o no el correo; `/perfil/pagos/:pagoId` responde `NOT_FOUND` tanto para ids inexistentes como de otro usuario; `changePassword` rechaza (`WRONG_PASSWORD`) cuando el mock no conoce la clave y verifica el bloqueo **antes** de comprobar la contraseña actual.
5. **Privacidad y acciones destructivas:** consentimientos de marketing apagados por defecto (`promotions: false`), exportación JSON sin secretos, y eliminación con confirmación escrita (`ELIMINAR`) + plazo de gracia de 30 días cancelable.
6. **Entradas no confiables y XSS:** validar toda entrada de URL o formulario; prohibido `dangerouslySetInnerHTML`, `console.log` con datos personales y `.env` en el repositorio.

---

## 10. Flujo de trabajo con Git y reglas operativas para agentes

### Git y Pull Requests
- **Prohibido commitear directo a `main`.** Siempre partir de `main` actualizado y crear una rama descriptiva: `feature/<tema>`, `fix/<tema>` o `docs/<tema>`.
- **Commits pequeños y atómicos en español** siguiendo Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Cada rama se integra mediante **Pull Request hacia `main`**. Nunca usar `push --force` sobre ramas compartidas ni añadir al commit archivos de documentación temporal locales que no pertenezcan al encargo.

### Cómo debe ejecutar un encargo cualquier agente
1. **Leer el encargo completo** antes de editar.
2. **Explorar los archivos reales** involucrados y reutilizar componentes/hooks/utilidades ya existentes.
3. **Hacer cambios mínimos y enfocados:** tocar solo lo autorizado por el encargo; si algo contradice al código real, **detenerse y preguntar/reportar**.
4. **Verificar:** correr `npm run lint`, `npm run build` y pruebas lógicas de servicio cuando apliquen.
5. **Entregar reporte conciso** (~25 líneas máx.): rutas reales modificadas, checklist ✅/❌, resultado de `lint`/`build`, desviaciones justificadas y explicación didáctica breve.

### Prohibido salvo autorización explícita del encargo
- Instalar o cambiar dependencias; modificar `package.json`, `vite.config.js`, `eslint.config.js` o los tokens de `src/index.css`.
- Alterar `AuthProvider`, `RequireAuth`, `session.js` o servicios fuera de lo pedido.
- Empezar código del panel de **administración** o del **backend**.

---

## 11. Estado actual del proyecto, detalles técnicos conocidos y hoja de ruta

### Módulos completados hasta hoy (`main`)
- **Base y Autenticación:** diseño mobile-first con Tailwind v4, `Bienvenida`, `Login`, `Registro`, `Recuperar`, `AuthContext` persistente y guardias `RequireAuth` / `GuestOnly`.
- **Inicio y Notificaciones:** dashboard por secciones independientes (`MembershipSection`, `NextClassSection`, `RoutineSection`), esqueletos, pull-to-refresh táctil + botón manual y bandeja `/notificaciones`.
- **Clases y Reservas:** selector de 7 días y filtro de disciplina en URL, `DetalleClase`, `MisReservas` (Próximas/Historial), `ReservationsContext`, lista de espera, límite semanal (3), cruce horario, bloqueo de clases iniciadas, cancelación con confirmación previa y manejo de carrera.
- **Rutina e Historial:** plan semanal de 6 días + descanso (`?dia=`), racha semanal, series completadas, peso levantado (kg) con referencia previa, protección ante cambio de día sin guardar e historial (`/rutina/historial`).
- **Progreso Corporal:** gráfico `LineChart` interactivo (`?metrica=`, `?rango=`), IMC, meta de peso (`WeightGoalSheet`), creación/edición de medidas de hoy (`MeasurementForm`) y borrado confirmado exclusivo de hoy (`DeleteMeasurementSheet`).
- **Perfil completo (Lecciones 9 y 10):** avatar e identidad (`Perfil` con 6 secciones), edición con confirmación al salir sin guardar (`EditarPerfil` + `DiscardChangesSheet`), membresía con carga única y marca de `"Tu plan actual"` (`Membresia` + `MembershipPanel` + `PlanCard`), historial filtrable (`Pagos` con `?metodo=`), comprobante individual anti-enumeración (`PagoDetalle`), asistencias con progreso semanal y calendario mensual (`Asistencias` + `AttendanceCalendar`), seguridad con ojo por campo, medidor, requisitos en vivo y bloqueo tras 5 fallos (`Seguridad` + `PasswordField` + `PasswordStrength`), y privacidad con consentimientos, descarga JSON y borrado a 30 días con aviso de membresía vigente (`Privacidad` + `SwitchRow` + `DeleteAccountSheet`).
- **Checkout completo:** flujo sin barra inferior (`FocusLayout`), resumen de vigencia, cupón validado/recalculado en servidor (`CouponField`), selección de método e idempotencia ante reintentos (`Checkout` + `attemptKeyRef`).

### Detalles técnicos preexistentes a tener en cuenta (no tocar salvo encargo)
- **Reglas de contraseña distintas entre Registro y Seguridad (decisión abierta del dueño):** `Registro.jsx` (`src/lib/validators.js`) exige ≥ 8 caracteres + `[A-Za-z]` + `\d`, mientras `Seguridad.jsx` (`src/lib/security.js`) exige ≥ 8 caracteres + `\p{Lu}` + `\p{Ll}` + `\d`. Además, `Seguridad.jsx` reutiliza `PasswordStrength.jsx` (`src/lib/password.js`, texto `"Seguridad: Débil/Media/Fuerte"`).
- En `src/App.jsx` (líneas 73–76), las rutas `/perfil` y `/perfil/editar` aparecen declaradas dos veces seguidas dentro de `AppShell` (inocuo en React Router).
- En `src/layouts/AppShell.jsx` (línea 7), existe un `console.log(location.pathname)` de depuración previa.
- En `src/context/AuthProvider.jsx` (línea 34), `logout()` usa `window.confirm(...)` nativo (candidato futuro a `BottomSheet`).
- En `src/services/classes.js`, `getNextReservation` se conserva exportada aunque `NextClassSection` ahora usa `ReservationsContext`.
- En `src/services/progress.js`, `getProgress` sigue devolviendo `loggedToday` por compatibilidad aunque `Progreso.jsx` usa `progress.today`.

### Siguientes pasos previstos en la hoja de ruta
1. **Lección 10b (Perfil avanzado con backend):** cambio de correo con verificación y gestión de sesiones activas en otros dispositivos.
2. **Acceso QR en vivo (`/qr`):** sustituir el placeholder actual por pase dinámico.
3. **Conexión con Backend real (FastAPI + PostgreSQL en Neon):** reemplazar internamente `src/services/` por `fetch`, autenticación en cookies `HttpOnly` e incorporación de TanStack Query.
4. **PWA:** Web App Manifest, íconos instalables y Service Worker.

### Decisiones de producto abiertas (preguntar al dueño antes de asumir)
- ¿Alinear las reglas de contraseña de `validators.js` (Registro) y `security.js` (Seguridad)?
- ¿El acceso a `/qr` se queda solo en `Inicio` o también tendrá botón destacado en `TabBar`?
- ¿Inicio de sesión / registro con Google OAuth al conectar FastAPI?
- ¿Soporte de modo oscuro en una iteración futura?

---

## 12. Definición de "terminado" (Definition of Done)

- Todos los criterios del encargo en ✅.
- `npm run lint` (0 errores, 0 warnings) y `npm run build` compilando limpio.
- Sin errores en consola del navegador.
- Las 4 fases (`Skeleton`, `ErrorState`, `EmptyCard`, datos + `isRefreshing`) cubiertas donde haya carga asíncrona.
- Probado en ancho móvil (~360 px) respetando accesibilidad y áreas táctiles ≥ 44 px.
- Sin cambios fuera del alcance autorizado.
- Rama, commits en español y reporte final listos según la sección 10.
