# AGENTS.md — GymEngine (frontend)

> Guía maestra y mapa de arquitectura para agentes de código (Antigravity u otros). **Léela completa antes de tocar el repositorio.** Cada tarea llega como un **encargo (prompt) en el chat**. Si este archivo contradice el encargo, **manda el encargo**; si contradice lo que ves en el código real, **detente y repórtalo** en vez de improvisar.

---

## 1. Qué es este proyecto

Aplicación web progresiva (mobile-first) de un **gimnasio**, diseñada con arquitectura limpia lista para convertirse en un **producto comercial vendible**. El ecosistema completo contempla tres partes:

| Parte | Estado | Repositorio |
|---|---|---|
| **Cliente** (socios del gimnasio): autenticación, sesión, inicio, reserva de clases, rutinas e historial, progreso corporal y metas, perfil, membresía, planes, pagos, checkout, asistencias, seguridad y privacidad | **En desarrollo activo (login/activación en API real; resto mock)** | Este repositorio (frontend) |
| **Plataformas de personal** (`src/areas/<rol>`): Recepción (`recepcion`), Coach (`coach`) y Dueño (`dueno`) | **Recepción completa (`recepcion`), Coach partes 1–2 (`coach` propuesto + `training` en contrato) y Dueño completo partes 1–3 en `src/areas/dueno` (`analytics` en contrato + `owner` propuesto), simulados** | Este repositorio (frontend) |
| **Backend real** (FastAPI + PostgreSQL en Neon) | Conectado para `/auth/*`; endpoints de personal/socio en progreso | Repositorio separado |

- **Idioma:** toda la interfaz de usuario, mensajes de error/éxito, comentarios explicativos, documentación y mensajes de commit van en **español**. Los identificadores de código (variables, funciones, props, estados, claves internas) van en **inglés** (`user`, `session`, `isLoading`, `reload`), salvo los nombres de rutas y pantallas ya establecidos en español (`/clases`, `Inicio`, `MisReservas`, `DetalleClase`, `Asistencias`, `Seguridad`, `Privacidad`, `PagoDetalle`).
- **Propósito formativo y profesional:** cuando entregues un cambio, explica brevemente en palabras simples el *por qué* de las decisiones técnicas en el reporte final.

---

## 2. Pila tecnológica y configuración raíz

- **React 19** (`^19.2.8`) + **Vite 8** (`^8.3.0`) con `@vitejs/plugin-react` — **JavaScript puro (JSX)**, **sin TypeScript**.
- **Tailwind CSS v4** (`^4.3.3` vía `@tailwindcss/vite`): configurado directamente en `src/index.css` mediante `@import "tailwindcss"` y bloque `@theme` (no existe `tailwind.config.js`).
- **React Router v8** (`react-router` `^8.4.0`), modo declarativo importado siempre desde `'react-router'` (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, `useNavigate`, `useParams`, `useSearchParams`, `useLocation`).
- **Íconos:** `lucide-react` (`^1.57.0`), usados como componentes React con `aria-hidden="true"` cuando acompañan texto.
- **Tipografía:** `@fontsource-variable/plus-jakarta-sans` (`Plus Jakarta Sans Variable`).
- **Linter:** **ESLint 10** (`eslint.config.js` con `@eslint/js`, `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`). Usa las reglas recomendadas sin excepciones propias: `no-unused-vars` **sí detecta imports sin usar**, incluidos íconos de `lucide-react` y componentes React.
- **Importaciones:** rutas relativas (`../components/...`, `../../services/...`). **No hay alias `@`** configurado en `vite.config.js`.
- **Cero dependencias extra sin permiso explícito:** hoy **no** se usan TypeScript, Redux, Zustand, TanStack Query (previsto para la fase de conexión al backend), Axios, librerías de formularios, de validación, de gráficos ni de modales.

### Archivos de la raíz del repositorio

| Archivo | Propósito |
|---|---|
| `package.json` | Scripts (`dev`, `build`, `lint`, `preview`) y dependencias del proyecto. |
| `vite.config.js` | Configuración de Vite con plugins `react()` y `tailwindcss()`. |
| `eslint.config.js` | Configuración plana (Flat Config) de ESLint para JS/JSX en navegador, hooks de React y Fast Refresh. |
| `index.html` | Documento HTML base (`lang="es"`, `theme-color="#7c5cfc"`, fondo `bg-brand-50`, título actual `gym-app`, sin `viewport-fit=cover`, monta `/src/main.jsx` en `#root`). |
| `.gitignore` | Ignora `node_modules`, `dist`, `dist-ssr`, `*.local`, logs y `.env` / `.env.*` (conservando `.env.example`). |
| `.env.example` | Plantilla de variables de entorno: `VITE_API_URL` (sin barra final), `# VITE_GYM_CODE=` opcional y `VITE_MOCK_MODULES=reception,coach,training,analytics,owner`. `.env` nunca se sube a Git. En desarrollo sin `VITE_API_URL` se activa automáticamente el modo simulado (`USE_MOCK`). Para pasar un módulo (p. ej. `reception`, `training` o `analytics`) a la API real, quita su nombre de `VITE_MOCK_MODULES` en `.env` y reinicia Vite. |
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
| **Socio con datos (demo)** | `demo@gym.com` / `Gym12345` en `/login` | `1` | Membresía **Mensual** activa (vence en `hoy + 21 días`), **3 pagos históricos** (`pay-1` tarjeta hace 69d, `pay-2` yape hace 39d, `pay-3` tarjeta hace 9d), perfil con celular `987654321`, reservas pre-cargadas, 5 entrenamientos en historial (con pesos previos), 9 mediciones corporales en los últimos ~70 días (sin meta inicial ni registro de hoy), **asistencias de las últimas 12 semanas** (lun/mié/vie con corte en semana 7) y privacidad inicial (`promotions: false`, `reminders: true`, `deletion: null`). |
| **Socio nuevo (estados vacíos)** | Activar cuenta en `/activar-cuenta` con cualquier correo/DNI distinto al demo y cualquier token de 16 a 256 caracteres (el mock no comprueba su valor) | `2` | **Sin datos previos:** sin membresía, sin pagos (puede aplicar cupón `PRIMERA20`), sin reservas, sin entrenamientos, sin medidas corporales, sin asistencias ni perfil guardado. Ideal para probar todos los `EmptyCard` y flujos de primera compra (`NO_MEMBERSHIP`). *(Nota: en el modo mock su contraseña vive solo en memoria; al recargar la página el mock ya no puede verificarla en Seguridad.)* |
| **Personal simulado (Recepción, Coach, Dueño)** | `recepcion@gym.com`, `coach@gym.com` y `dueno@gym.com` definidos solo en `MOCK_STAFF` de `src/services/auth.js` | `mock-recepcion`, `mock-coach`, `mock-dueno` | Cuentas simuladas en desarrollo (`USE_MOCK`) para probar acceso por rol, redirecciones y la base compartida `gym-mock-db`. |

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

### Árbol completo de archivos en `src/` (186 archivos)

```text
src/
├── main.jsx                                  # Punto de entrada React (StrictMode + index.css + App)
├── index.css                                 # Tailwind v4 (@theme tokens) + animación de <dialog>
├── App.jsx                                   # Árbol declarativo de rutas (Suspense + lazy áreas) y guardias por rol
├── layouts/
│   ├── AppShell.jsx                          # Layout privado principal (ReservationsProvider + Outlet + TabBar)
│   ├── AuthLayout.jsx                        # Layout para pantallas públicas de autenticación
│   └── FocusLayout.jsx                       # Layout privado sin distracciones ni TabBar (Checkout)
├── areas/                                    # Plataformas de personal, una carpeta por rol (carga lazy)
│   ├── coach/
│   │   ├── AssignRoutineDialog.jsx           # Diálogo modal para asignar plantilla a un socio (o elegir plantilla en su ficha)
│   │   ├── CoachHoy.jsx                      # Panel Hoy del Coach: resumen, metas y asistencias del día
│   │   ├── CoachLayout.jsx                   # Marco responsive del Coach (cabecera + OwnerHomeLink + barra móvil 4 pestañas + MockDataNotice)
│   │   ├── CoachSocioFicha.jsx               # Ficha del socio asignado: objetivo, medidas, rutinas y notas del Coach
│   │   ├── CoachSocios.jsx                   # Mis socios asignados con buscador debounced (300 ms) y anti-race
│   │   ├── DeleteExerciseDialog.jsx          # Diálogo modal destructivo para borrar ejercicio propio del gimnasio
│   │   ├── DeleteRoutineDialog.jsx           # Diálogo modal destructivo para borrar plantilla o rutina asignada
│   │   ├── Ejercicios.jsx                    # Biblioteca de ejercicios filtrable con creación y borrado de propios
│   │   ├── ExerciseDialog.jsx                # Diálogo modal para crear un ejercicio del gimnasio
│   │   ├── MemberRoutines.jsx                # Sección "Rutina" autónoma dentro de la ficha del socio
│   │   ├── RutinaDetalle.jsx                 # Vista detallada de rutina/plantilla, asignación y eliminación
│   │   ├── RutinaNueva.jsx                   # Constructor de rutinas con días y filas de ejercicios identificadas por key
│   │   ├── Rutinas.jsx                       # Listado de rutinas con filtros Plantillas / Asignadas / Todas
│   │   └── format.js                         # Formateo de visita, nota, variación corporal, descansos y series × reps
│   ├── dueno/
│   │   ├── AssignMembersDialog.jsx           # Diálogo modal buscador para asignar varios socios seguidos a un coach
│   │   ├── ClosingsSection.jsx               # Sección autónoma del historial de cierres de caja para Ingresos
│   │   ├── DailyBars.jsx                     # Gráfico de barras apiladas por día (sin librerías) + tabla accesible
│   │   ├── DuenoIngresos.jsx                 # Ingresos por período (?desde=&hasta=), barras, métodos y cierres
│   │   ├── DuenoLayout.jsx                   # Marco responsive del Dueño (sidebar con otras áreas + barra 5 pestañas + MockDataNotice)
│   │   ├── DuenoPanel.jsx                    # Panel del Dueño: indicadores del mes (dashboard) + hoy (caja) + otras áreas
│   │   ├── DuenoPersonal.jsx                 # Lista de personal (coaches y recepcionistas), filtro ?rol= y alta sin contraseña
│   │   ├── DuenoPersonalFicha.jsx            # Ficha de personal: cambiar rol, quitar/devolver acceso y socios asignados
│   │   ├── DuenoPlanes.jsx                   # Gestión de planes del gimnasio (crear, editar precio, activar/desactivar)
│   │   ├── DuenoSocioFicha.jsx               # Ficha de solo lectura del socio (coach, historial de pagos, visitas) + acciones
│   │   ├── DuenoSocios.jsx                   # Lista de socios con resumen de renovaciones, filtros (?estado=) y búsqueda
│   │   ├── MethodBreakdown.jsx               # Reparto proporcional de ingresos por método de pago
│   │   ├── PersonalFormDialog.jsx            # Diálogo modal de alta de personal sin contraseña
│   │   ├── PersonalRoleDialog.jsx            # Diálogo modal para cambiar rol (TRAINER / RECEPTIONIST)
│   │   ├── PersonalStatusDialog.jsx          # Diálogo modal para quitar o devolver acceso (bloqueado si coach tiene socios)
│   │   ├── PlanFormDialog.jsx                # Diálogo modal para crear un nuevo plan
│   │   ├── PlanPriceDialog.jsx               # Diálogo modal para editar el precio de un plan (sin tocar ventas pasadas)
│   │   ├── PlanStatusDialog.jsx              # Diálogo modal de confirmación para activar/desactivar un plan
│   │   ├── periods.js                        # Presets de períodos (Este mes, Mes pasado, Últimos 30 días) y MAX_RANGE_DAYS
│   │   └── staff.js                          # Opciones de rol y chips de estado (ACTIVO, PENDIENTE, INACTIVO) del personal
│   └── recepcion/
│       ├── constants.js                      # Re-export de tipos de documento (lib/documents) y métodos de pago compartidos
│       ├── format.js                         # Re-exports de formatMoney, describeDifference y membershipStatus
│       ├── RecepcionLayout.jsx               # Marco responsive (sidebar + OwnerHomeLink + barra móvil 5 pestañas + MockDataNotice)
│       ├── RecepcionInicio.jsx               # Panel inicial de Recepción con cuadrícula 2×2 (socios, nuevo, pases, caja)
│       ├── Socios.jsx                        # Buscador con debounce (300 ms), anti-race y MemberCard/MemberActionDialog compartidos
│       ├── NuevoSocio.jsx                    # Alta de socio + primera membresía opcional y mapeo de errores 422/409
│       ├── PasesDiarios.jsx                  # Registro de pases diarios de visitantes y resumen del día
│       ├── CloseCashDialog.jsx               # Diálogo modal para contar efectivo y cerrar la caja del día
│       └── Caja.jsx                          # Resumen del día, desglose por método, cierre e historial (CashClosingList)
├── context/
│   ├── AuthContext.js                        # Objeto createContext(null) de sesión
│   ├── AuthProvider.jsx                      # Proveedor de sesión (restauración, 401, login, activateAccount, updateUser, logout)
│   ├── ReservationsContext.js                # Objeto createContext(null) de reservas
│   └── ReservationsProvider.jsx              # Proveedor compartido de reservas dentro de AppShell
├── hooks/
│   ├── useAsync.js                           # Hook estándar de carga asíncrona (4 fases + anti-race)
│   ├── useAuth.js                            # Consumidor seguro de AuthContext
│   ├── usePullToRefresh.js                   # Gesto táctil de arrastrar hacia abajo para refrescar
│   ├── useRemoteData.js                      # Hook genérico de lectura asíncrona con load estable, retryKey e ignore
│   └── useReservations.js                    # Consumidor seguro de ReservationsContext
├── lib/
│   ├── billing.js                            # Métodos de pago y formateo de dinero en céntimos (PEN)
│   ├── calendar.js                           # Utilidades puras de meses 'YYYY-MM', semanas y títulos es-PE
│   ├── cash.js                               # Descripción y estilos compartidos de diferencia de caja (describeDifference)
│   ├── dates.js                              # Parseo local seguro, todayISO(), daysBetween(), cálculos y formateo Intl (es-PE)
│   ├── documents.js                          # Opciones compartidas de tipos de documento (DOCUMENT_TYPE_OPTIONS)
│   ├── measurements.js                       # Límites antropométricos, parseo decimal y validadores de progreso
│   ├── membership.js                         # Cálculo compartido de estado de membresía (membershipStatus, EXPIRING_SOON_DAYS)
│   ├── money.js                              # Conversión texto/número ↔ céntimos enteros (toCents, centsToText) y formatMoney (soles)
│   ├── password.js                           # Cálculo de fortaleza de contraseña (0 a 3)
│   ├── payments.js                           # Opciones y etiquetas compartidas de métodos de pago (PAYMENT_METHOD_OPTIONS, paymentMethodLabel)
│   ├── profile.js                            # Normalización/validación de nombres, teléfono peruano e iniciales
│   ├── roles.js                              # Constantes de rol (ROLES), áreas por rol (AREAS, areasForRole, rolesForArea) y homeForRole
│   ├── security.js                           # Reglas de cambio de contraseña (PASSWORD_RULES, validadores)
│   ├── session.js                            # Lectura/escritura/borrado seguro de sesión simulada en localStorage
│   ├── text.js                               # Helpers compartidos de texto (plural)
│   ├── token.js                              # Lectura/escritura/borrado seguro del JWT (gym-token) en localStorage
│   └── validators.js                         # Validadores de login, activación, email, socio, Coach, ejercicios, rutinas, ingresos, planes y personal
├── services/
│   ├── api.js                                # Cliente HTTP fetch con timeout (45s), ApiError por código y manejo 401
│   ├── config.js                             # Lectura de VITE_MOCK_MODULES e isMocked(moduleName)
│   ├── request.js                            # Puerta única request(moduleName, endpoint, options): mock dinámico o apiRequest
│   ├── mock/
│   │   ├── coach.js                          # Endpoints simulados del Coach (PROPUESTAS sin contrato aún)
│   │   ├── db.js                             # Base de datos simulada compartida en localStorage ('gym-mock-db')
│   │   ├── helpers.js                        # Validación, NOT_HANDLED y helpers puros compartidos del router simulado
│   │   ├── owner.js                          # Router de rutas simuladas del Dueño (dashboard contrato + ingresos/socios/planes/personal propuestos)
│   │   ├── ownerMembers.js                   # Endpoints simulados de socios y renovaciones del Dueño (PROPUESTAS)
│   │   ├── ownerPlans.js                     # Endpoints simulados de gestión de planes del Dueño (PROPUESTAS)
│   │   ├── ownerStaff.js                     # Endpoints simulados de personal y asignación de socios del Dueño (PROPUESTAS)
│   │   ├── payments.js                       # Fuente única de cobros simulados (listPayments y paymentsOf)
│   │   ├── router.js                         # Router HTTP simulado con la forma del contrato real (importado en lazy)
│   │   └── training.js                       # Endpoints simulados de ejercicios y rutinas (contrato real /catalogs/* y /routines/*)
│   ├── coach.js                              # Adaptadores ES→EN y llamadas del Coach (PROPUESTAS vía request)
│   ├── owner.js                              # Adaptadores ES→EN y llamadas del Dueño (módulos 'analytics' y 'owner')
│   ├── reception.js                          # Adaptadores ES→EN y llamadas de Recepción (planes, socios, membresías, pases diarios y caja)
│   ├── training.js                           # Adaptadores ES→EN y llamadas de ejercicios/rutinas (módulo 'training' vía request)
│   ├── attendance.js                         # Consultas de asistencias, racha semanal y progreso semanal (solo lectura)
│   ├── auth.js                               # Login/activación/sesión con API real + mock (incl. personal), recuperación y cambio de clave
│   ├── classes.js                            # Sesiones de clases, reservas, lista de espera y reglas horarias
│   ├── gym.js                                # Membresía, planes, cupones, checkout idempotente y comprobantes
│   ├── privacy.js                            # Consentimientos, descarga JSON y eliminación programada a 30 días
│   ├── profile.js                            # Lectura y actualización validada de datos personales
│   ├── progress.js                           # Historial corporal, IMC, alta/edición/borrado de hoy y meta de peso
│   └── routines.js                           # Plan semanal, racha, registro diario con series/pesos e historial
├── components/
│   ├── members/                              # Piezas compartidas de socios entre Recepción y Dueño (9 archivos)
│   │   ├── ActivationTokenBox.jsx            # Token de activación de un solo uso con botón copiar y expiración
│   │   ├── ActivationTokenDialog.jsx         # Diálogo modal que genera un token de activación nuevo
│   │   ├── CancelDialog.jsx                  # Diálogo modal destructivo para anular membresía con motivo
│   │   ├── FreezeDialog.jsx                  # Diálogo modal para congelar membresía (1–90 días)
│   │   ├── MemberActionButtons.jsx           # Botones Renovar / Congelar / Anular / Token según el estado del socio
│   │   ├── MemberActionDialog.jsx            # Selector por diccionario del diálogo de acción activo
│   │   ├── MemberCard.jsx                    # Tarjeta de socio compartida con enlace detailTo opcional
│   │   ├── RenewDialog.jsx                   # Diálogo modal para registrar/renovar membresía
│   │   └── usePlans.js                       # Hook compartido de carga/reintento de planes activos vendibles
│   ├── AttendanceCalendar.jsx                # Cuadrícula de calendario mensual accesible con leyenda
│   ├── AvailabilityBadge.jsx                 # Insignia de cupos / estado de clase (Reservada, En espera, Completo...)
│   ├── BottomSheet.jsx                       # Hoja modal inferior sobre <dialog> nativo con useId()
│   ├── CashClosingList.jsx                   # Lista compartida de cierres de caja (Recepción y Dueño)
│   ├── ClassCard.jsx                         # Tarjeta resumen de una sesión de clase en el listado
│   ├── CouponField.jsx                       # Campo de código promocional validado contra applyCoupon (bloquea Enter)
│   ├── DayChips.jsx                          # Tira de 7 chips Lun–Dom para elegir día de rutina
│   ├── DayPicker.jsx                         # Selector horizontal de próximos 7 días para Clases
│   ├── DeleteAccountSheet.jsx                # Hoja de confirmación escrita (ELIMINAR) + aviso de membresía vigente
│   ├── DeleteMeasurementSheet.jsx            # Hoja de confirmación para borrar las medidas de hoy
│   ├── Dialog.jsx                            # Modal nativo <dialog> (hoja móvil / centrado sm:) sin close() en cleanup
│   ├── DiscardChangesSheet.jsx               # Hoja de confirmación para descartar cambios sin guardar en perfil
│   ├── EmptyCard.jsx                         # Tarjeta estándar de estado vacío con CTA opcional
│   ├── ErrorState.jsx                        # Tarjeta estándar de error con botón Reintentar opcional
│   ├── ExerciseRow.jsx                       # Fila de ejercicio con botones de series e input de peso (kg)
│   ├── ExpiryNotice.jsx                      # Aviso contextual cuando la membresía vence pronto o venció
│   ├── FormField.jsx                         # Campo de formulario para Auth y Recepción (con toggle mostrar/ocultar clave)
│   ├── GuestOnly.jsx                         # Guardia de rutas exclusivas para invitados (/login, /activar-cuenta)
│   ├── LineChart.jsx                         # Gráfico SVG interactivo y accesible con línea de meta opcional
│   ├── MeasureField.jsx                      # Input numérico decimal con sufijo de unidad (kg, cm, %)
│   ├── MeasurementForm.jsx                   # Formulario dual (guardar hoy / actualizar hoy) de medidas
│   ├── MembershipCard.jsx                    # Tarjeta visual del plan de membresía y fecha de vencimiento
│   ├── MembershipPanel.jsx                   # Componente puro de presentación de las 4 fases de membresía
│   ├── MockDataNotice.jsx                    # Banner ámbar "datos de ejemplo" con botón Reiniciar cuando isMocked(moduleName)
│   ├── NextClassCard.jsx                     # Tarjeta de próxima clase reservada para Inicio
│   ├── Notice.jsx                            # Aviso verde reutilizable de estado ("listo") con botón cerrar
│   ├── OwnerHomeLink.jsx                     # Botón/enlace "Panel del dueño" visible solo para GYM_OWNER en Recepción y Coach
│   ├── PageHeader.jsx                        # Cabecera con botón volver (y onBackClick opcional) y título
│   ├── PageLoader.jsx                        # Spinner de pantalla completa usado como fallback de <Suspense>
│   ├── PagePlaceholder.jsx                   # Pantalla temporal para módulos aún en construcción (p. ej. Qr)
│   ├── PasswordField.jsx                     # Campo contraseña sobre TextField con ojo local por instancia
│   ├── PasswordStrength.jsx                  # Barra visual de 3 niveles de seguridad de contraseña
│   ├── PaymentMethodPicker.jsx               # Selector accesible (radios) de medio de pago (Tarjeta / Yape)
│   ├── PlanCard.jsx                          # Tarjeta de plan con soporte isCurrent ("Tu plan actual" / Renovar)
│   ├── RequireAuth.jsx                       # Guardia de rutas privadas (loader, error de sesión, /login o /)
│   ├── RequireRole.jsx                       # Guardia UX de rutas por rol (redirige a homeForRole)
│   ├── ReservationSheet.jsx                  # Hoja modal que traduce códigos ReservationError en acciones claras
│   ├── SelectField.jsx                       # Lista desplegable accesible con estilo FormField y ChevronDown
│   ├── SessionLoader.jsx                     # Pantalla de espera mientras se verifica la sesión al iniciar
│   ├── Skeleton.jsx                          # Bloque animado de carga configurable vía className
│   ├── StatCard.jsx                          # Tarjeta de indicador compartido (Recepción y Dueño) con variante featured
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
    │   ├── Login.jsx                         # Inicio de sesión con correo o DNI (/login)
    │   ├── ActivarCuenta.jsx                 # Activación de cuenta de socio + Ley 29733 (/activar-cuenta)
    │   ├── PanelProximamente.jsx             # Aviso temporal para roles sin pantallas propias (/panel)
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
    │   ├── Notificaciones.jsx                # Pantalla estática sin avisos todavía (/notificaciones)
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
| Pública (`GuestOnly`) | `AuthLayout` interno | `/login` | `Login` | Si ya hay sesión activa, redirige a `homeForRole(user.role)`. |
| Pública (`GuestOnly`) | `AuthLayout` interno | `/activar-cuenta` | `ActivarCuenta` | Activación de cuenta (socios o personal pendiente) + Ley 29733. Si ya hay sesión, redirige según rol. |
| Redirección heredada | — | `/registro` | `Navigate` | Redirige (`replace`) a `/activar-cuenta`. |
| Pública libre | Sin layout | `/` | `Bienvenida` | Accesible siempre. |
| Pública libre | `AuthLayout` interno | `/recuperar` | `Recuperar` | Accesible con o sin sesión. |
| Privada (`RequireAuth`) | Sin `AppShell` | `/panel` | `PanelProximamente` | Pantalla temporal para roles desconocidos sin app propia (`MEMBER`, `RECEPTIONIST`, `TRAINER` y `GYM_OWNER` ya tienen área propia). |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno` | `DuenoPanel` | Panel del Dueño (`rolesForArea('/dueno')`): mes, hoy y otras áreas. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/ingresos` | `DuenoIngresos` | Ingresos por período (`?desde=&hasta=`), barras, métodos y cierres. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/socios` | `DuenoSocios` | Resumen de renovaciones, filtros (`?estado=`) y búsqueda de socios. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/socios/:memberId` | `DuenoSocioFicha` | Ficha de solo lectura (membresías, pagos, visitas) y acciones. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/planes` | `DuenoPlanes` | Listado de planes (activos e inactivos), crear, precio y estado. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/personal` | `DuenoPersonal` | Listado de coaches y recepcionistas, filtro `?rol=` y alta sin contraseña. |
| Privada (`RequireAuth` + `RequireRole [GYM_OWNER]`) | `DuenoLayout` (lazy + `Suspense`) | `/dueno/personal/:staffId` | `DuenoPersonalFicha` | Ficha de personal: cambio de rol, quitar/devolver acceso y socios del coach. |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach` | `CoachHoy` | Panel Hoy del Coach (`rolesForArea('/coach')`). |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/socios` | `CoachSocios` | Mis socios asignados con buscador. |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/socios/:memberId` | `CoachSocioFicha` | Ficha del socio asignado (objetivo, medidas, rutinas y notas). |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/ejercicios` | `Ejercicios` | Biblioteca de ejercicios (catálogo global + propios del gimnasio). |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/rutinas` | `Rutinas` | Listado filtrable de plantillas y rutinas asignadas. |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/rutinas/nueva` | `RutinaNueva` | Constructor de plantillas/rutinas (declarada **antes** de `:routineId`). |
| Privada (`RequireAuth` + `RequireRole [TRAINER, GYM_OWNER]`) | `CoachLayout` (lazy + `Suspense`) | `/coach/rutinas/:routineId` | `RutinaDetalle` | Detalle de rutina, asignación a socio y eliminación. |
| Privada (`RequireAuth` + `RequireRole [RECEPTIONIST, GYM_OWNER]`) | `RecepcionLayout` (lazy + `Suspense`) | `/recepcion` | `RecepcionInicio` | Inicio del área de Recepción (`rolesForArea('/recepcion')`). |
| Privada (`RequireAuth` + `RequireRole [RECEPTIONIST, GYM_OWNER]`) | `RecepcionLayout` (lazy + `Suspense`) | `/recepcion/socios` | `Socios` | Buscador y listado de socios. |
| Privada (`RequireAuth` + `RequireRole [RECEPTIONIST, GYM_OWNER]`) | `RecepcionLayout` (lazy + `Suspense`) | `/recepcion/socios/nuevo` | `NuevoSocio` | Alta de socio con plan inicial opcional. |
| Privada (`RequireAuth` + `RequireRole [RECEPTIONIST, GYM_OWNER]`) | `RecepcionLayout` (lazy + `Suspense`) | `/recepcion/pases` | `PasesDiarios` | Cobro de pases diarios y listado/total de hoy. |
| Privada (`RequireAuth` + `RequireRole [RECEPTIONIST, GYM_OWNER]`) | `RecepcionLayout` (lazy + `Suspense`) | `/recepcion/caja` | `Caja` | Resumen de caja de hoy, desglose, cierre e historial. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | Sin `AppShell` | `/notificaciones` | `Notificaciones` | Pantalla completa sin barra inferior. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | Sin `AppShell` | `/qr` | `Qr` | Placeholder: su texto habla de escanear un QR para registrar asistencia. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` (`TabBar` + `ReservationsProvider`) | `/inicio` | `Inicio` | Pestaña 1 de `TabBar`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/clases` | `Clases` | Pestaña 2. Usa `?dia=YYYY-MM-DD&tipo=<id>`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/clases/mis-reservas` | `MisReservas` | Ruta estática (gana sobre `:sesionId`). |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/clases/:sesionId` | `DetalleClase` | `:sesionId` tiene la forma `YYYY-MM-DD-<tipo>` (p. ej. `2026-11-13-spinning`); el servicio lo valida (`NOT_FOUND`). |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/rutina` | `Rutina` | Pestaña 3. Usa `?dia=lun..dom`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/rutina/historial` | `Historial` | Subpantalla con `PageHeader` hacia `/rutina`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/progreso` | `Progreso` | Pestaña 4. Usa `?metrica=peso\|grasa\|cintura&rango=30\|90`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil` | `Perfil` | Pestaña 5. Menú de 6 secciones. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/editar` | `EditarPerfil` | Edición de datos básicos con confirmación si hay cambios sin guardar. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/membresia` | `Membresia` | Estado actual + catálogo de planes marcando el plan vigente. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/pagos` | `Pagos` | Historial cronológico inverso filtrable con `?metodo=tarjeta\|yape`. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/pagos/:pagoId` | `PagoDetalle` | Comprobante individual (solo del usuario autenticado). |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/asistencias` | `Asistencias` | Progreso semanal, racha, visitas y calendario mensual (`?mes=YYYY-MM`). |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/seguridad` | `Seguridad` | Cambio de contraseña con medidor, requisitos y bloqueo temporal. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `AppShell` | `/perfil/privacidad` | `Privacidad` | Información de datos, consentimientos, descarga JSON y borrado a 30d. |
| Privada (`RequireAuth` + `RequireRole [MEMBER]`) | `FocusLayout` (sin `TabBar`) | `/checkout/:planId` | `Checkout` | Flujo crítico de pago sin barra inferior, con cupón e idempotencia. |
| Comodín | Sin layout | `*` | `NotFound` | Pantalla 404 con enlace a `/inicio`. |

---

## 5. Referencia detallada archivo por archivo

### 5.1 Punto de entrada, estilos y layouts

- **`src/main.jsx`**: importa `@fontsource-variable/plus-jakarta-sans`, `./index.css` y monta `<StrictMode><App /></StrictMode>` sobre `#root`.
- **`src/index.css`**: importa Tailwind v4 (`@import "tailwindcss"`), define en `@theme` la fuente `--font-sans` y la paleta oficial (`--color-brand-50: #f4f1ff`, `brand-100: #e9e3ff`, `brand-500: #7c5cfc`, `brand-600: #6a47f0`, `brand-700: #5836d4`, `--color-accent-400: #b6f23c`, `accent-500: #9bd91f`) y la animación `@keyframes sheet-up` para `dialog[open]` (todavía no respeta `prefers-reduced-motion`).
- **`src/layouts/AppShell.jsx`**: envuelve las pantallas principales del socio en `<ReservationsProvider>`, centra el contenido en `mx-auto min-h-dvh max-w-md px-4 pt-8 pb-28` (`bg-brand-50` vive en `<body>` de `index.html`), renderiza `<Outlet />` y fija `<TabBar />` abajo.
- **`src/layouts/AuthLayout.jsx`**: recibe `{ title, subtitle, children, backTo = '/' }`. Muestra botón circular superior para regresar, `h1` grande y contenedor `max-w-md` para login, registro y recuperar clave.
- **`src/layouts/FocusLayout.jsx`**: contenedor limpio `mx-auto min-h-dvh max-w-md px-4 pt-8 pb-10` con `<Outlet />` y **sin** `TabBar` ni `ReservationsProvider`. Reservado para flujos críticos donde no queremos navegación lateral (`/checkout/:planId`).

### 5.2 Contextos y Hooks personalizados (`src/context/` y `src/hooks/`)

> Cada contexto se divide en **3 archivos** (`XContext.js`, `XProvider.jsx`, `useX.js`) para cumplir la regla `react-refresh/only-export-components` de ESLint.

- **`src/context/AuthContext.js` + `AuthProvider.jsx` + `src/hooks/useAuth.js`**:
  - Al iniciar, `isCheckingSession` arranca en `true` y restaura la sesión mediante `authService.restoreSession()` (con soporte `retrySession` y manejo de error de red `sessionError`).
  - Registra `setUnauthorizedHandler` en `services/api.js` para limpiar `user` y activar `sessionExpired` ante un 401 con token.
  - Expone `{ user, loggedOut, isCheckingSession, sessionError, sessionExpired, retrySession, login, activateAccount, updateUser, logout }`:
    - `login(identifier, password)`: delega en `services/auth.login`, limpia estados de error/expiración y devuelve el usuario (`loggedUser`).
    - `activateAccount(data)`: delega en `services/auth.activateAccount`, actualiza `user` y devuelve el usuario activado.
    - `updateUser(changes)`: fusiona cambios parciales (p. ej. `{ firstName, lastName }` tras editar perfil) en el estado `user` y llama `authService.saveUser(updatedUser)` (solo persiste en `USE_MOCK`).
    - `logout()`: pide confirmación (`window.confirm`), llama `authService.logout()` (limpia `gym-token` y `gym-session`), activa `loggedOut = true` y pone `user = null`.
  - `useAuth()` lanza un `Error` explícito si se invoca fuera de `<AuthProvider>`.

- **`src/context/ReservationsContext.js` + `ReservationsProvider.jsx` + `src/hooks/useReservations.js`**:
  - Vive montado dentro de `AppShell` (al cerrar sesión se desmonta y descarta automáticamente la caché en memoria).
  - Llama una sola vez a `getMyReservations(user.id)` mediante `useAsync`.
  - Expone `{ reservations, error, isLoading, isRefreshing, reload }` donde `reservations` es `{ upcoming: [...], history: [...] }` (es `null` mientras carga o si falla: usa `reservations?.`).
  - Sincroniza automáticamente `Inicio` (`NextClassSection`), `MisReservas` y `DetalleClase`.

- **`src/hooks/useAsync.js`**:
  - Firma: `export function useAsync(asyncFn, refreshKey = 0)`.
  - Gestiona el ciclo completo de lectura asíncrona con bandera `let ignore = false` en el `cleanup` del `useEffect` para evitar condiciones de carrera si el usuario cambia rápido de filtro o pantalla.
  - Devuelve `{ data, error, errorCode, isLoading, isRefreshing, reload }`:
    - `isLoading`: `true` mientras carga sin datos previos (`!hasLoaded`): en la primera carga y al reintentar tras un error.
    - `isRefreshing`: `true` al recargar cuando la última carga fue exitosa (`hasLoaded === true`), permitiendo mantener el contenido en pantalla con `opacity-60` en vez de parpadear con esqueletos.
    - `error`: mensaje legible (`err.message`); `errorCode`: código de negocio (`err.code ?? ''`, p. ej. `'NOT_FOUND'`). Un error también borra `data` (a diferencia de `useRemoteData`).
    - `reload()`: incrementa un contador interno `reloadKey` para relanzar `asyncFn`.

- **`src/hooks/usePullToRefresh.js`**:
  - Firma: `export function usePullToRefresh(onRefresh)`.
  - Escucha eventos táctiles (`touchstart`, `touchmove`, `touchend`) en `window` solo cuando `window.scrollY === 0`. Aplica amortiguación (`delta * 0.5`, tope `MAX_PULL = 110`) y dispara `onRefresh()` al soltar superando `THRESHOLD = 70`.
  - Devuelve `{ distance, isPulling, isReady }`.

- **`src/hooks/useRemoteData.js`**:
  - Firma: `export function useRemoteData(load)`.
  - Recibe una función de carga **estable** (servicio importado o envuelto en `useCallback`), rastrea `result = { load, retryKey, data, error, errorCode }` para derivar `isLoading` sin `setState` síncrono dentro del efecto, conserva el `data` previo ante errores, limpia respuestas tardías con `ignore` y expone `{ data, isLoading, error, errorCode, reload }`.

### 5.3 Utilidades puras (`src/lib/`)

Ningún archivo en `src/lib/` hace llamadas de red ni depende de React:

- **`src/lib/session.js`**: encapsula `localStorage` bajo la clave `'gym-session'` (solo la lectura lleva `try/catch`; usada únicamente en modo simulado `USE_MOCK`). Exporta `loadSession()`, `saveSession(user)` y `clearSession()`.
- **`src/lib/token.js`**: único punto de acceso a `'gym-token'` en `localStorage` (con `try/catch`). Exporta `getToken()`, `setToken(token)` y `clearToken()`.
- **`src/lib/roles.js`**: define `ROLES` (`MEMBER`, `RECEPTIONIST`, `TRAINER`, `OWNER: 'GYM_OWNER'`), `roleLabel(role)`, `homeForRole(role)` (`MEMBER` → `'/inicio'`, `RECEPTIONIST` → `'/recepcion'`, `TRAINER` → `'/coach'`, `OWNER` (`'GYM_OWNER'`) → `'/dueno'`, otros → `'/panel'`), y las áreas de personal (`AREAS` con `/recepcion`, `/coach` y `/dueno`, `areasForRole(role)`, `rolesForArea(path)`).
- **`src/lib/membership.js`**: lógica compartida de estado de membresía extraída desde Recepción sin cambios (`EXPIRING_SOON_DAYS = 7` y `membershipStatus(member)` con 5 estados: `NONE`, `FROZEN`, `EXPIRED`, `EXPIRING`, `ACTIVE` vía `daysUntil`; `recepcion/format.js` la re-exporta para mantener compatibilidad).
- **`src/lib/dates.js`**: manejo seguro de fechas en zona horaria **local** y formato `es-PE` (**prohibido** usar `new Date().toISOString().slice(0, 10)` para "hoy" porque usa UTC y en Perú UTC−5 daría mañana tras las 7 p. m.):
  - `parseDate(isoDate)`: convierte `'YYYY-MM-DD'` a `new Date(year, month - 1, day)` en medianoche local (**prohibido** usar `new Date('YYYY-MM-DD')` directo porque interpreta UTC y desfasa un día en América).
  - `toISODate(date = new Date())`: devuelve `'YYYY-MM-DD'` local.
  - `todayISO()`: devuelve `'YYYY-MM-DD'` de hoy usando `toISODate(new Date())` en hora local.
  - `addDays(isoDate, days)`: suma o resta días sobre `'YYYY-MM-DD'` y devuelve `'YYYY-MM-DD'`.
  - `daysUntil(isoDate)`: diferencia entera en días entre hoy local y `isoDate` (negativo si ya venció, `0` si es hoy).
  - `daysBetween(fromISO, toISO)`: días enteros entre dos fechas `'YYYY-MM-DD'` usando `parseDate` y `MS_PER_DAY` (positivo si la segunda es posterior).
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
  - `validateLogin({ identifier, password })`: valida correo o DNI (`validateIdentifier`, mínimo 3 caracteres) y contraseña (mínimo 6), devolviendo `{ identifier?, password? }`.
  - `validateActivation({ identifier, activationToken, password, confirmPassword, acceptsPrivacy })`: valida identificador, token de activación (obligatorio, 16–256 caracteres), contraseña según `validateNewPassword` de `security.js` (tope 72 caracteres), confirmación y consentimiento expreso Ley N.° 29733.
  - `validateNewMember(values)` y `validateStaff(values)`: comparten la función interna `validatePerson(values)` (`documentType` DNI de 8 dígitos u otros de 6–20 chars, `firstName`, `lastName`, `email` y `phone`); `validateNewMember` agrega `amount` si hay `planId` elegido, y `validateStaff` exige `email` obligatorio y `role` válido (`TRAINER` | `RECEPTIONIST`).
  - `validateRenewal(values)`, `validateFreeze(values)`, `validateCancellation(values)`, `validateDayPass(values)`, `validateCashClosing(values)`: validaciones de renovación (`planId`, `amount`, `startsAt`), congelamiento (1–90 días enteros, `startsAt`), anulación (motivo 3–255 chars), pase diario (`visitorName` 2–120 chars, `amount`) y cierre de caja (`countedCash` ≥ 0, `note` ≤ 500 chars), reutilizando `validateAmount`.
  - `validateCoachNote({ text })`: valida notas del Coach (obligatorio, entre `3` y `500` caracteres).
  - `validateExercise(values)`, `validateRoutine(values)`, `validateAssignment(values)`: validan ejercicios (nombre 2–120, grupo obligatorio, `videoUrl` opcional `http:`/`https:`, nota ≤ 500), rutinas (devuelve un objeto plano indexado por llaves propias `day-<key>-*` y `ex-<key>-*` para series 1–20, reps ≤ 20, pausa 0–600) y asignaciones (`choiceId`, `startsAt`).
  - `validateIncomeRange(values, maxDays = 92)`: valida fechas reales `from`/`to` (ida y vuelta con `toISODate`), orden (`to >= from`) y rango máximo (`daysBetween + 1 <= maxDays`).
  - `validatePlan(values)` y `validatePlanPrice(values)`: validan planes (`name` 2–60 chars, `days` entero 1–730 y precio > 0 hasta S/ 99 999,99 vía helper interno `validatePlanPriceText`).
  - `validateRegister(values)`: heredada del registro anterior (sin uso actual).
- **`src/lib/password.js`**:
  - `getPasswordStrength(password)`: devuelve `0` (vacía), `1` (débil: < 8 chars o ≤ 2 puntos), `2` (media: 3 puntos) o `3` (fuerte: ≥ 4 puntos), sumando puntos por longitud ≥ 8 (base 1), ≥ 12, letras, números y símbolos. Lo usan `PasswordStrength.jsx` en `ActivarCuenta` y `Seguridad`.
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
- **`src/lib/money.js`**: utilidades puras para plataformas de personal donde la API intercambia montos en texto decimal (`"89.50"`):
  - **Por qué céntimos:** en punto flotante `0.1 + 0.2 !== 0.3`; convertir primero a enteros evita centavos fantasma al sumar cobros y restar diferencias de caja.
  - `toCents(value)`: acepta texto con coma o punto (o número) y devuelve céntimos enteros (o `NaN` si está vacío o es inválido).
  - `centsToText(cents)`: convierte céntimos enteros a texto con punto y 2 decimales (`"89.50"`, `"-5.00"`).
  - `formatMoney(amount)`: movida desde Recepción (`recepcion/format.js` la re-exporta); formatea soles decimales PEN en `es-PE` (`89.5` → `'S/ 89.50'`).
- **`src/lib/documents.js`**, **`src/lib/cash.js`**, **`src/lib/payments.js`** y **`src/lib/text.js`**: piezas compartidas extraídas desde Recepción sin cambios (`DOCUMENT_TYPE_OPTIONS`, `describeDifference`, `PAYMENT_METHOD_OPTIONS`/`paymentMethodLabel` y `plural`, re-exportadas en `recepcion/format.js` y `recepcion/constants.js` para conservar sus imports).

### 5.4 Capa de API y Servicios (`src/services/`)

`src/services/api.js` provee la conexión HTTP real; los demás servicios simulan latencia con `wait(ms)` (salvo `auth.js`, que alterna entre API real y modo mock según `USE_MOCK`) y lanzan errores tipados con propiedad `.code` para que la UI decida por código:

0. **`src/services/api.js`, `src/services/config.js`, `src/services/request.js` y `src/services/mock/*`** *(puerta única de módulos de personal)*:
   - `api.js`: lee `VITE_API_URL` (sin barra final); define `USE_MOCK = import.meta.env.DEV && API_URL === ''` y `DEFAULT_TIMEOUT_MS = 45000` (cold start de Render). Exporta `ApiError(code, message, { status, fields, detail })`, `setUnauthorizedHandler(handler)` y `apiRequest(endpoint, { method, body, auth, timeoutMs })`. Convierte errores HTTP/red (`TIMEOUT`, `NETWORK_ERROR`, `NO_API_URL`, `INVALID_DATA` con `fieldsFrom` de FastAPI 422, `GYM_SUSPENDED` para 402, etc.), muestra el `detail` de texto del servidor solo en 400, 402 y 409, y ante 401 con token limpia `gym-token` y dispara `onUnauthorized()`.
   - `config.js`: lee `VITE_MOCK_MODULES` (`reception,coach,training,analytics,owner`) y exporta `isMocked(moduleName)` (`USE_MOCK || MOCKED_MODULES.includes(moduleName)`). Para pasar un módulo (p. ej. `training` o `analytics`) a la API real, basta quitarlo de `VITE_MOCK_MODULES` en `.env` y reiniciar Vite.
   - `request.js`: puerta única `request(moduleName, endpoint, options)`. Si `isMocked(moduleName)` importa dinámicamente `./mock/router` (`mockRequest`); si no, delega en `apiRequest`.
   - `mock/helpers.js`: helpers extraídos sin cambiar su comportamiento (`invalid`, `normalize`, `currentMembership`, `activeFreeze`, `ISO_DATE`, `isRealDate`, `NOT_HANDLED` y `toSearchItem` movido desde `router.js`) para compartirlos entre `router.js`, `mock/coach.js`, `mock/training.js`, `mock/owner.js` y `mock/ownerMembers.js`.
   - `mock/payments.js`: única fuente de cobros en la base simulada (`listPayments(db)` y `paymentsOf(db, date)`), compartida por la caja del día (Recepción) y los ingresos del Dueño para que ambos siempre cuadren.
   - `mock/db.js`: base simulada compartida (`gym-mock-db`, `version: 8`) en `localStorage` con respaldo `memoryDb`, 4 planes (1 inactivo), 8 socios de ejemplo (`fecha_registro` e historial de pagos anteriores en `membresias`: `socio.membresias[0]` ya NO es la actual — usar siempre `currentMembership(socio)`), arreglo `personal` (sin contraseñas; el estado se deduce de `activo` y `activada`), `COACH_ID = 'demo-coach'`, `GYM_ID = 'demo-gym'`, pases diarios (hoy + 25 históricos), `congelamientos`, 2 cierres anteriores (`cierres`), `asistencias`, `notas_coach`, catálogos, 17 `ejercicios` y 3 `rutinas`.
   - `mock/router.js`: responde los endpoints del contrato de Recepción (`GET /reception/planes`, `GET /reception/socios/buscar`, `POST /reception/socios` con `fecha_registro: todayISO()`, `POST /reception/membresias` rechazando planes inactivos, `PATCH /reception/membresias/:id/anular`, `POST /reception/membresias/:id/congelar`, `GET/POST /reception/pases-diarios` ordenando por `created_at` descendente, `GET /reception/caja/resumen`, `POST /reception/caja/cierre`, `GET /reception/caja/cierres`) delegando en `paymentsOf` y devolviendo `structuredClone`. Al final encadena `handleCoachRoute` → `handleTrainingRoute` → `handleOwnerRoute(route, url, body ?? {})` → `404 NOT_FOUND`.
   - `mock/coach.js`: maneja los 4 endpoints simulados del módulo `'coach'` (**todos son PROPUESTAS sin contrato en el backend aún**: `GET /coach/socios`, `GET /coach/socios/:id`, `POST /coach/socios/:id/notas`, `GET /coach/asistencia`). Usa `findMine(db, memberId)` para devolver `404 NOT_FOUND` si el socio no pertenece al Coach (ni ficha ni notas exponen socios ajenos). Incluye **SUPOSICIÓN:** en el mock "mis socios" filtra por `COACH_ID` fijo sin depender de qué cuenta inició sesión (útil para que `GYM_OWNER` también pueda explorar).
   - `mock/training.js`: maneja los endpoints simulados del módulo `'training'` (**estos SÍ existen en el contrato**: `GET /catalogs/grupos-musculares`, `GET /catalogs/equipamiento`, `GET/POST /catalogs/ejercicios`, `DELETE /catalogs/ejercicios/:id`, `GET/POST /routines` — ver el desajuste de la barra final en §11 —, `GET/DELETE /routines/:id`), con `SUPOSICIÓN` en validaciones no especificadas (nota ≤ 500, duplicados `409`, `GLOBAL` `403`, ejercicio en uso `409`, rutina con días/ejercicios no vacíos) y comparación opaca con `String(...)`. Como `api.js` (`fieldsFrom`) solo conserva el último segmento de `loc`, `POST /routines` reporta errores anidados sin índice y sirve de red de seguridad tras la validación por llaves en cliente.
   - `mock/owner.js`, `mock/ownerMembers.js`, `mock/ownerPlans.js` y `mock/ownerStaff.js`: atienden `GET /analytics/gimnasio/dashboard` (del contrato) y las **PROPUESTAS** de `'owner'`: `GET /owner/ingresos?desde=&hasta=` (devuelve una fila por cada día del rango con ceros, máximo `MAX_RANGE_DAYS = 92`), `GET /owner/socios?estado=&q=` (incluye `entrenador_id` y `entrenador_nombre`), `GET /owner/socios/resumen` (resuelto **antes** de `GET /owner/socios/:id`), `GET /owner/socios/:id`, `GET /owner/planes`, `POST /owner/planes`, `PATCH /owner/planes/:id` (sin tocar `monto_pagado` de membresías vendidas), y personal (`/owner/personal`, `/owner/personal/:id`, `POST /owner/personal/:id/socios` y `DELETE /owner/personal/:id/socios/:socio` devolviendo `null`/204). Reglas `SUPOSICIÓN` (`409`) en personal: documento y correo únicos; un coach con socios asignados no puede perder el rol de coach ni ser desactivado hasta reasignarlos; no se asignan socios a quien no sea coach activo. Un plan desactivado deja de ofrecerse en Recepción (`listPlans` los filtra y `registerMembership` los rechaza), pero los socios vigentes conservan su membresía.

1. **`src/services/auth.js`** *(API real en `/auth/*` + parte simulada en memoria)*:
   - Adaptador `toUser(me)` (traduce `me.nombres`, `me.apellidos`, `me.contexto.rol`, `me.contexto.gimnasio_*` al objeto plano que usa la app).
   - `login(identifier, password)`: en `USE_MOCK` delega a `mockLogin` (incluye `demo@gym.com` y cuentas simuladas de personal en `MOCK_STAFF`); en modo real envía `POST /auth/login` (`auth: false`, incluyendo `gimnasio_codigo` si `VITE_GYM_CODE` existe), guarda el JWT vía `setToken`, limpia `gym-session` y traduce 401 a `INVALID_CREDENTIALS`.
   - `activateAccount({ identifier, documentType, activationToken, password, acceptsPrivacy })`: en `USE_MOCK` delega a `mockActivate` (ignora el token); en modo real envía `POST /auth/activar-cuenta` con `activation_token`, `acepta_datos_ley_29733` y `tipo_documento` (opcional), aplica anti-enumeración (`ACTIVATION_FAILED`) y luego inicia sesión con `login`.
   - `restoreSession()`: en `USE_MOCK` lee `loadSession()` asegurando `role: 'MEMBER'`; en modo real limpia `gym-session`, comprueba `getToken()` y consulta `GET /auth/me` (en 401/403 limpia token y devuelve `null`; en fallo de red/5xx relanza para no expulsar al socio).
   - `saveUser(user)` (solo persiste en `USE_MOCK`) y `logout()` (`clearToken()` + `clearSession()`).
   - `passwords` (solo en memoria para el mock), `MAX_FAILED_ATTEMPTS = 5`, `LOCK_MINUTES = 15`, `failedAttempts = {}`, `AuthError`, `changePassword(userId, currentPassword, newPassword)` (aún simulado; falla cerrado si `passwords[userId] === undefined`) y `requestPasswordReset(_email)` (aún simulado, anti-enumeración).

1b. **`src/services/reception.js`** *(módulo `'reception'` vía `request()`)*:
   - Adaptadores `toPlan`, `toMember`, `toMembership`, `toDayPass`, `toCashSummary` y `toCashClosing` (ES→EN, `Number(...)` para montos decimales) y helper `toAmountText` (normaliza coma decimal a punto con 2 decimales). En `toMember`, los campos propuestos al backend se leen con tolerancia `?? null`: `membershipId` (`membresia_id`), `planName` (`plan_nombre`) y `frozenUntil` (`congelada_hasta`). `pendingActivation` (`pendiente_activacion`) es `false` si la API no lo manda.
   - `listPlans()`, `searchMembers(query)`, `createMember(...)` (devuelve también `activationToken` y `activationTokenExpiresAt`, o `null`), `generateActivationToken(memberId)` (`POST /reception/socios/:id/token-activacion`; invalida el token anterior), `registerMembership(...)` (`POST /reception/membresias`), `freezeMembership(...)` (`POST .../congelar`), `cancelMembership(...)` (`PATCH .../anular`), `createDayPass(...)`, `listDayPasses(limit = 30)`, `getCashSummary(date)` (sin fecha usa el "hoy" del servidor), `closeCash({ countedCash, note })` y `listCashClosings(limit = 10)`.

1c. **`src/services/coach.js`** *(módulo `'coach'` vía `request()`, **PROPUESTAS sin contrato de backend aún**)*:
   - Adaptadores ES→EN: `toCoachMember` (incluye `goal`, `measurements`, `notes`, `lastVisit`), `toMeasurement` y `toNote`.
   - `listCoachMembers(query)` (`GET /coach/socios`), `getCoachMember(memberId)` (`GET /coach/socios/:id`), `addCoachNote({ memberId, text })` (`POST /coach/socios/:id/notas`) y `getAttendance(date)` (`GET /coach/asistencia`).

1d. **`src/services/training.js`** *(módulo `'training'` vía `request()`, **endpoints existentes en el contrato**)*:
   - Se separa de `'coach'` para poder conmutarlo a la API real quitando `training` de `VITE_MOCK_MODULES`. Adaptadores `toExercise` (`isOwn: alcance === 'GIMNASIO'`), `toOption`, `toWeekdayLabel`, `toRoutineSummary`, `toRoutine` y `videoPlatformFor` (`YOUTUBE`, `TIKTOK`, `INSTAGRAM` u `OTRO`, los valores que acepta la base de datos).
   - `listMuscleGroups()`, `listEquipment()`, `listExercises(...)`, `createExercise(...)`, `deleteExercise(id)`, `listRoutines(...)`, `getRoutine(id)`, `createRoutine(...)`, `deleteRoutine(id)` y `assignRoutine(...)`.
   - **Limitaciones del contrato actual:** no existe endpoint de edición (`PATCH`/`PUT`) ni de asignación directa; `assignRoutine` lee la plantilla (`GET /routines/:id`) y crea una copia para el socio (`POST /routines`, sin barra final), es decir, **dos peticiones no atómicas**. Los IDs se comparan como texto opaco (`String(...)`).

1e. **`src/services/owner.js`** *(dos módulos vía `request()`: `'analytics'` en el contrato + `'owner'` propuesta)*:
   - Adaptadores `toDashboard`, `toIncome`, `toOwnerMember` (extiende `toMember` exportado desde `reception.js` con `registeredAt`, `coachId` y `coachName`), `toMemberSummary`, `toMemberDetail`, `toOwnerPlan` y `toStaff`.
   - `getDashboard()` (`GET /analytics/gimnasio/dashboard`, conmutable a API real quitando `analytics` de `VITE_MOCK_MODULES`), `getIncome({ from, to })`, `MEMBER_STATES`, `listOwnerMembers(...)`, `getMemberSummary()`, `getMemberDetail(memberId)`, `listOwnerPlans()`, `createPlan(...)`, `updatePlan(...)`, `STAFF_ROLES`, `listStaff()`, `getStaffDetail(staffId)`, `createStaff(...)` (sin contraseña: la persona activa su propia cuenta con `POST /auth/activar-cuenta`), `updateStaff({ id, role, active })` (envía solo los campos `!== undefined` para que `active: false` viaje), `assignMember(...)` y `unassignMember(...)` (`method: 'DELETE'`, respuesta 204) como **PROPUESTAS** en `'owner'`. Para Renovar/Congelar/Anular membresías reutiliza los endpoints reales de `reception.js`.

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
   - Constantes: `CANCEL_LIMIT_HOURS = 2`, `WEEKLY_LIMIT = 3`, `CLASS_TYPES` (`spinning`, `yoga`, `funcional`, `zumba`, `box`; el filtro "sin filtrar" es `'todas'` y no está en la lista). Clase `ReservationError(code, message)`.
   - Genera sesiones de `-7` a `+13` días (cruce deliberado mar/jue Zumba vs Boxeo).
   - `getSessions(userId, date, type = 'todas')`, `getSession(userId, sessionId)`, `getMyReservations(userId)`, `getNextReservation(userId)`.
   - `reserveSession(userId, sessionId)`: `NOT_FOUND` → `CLASS_STARTED` → `NO_MEMBERSHIP` → `MEMBERSHIP_EXPIRED` → `ALREADY_RESERVED` → `TIME_CONFLICT` → `WEEKLY_LIMIT` → `FULL`. Promueve desde lista de espera si correspondía.
   - `joinWaitlist(userId, sessionId)` y `cancelReservation(userId, sessionId)` (`TOO_LATE` si faltan < 2 h en confirmadas).

7. **`src/services/routines.js`** (clave `localStorage`: `'gym-workouts'`):
   - `WEEK_DAYS` (`lun`..`dom`), `PLAN` (`Plan de hipertrofia`, 6 días, domingo descanso, 20 ejercicios), `WorkoutError`.
   - `getRoutine(userId)`, `getWorkoutHistory(userId)`, `getTodayRoutine(userId)`, `saveWorkout(userId, dayKey, completed, weights = {})` (`NO_ROUTINE` → `NOT_FOUND` → `NOT_TODAY` → `INVALID_DATA` → `INVALID_WEIGHT` → `ALREADY_LOGGED` → `EMPTY_WORKOUT`).

8. **`src/services/progress.js`** (claves `localStorage`: `'gym-measurements'` y `'gym-weight-goal'`):
   - `MeasurementError(code, message, fields = {})`.
   - `getProgress(userId)`, `saveMeasurement(userId, values)`, `updateMeasurement(userId, values)`, `saveWeightGoal(userId, goalKg)`, `deleteMeasurement(userId, date)`.

### 5.5 Componentes reutilizables (`src/components/`, 59 archivos)

#### Navegación, guardias y estructura
- **`SessionLoader.jsx`**: pantalla de espera mientras se verifica la sesión (`Verificando tu sesión…`), con aviso tras 4 s si el servidor está despertando.
- **`PageLoader.jsx`**: spinner centrado a alto completo usado como `fallback` de `<Suspense>` al cargar áreas lazy.
- **`MockDataNotice.jsx`**: banner ámbar (`role="note"`) que acepta en `moduleName` un nombre o arreglo (`[moduleName].flat()`), visible cuando alguno es simulado (`names.some(isMocked)`); ofrece botón `"Reiniciar"` que confirma, importa `resetDb()` dinámicamente y recarga.
- **`Notice.jsx`**: aviso verde compartido de éxito/estado (`role="status"`, ícono `CircleCheck` y botón `X` de cierre); devuelve `null` si no hay `message`. Usado actualmente en el área del Dueño (`DuenoSocios`, `DuenoSocioFicha`, `DuenoPlanes`, `DuenoPersonal`, `DuenoPersonalFicha`); Recepción y Coach aún mantienen bloques inline equivalentes.
- **`OwnerHomeLink.jsx`**: enlace `"Panel del dueño"` (`compact` solo ícono en cabecera móvil; completo en sidebar) que devuelve `null` si `user.role !== ROLES.OWNER` (solo UX).
- **`StatCard.jsx`**: tarjeta compartida de indicador (`label`, `value`, `hint`, `featured`) usada en Recepción (`Caja`) y Dueño (`DuenoPanel`, `DuenoIngresos`, `DuenoSocios`, `DuenoSocioFicha`).
- **`CashClosingList.jsx`**: lista compartida de cierres de caja usada en Recepción (`Caja`) y Dueño (`ClosingsSection`).
- **`src/components/members/`** *(piezas compartidas de socios entre Recepción y Dueño; no importan de `src/areas/`)*: `RenewDialog.jsx`, `FreezeDialog.jsx`, `CancelDialog.jsx`, `usePlans.js`, `MemberActionButtons.jsx` (Renovar siempre; Congelar/Anular solo con `membershipId`; Token solo con `pendingActivation`), `MemberActionDialog.jsx` (diccionario `DIALOGS`: `renew`, `freeze`, `cancel`, `token`), `ActivationTokenDialog.jsx` (genera un token nuevo al abrirse), `ActivationTokenBox.jsx` (muestra y copia el token) y `MemberCard.jsx` (acepta prop opcional `detailTo` para mostrar `"Ver ficha"` en el Dueño).
- **`RequireAuth.jsx`**: espera `isCheckingSession` (`SessionLoader`), muestra `ErrorState` con `Reintentar` si falló la red (`sessionError`), redirige a `/` si `loggedOut`, o a `/login` con `state={{ from: location }}` si no hay `user`; con sesión renderiza `<Outlet />`.
- **`GuestOnly.jsx`**: espera `isCheckingSession` (`SessionLoader`) y, si `user` existe, redirige a `homeForRole(user.role)`; si no, renderiza `<Outlet />`.
- **`RequireRole.jsx`**: se monta dentro de `RequireAuth`; si `!allow.includes(user.role)` redirige a `homeForRole(user.role)` (solo UX; la seguridad real la impone la API con 403).
- **`TabBar.jsx`**: barra inferior flotante (`fixed bottom-4`: `Inicio`, `Clases`, `Rutina`, `Progreso`, `Perfil`) con `NavLink` y estado activo visual; todavía no usa `env(safe-area-inset-bottom)`.
- **`PageHeader.jsx`**: cabecera reutilizable `{ title, backTo = '/perfil', backLabel = 'Perfil', onBackClick }` con `<Link>` táctil `size-11` y `<h1>`. Permite interceptar el regreso (p. ej. `EditarPerfil`).
- **`PagePlaceholder.jsx`**: plantilla limpia para pantallas pendientes (`icon`, `title`, `description`, `backTo`).

#### Estados de carga, vacío, error y hojas modales
- **`Skeleton.jsx`**: bloque animado configurable con `className`.
- **`ErrorState.jsx`**: tarjeta `role="alert"` con `TriangleAlert`, `message` y botón opcional `onRetry` ("Reintentar").
- **`EmptyCard.jsx`**: tarjeta con borde punteado, `message` y `<Link>` opcional (`actionLabel`, `to`).
- **`BottomSheet.jsx`**: **modal móvil usado en la app del socio.** Envuelve `<dialog>` nativo sincronizando `showModal()`/`close()` con `open`, genera id único con `useId()` para `aria-labelledby`, cierra en backdrop/`Escape` y expone `{ open, onClose, title, children }`.
- **`Dialog.jsx`**: **modal responsivo usado en plataformas de personal** (`{ title, onClose, children }`, montaje condicional desde el padre). Abre con `showModal()` al montar, sube desde abajo en móvil y se centra en `sm:`, incluye botón ✕ `size-11` y respeta `env(safe-area-inset-bottom)`. **Advertencia:** NO añadir `dialog.close()` en la limpieza del `useEffect`: en desarrollo (`StrictMode`) dispara el evento `close`, llama a `onClose` y cierra la ventana sola al abrirse; al desmontar, el navegador ya la retira.
- **`DiscardChangesSheet.jsx`**: hoja modal sobre `BottomSheet` (`{ open, onKeepEditing, onDiscard }`) para confirmar descarte de cambios sin guardar.
- **`DeleteAccountSheet.jsx`**: hoja modal sobre `BottomSheet` (`{ open, userId, membershipEndDate, onClose, onRequested }`) que monta `DeleteContent` solo cuando `open` es `true`, exige escribir `ELIMINAR` (case-insensitive) y muestra `<p role="note">` ámbar si `membershipEndDate` existe.

#### Formularios de cuenta, genéricos y accesibles
- **`FormField.jsx`**: campo usado en Auth (`Login`, `ActivarCuenta`, `Recuperar`) y en formularios/diálogos de Recepción, Coach y Dueño (con toggle de contraseña y `aria-invalid`/`aria-describedby`).
- **`SelectField.jsx`**: lista desplegable accesible (`options: [{ value, label }]`) con aspecto idéntico a `FormField`, `ChevronDown` y `aria-invalid`/`aria-describedby`.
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

### 5.6 Pantallas por módulo (`src/pages/`, 27 archivos)

#### `mod_1_auth/auth/` — Autenticación, acceso y Perfil
- **`Bienvenida.jsx` (`/`)**, **`Login.jsx` (`/login`)**, **`ActivarCuenta.jsx` (`/activar-cuenta`)**, **`PanelProximamente.jsx` (`/panel`)**, **`Recuperar.jsx` (`/recuperar`)**, **`Qr.jsx` (`/qr`)**: acceso público, login con correo o DNI y aviso de sesión expirada, activación de cuenta con token de recepción, tipo de documento opcional y Ley 29733, pantalla temporal para roles sin app propia con enlaces `"Ir a …"` (`areasForRole`), recuperación anti-enumeración y placeholder para QR.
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
- **`Inicio.jsx` (`/inicio`)**, **`MembershipSection.jsx`**, **`NextClassSection.jsx`**, **`RoutineSection.jsx`**, **`Notificaciones.jsx` (`/notificaciones`)**: saludo por hora local, `usePullToRefresh` + botón actualizar, accesos rápidos y 3 secciones independientes. `Notificaciones` es una pantalla estática que siempre dice que no hay avisos.
- **`Progreso.jsx` (`/progreso`)**: gráfico `LineChart` interactivo (`?metrica=`, `?rango=`), meta de peso (`WeightGoalSheet`), formulario crear/actualizar hoy (`MeasurementForm` con `key={formKey}`) e historial con borrado exclusivo del día actual (`DeleteMeasurementSheet`).

#### `mod_5_analytics/` y `mod_6_checkout/checkout/`
- **`NotFound.jsx` (`*`)**: página 404 con enlace a `/inicio`.
- **`Checkout.jsx` (`/checkout/:planId`)**: corre dentro de `FocusLayout`, monta `<CheckoutForm key={summary.plan.id}>`, integra `<CouponField>` recalculando `totalCents` derivado, genera clave única de intento por clic (`attemptKeyRef` con `crypto.randomUUID?.()` + fallback local, limpiándose solo ante `GymError` y nunca ante fallos de red) y muestra comprobante final.

#### `src/areas/recepcion/` — Plataforma de Recepción (carga lazy, 9 archivos)
- **`constants.js`**: re-exports de `DOCUMENT_TYPE_OPTIONS` (`../../lib/documents`), `PAYMENT_METHOD_OPTIONS` y `paymentMethodLabel` (`../../lib/payments`).
- **`format.js`**: re-exports de `formatMoney` (`../../lib/money`), `describeDifference` (`../../lib/cash`) y `membershipStatus` (`../../lib/membership`).
- **`RecepcionLayout.jsx`**: marco responsive con menú lateral fijo (`lg:`, incluye `<OwnerHomeLink />`), cabecera (`<OwnerHomeLink compact />`) y barra inferior móvil de 5 pestañas (`grid-cols-5`, `shortLabel: 'Nuevo'` en "Nuevo socio", `pb-[env(safe-area-inset-bottom)]` y `min-h-14`) y `<MockDataNotice moduleName="reception" />`.
- **`RecepcionInicio.jsx` (`/recepcion`)**: saludo al personal y cuadrícula 2×2 con accesos directos a socios, nuevo socio, pases diarios y caja del día.
- **`Socios.jsx` (`/recepcion/socios`)**: búsqueda con debounce (300 ms), `requestKey` + bandera anti-race `ignore`, tarjetas de 2 columnas en desktop y aviso verde `role="status"` usando `MemberCard` y `MemberActionDialog` desde `components/members/`.
- **`NuevoSocio.jsx` (`/recepcion/socios/nuevo`)**: usa `usePlans()` de `components/members/`, formulario en dos `<fieldset>` (`validateNewMember`), rellena monto al elegir plan, mapea errores 422 (`API_FIELD_TO_FORM_FIELD`), muestra el mensaje del servidor en 409 y, tras el alta, un resumen con `ActivationTokenBox` si la API devolvió un token.
- **`PasesDiarios.jsx` (`/recepcion/pases`)**: formulario de cobro de pase diario (`validateDayPass`, precio sugerido `'15.00'`) + lista y total recaudado del día (`todayISO()`, filtrando `pass.date === today`).
- **`CloseCashDialog.jsx`** y **`Caja.jsx` (`/recepcion/caja`)**: carga simultánea con `Promise.all([getCashSummary(), listCashClosings()])` y patrón `result = { key, ... }`, usa `StatCard`, `plural` y `CashClosingList`, desglose por método y cierre (`CloseCashDialog` montado solo mientras `isClosing && summary`).

#### `src/areas/coach/` — Plataforma del Coach (carga lazy, 14 archivos)
- **`format.js`**: `describeVisit(isoDate)`, `formatNoteDate(isoDateTime)`, `formatChange(from, to, unit)`, `formatRest(seconds)` y `describeSets(row)`.
- **`CoachLayout.jsx`**: marco responsive con barra superior (`<OwnerHomeLink compact />`) y menú inferior de 4 pestañas (`grid-cols-4`, `Hoy`, `Mis socios`, `Ejercicios`, `Rutinas`, `pb-[env(safe-area-inset-bottom)]` y `min-h-14`) más `<MockDataNotice moduleName={['coach', 'training']} />`.
- **`CoachHoy.jsx` (`/coach`)**: saludo con `formatLongDate()` + `first-letter:uppercase`, carga paralela con `Promise.all([listCoachMembers(), getAttendance()])`, 3 métricas resumen, alertas de membresías y asistencias de hoy (la fila es `<Link>` solo si `visit.isMine`).
- **`CoachSocios.jsx` (`/coach/socios`)**: listado de socios asignados con buscador debounced (`SEARCH_DELAY_MS = 300`), `requestKey`, bandera `ignore` y badge de estado vía `lib/membership`.
- **`CoachSocioFicha.jsx` (`/coach/socios/:memberId`)** y **`MemberRoutines.jsx`**: ficha del socio con `useEffect` dependiente de `[memberId, requestKey]`, `NOT_FOUND`, objetivo, medidas, sección autónoma `"Rutina"` (`MemberRoutines` con listado y asignación de plantilla) y notas (`validateCoachNote`).
- **`Ejercicios.jsx` (`/coach/ejercicios`)**, **`ExerciseDialog.jsx`** y **`DeleteExerciseDialog.jsx`**: biblioteca con búsqueda debounced (`300 ms`) y filtros, creación con mapeo `INVALID_DATA`/`CONFLICT`, borrado exclusivo de ejercicios `isOwn` (`NOT_FOUND`, `CONFLICT`, `FORBIDDEN`) y enlaces de video con `target="_blank" rel="noopener noreferrer"`.
- **`Rutinas.jsx` (`/coach/rutinas`)**, **`RutinaDetalle.jsx` (`/coach/rutinas/:routineId`)**, **`AssignRoutineDialog.jsx`** y **`DeleteRoutineDialog.jsx`**: lista filtrada en cliente (`Plantillas`, `Asignadas`, `Todas`), detalle de días/ejercicios, diálogo bidireccional de asignación (usa `hasTemplate` en el `useEffect` para no depender del literal `template`) y confirmación de borrado.
- **`RutinaNueva.jsx` (`/coach/rutinas/nueva`)**: constructor inmutable de estado anidado (rutina → días → filas) usando llaves únicas `crypto.randomUUID()` creadas **solo** en fábricas/inicializador perezoso/manejadores (`updateDay`/`removeDay`/`updateExercise`/`removeExercise` operan por `key`, nunca por índice) y nombres únicos por campo (`day-<key>-*`, `ex-<key>-*`).

#### `src/areas/dueno/` — Plataforma del Dueño (carga lazy, 20 archivos)
- **`periods.js`**: `MAX_RANGE_DAYS = 92` y `periodPresets(today)` (`Este mes`, `Mes pasado`, `Últimos 30 días` en hora local).
- **`staff.js`**: `STAFF_ROLE_OPTIONS` (usando `roleLabel`) y `staffStatus(status)` para chips (`ACTIVO`, `PENDIENTE`, `INACTIVO`).
- **`DuenoLayout.jsx`**: marco responsive con menú lateral (`Otras áreas` vía `areasForRole`), menú inferior móvil de 5 pestañas (`Panel`, `Ingresos`, `Socios` con `end: false`, `Planes`, `Personal` con `end: false`, usando `auto-cols-fr grid-flow-col pb-[env(safe-area-inset-bottom)]` + `min-h-14`) y `<MockDataNotice moduleName={['analytics', 'owner', 'reception']} />`.
- **`DuenoPanel.jsx` (`/dueno`)**: saludo con `formatLongDate()` + `first-letter:uppercase`, carga independiente con `Promise.allSettled([getDashboard(), getCashSummary()])` (cada sección muestra su propio error/reintento), barra de reparto calculada con `membershipsShare` y `100 - membershipsShare`, caja de hoy y accesos a otras áreas.
- **`DailyBars.jsx`**, **`MethodBreakdown.jsx`** y **`ClosingsSection.jsx`**: gráfico de barras apiladas con `div`s (sin librerías) + tabla `<details>` accesible, barras por método con `paymentMethodLabel` y carga autónoma de cierres (`CashClosingList`).
- **`DuenoIngresos.jsx` (`/dueno/ingresos`)**: período en la URL con `useSearchParams` (`?desde=&hasta=`), estado `draft` `null` sin copiar parámetros en efectos, validación en cliente (`validateIncomeRange`) + errores `INVALID_DATA` de la API y `safeFormatDate` (ida y vuelta real con `toISODate` para no fallar ante fechas manipuladas en la URL).
- **`DuenoSocios.jsx` (`/dueno/socios`)**: resumen de renovaciones (`getMemberSummary` vía `useRemoteData`, con enlaces pre-filtrados), filtros en URL (`?estado=`, ignorando valores desconocidos), búsqueda debounced (300 ms), `<Notice>` y tarjetas `MemberCard` (`detailTo` + `MemberActionDialog`) recargando lista y resumen tras cada acción.
- **`DuenoSocioFicha.jsx` (`/dueno/socios/:memberId`)**: ficha de solo lectura (`useRemoteData`), línea del coach asignado (`Coach: …` / `Sin coach asignado`), `<Notice>`, manejo de `NOT_FOUND` por `errorCode` sin botón Reintentar, `dateOrDash` ante fechas ausentes, historial de membresías/pagos (`periodState`), asistencia reciente y acciones (`MemberActionButtons`/`MemberActionDialog`).
- **`DuenoPlanes.jsx` (`/dueno/planes`)**, **`PlanFormDialog.jsx`**, **`PlanPriceDialog.jsx`** y **`PlanStatusDialog.jsx`**: catálogo de planes con conteo de socios vigentes, `<Notice>`, creación (`CONFLICT` en nombre), edición de precio (sin alterar membresías ya vendidas) y confirmación al activar/desactivar (un plan desactivado deja de ofrecerse en Recepción, conservando los vigentes su membresía).
- **`DuenoPersonal.jsx` (`/dueno/personal`)** y **`PersonalFormDialog.jsx`**: listado filtrado en cliente vía `?rol=` (`STAFF_ROLES`) con contadores sobre el total, `<Notice>` y alta sin contraseña (`validateStaff`, mapeo de `CONFLICT` e `INVALID_DATA`); la persona activa luego su cuenta vía `/auth/activar-cuenta`.
- **`DuenoPersonalFicha.jsx` (`/dueno/personal/:staffId`)**, **`PersonalRoleDialog.jsx`**, **`PersonalStatusDialog.jsx`** y **`AssignMembersDialog.jsx`**: ficha con `NOT_FOUND` sin reintento, aviso ámbar para cuentas `PENDIENTE`, cambio de rol, quitar/devolver acceso (botón bloqueado y `409` en API si es coach con socios asignados), y asignación/desasignación de socios para coaches con liberación de `busyId` en `finally`.

---

## 6. Claves de `localStorage` y estado en memoria

Regla: todo acceso a `localStorage` va en `try/catch`. Hoy la cumplen `token.js` y `mock/db.js`; en `session.js`, `gym.js`, `profile.js`, `classes.js`, `routines.js`, `progress.js` (medidas) y `privacy.js` solo la lectura está protegida, no la escritura:

| Clave | Archivo dueño | Qué guarda y estructura |
|---|---|---|
| `gym-token` | `src/lib/token.js` | Token JWT (`access_token`) de la API real. Se borra en `logout()` o al recibir 401/403 (excepción documentada en §9.3). |
| `gym-mock-db` | `src/services/mock/db.js` | Base de datos simulada compartida entre plataformas de personal (`{ version: 8, plans, socios, personal, pases, congelamientos, cierres, asistencias, notas_coach, grupos_musculares, equipamiento, ejercicios, rutinas }`, con `personal` sin contraseñas, `fecha_registro`, historial de pagos, `entrenador_id`, `objetivo` y `medidas` en `socios`) y respaldo `memoryDb` en memoria. |
| `gym-session` | `src/lib/session.js` | Sesión activa en **modo simulado (`USE_MOCK`)**: `{ id, firstName, lastName, email, role, gym }`. Se borra en `logout()` y al iniciar sesión con API real. |
| `gym-billing` | `src/services/gym.js` | Mapa por `userId`: `{ [userId]: { membership: { planId, plan, endDate } \| null, payments: [{ id, date, planName, amountCents, couponCode?, discountCents?, method, status }], idempotency?: { [key]: { payment, membership } } } }`. |
| `gym-profile` | `src/services/profile.js` | Mapa por `userId`: `{ [userId]: { firstName, lastName, phone } }`. |
| `gym-reservations` | `src/services/classes.js` | Mapa por `userId`: `{ [userId]: { reserved: [sessionId, ...], waitlist: [sessionId, ...] } }`. |
| `gym-workouts` | `src/services/routines.js` | Mapa por `userId`: `{ [userId]: [{ date: 'YYYY-MM-DD', dayKey, completedSets, totalSets, weights: { [exId]: kg } }] }` (`completedSets` es el total de series; no se guarda el detalle por ejercicio). |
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
- **Mutaciones / acciones y errores de API:** estado `isSubmitting` deshabilitando `<fieldset>` o botón, `try / catch / finally`, decisión estricta por **`error.code`** (nunca por el texto de `error.message`) y recarga (`reload()`) cuando aplique.
- **Estado en la URL:** filtros, rangos y vistas compartibles (`?dia=`, `?tipo=`, `?metrica=`, `?rango=`, `?metodo=`, `?mes=`, `?desde=`, `?hasta=`, `?estado=`, `?rol=`) en `useSearchParams`, clonando cuando convenga, omitiendo valores por defecto para mantener URLs limpias y **validando siempre** el valor leído.

---

## 8. Diseño, UX (mobile-first) y accesibilidad

- **Móvil primero y escritorio por ámbito:** la **app del socio** se centra en `max-w-md` (~360–430 px). Las **plataformas de personal** se diseñan primero para 360 px con barra inferior móvil (`pb-[env(safe-area-inset-bottom)]`) y se expanden en pantallas grandes: Coach a `max-w-3xl`; Recepción y Dueño con menú lateral fijo (`lg:pl-64`) y contenido `max-w-5xl`.
- **Paleta estricta (`src/index.css`):** `brand-50/100/500/600/700`, `accent-400/500`, `slate-*`, `emerald-*` (éxito/activo/cumplido), `amber-*` (advertencia preventiva/por vencer) y `red-*` (error/destructivo).
- **Táctil y tipografía:** áreas ≥ **44×44 px** (`min-h-11` / `size-11`), feedback `active:scale-95` / `active:scale-[0.98]`, fuente mínima **16 px** (`text-base`) en inputs móviles y anchos dinámicos de barras de progreso en `style={{ width }}` (no clases Tailwind armadas por concatenación).
- **Accesibilidad obligatoria:**
  - Estado = **color + texto/ícono** (nunca solo color).
  - `aria-label` en botones solo-ícono; `aria-hidden="true"` en elementos decorativos; `sr-only` para contexto de lectores de pantalla (p. ej. días del calendario o requisitos).
  - `role="alert"` en errores, `role="status"` en avisos de éxito/estado, `role="note"` en advertencias contextuales dentro de hojas, `role="switch"` en interruptores, `role="progressbar"` en barras de progreso y `aria-live="polite"` en encabezados cambiantes sin quitarles su jerarquía `<h2>`.
  - Respetar `env(safe-area-inset-bottom)` en barras fijas inferiores.

---

## 9. Seguridad (no negociable)

1. **El servidor es la única autoridad:** guardias de ruta (`RequireAuth`, `GuestOnly`, `RequireRole` con `rolesForArea`), botones deshabilitados y validaciones en cliente son **solo UX**; los permisos reales los impone la API (401/403). Precios, cupones, idempotencia de pagos, vigencia de membresía, racha/progreso semanal, bloqueo por intentos fallidos, cancelaciones y ventana de "solo hoy" se deciden en el servicio/backend.
2. **Integridad e idempotencia en pagos:** el cliente envía únicamente `planId`, `method`, texto de `couponCode` y `idempotencyKey`. El dinero se calcula en **céntimos enteros**. Un `GymError` reinicia la clave de intento; un error desconocido la conserva para evitar doble cobro al reintentar.
3. **Sin secretos en el navegador (con excepción documentada):** prohibido guardar contraseñas o tarjetas en `localStorage`/`sessionStorage`, y en general tokens reales; **excepción documentada (Lección 11):** mientras el backend entregue JWT en el cuerpo de `/auth/login`, el token `gym-token` se guarda en `localStorage` exclusivamente a través de `src/lib/token.js` (`try/catch`), con mitigación futura planeada hacia cookies `HttpOnly`. En el mock, las contraseñas y bloqueos viven solo en memoria.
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
- Modificar código del backend (repositorio separado) o conectar a la API real módulos aún simulados sin encargo explícito.

---

## 11. Estado actual del proyecto, detalles técnicos conocidos y hoja de ruta

### Módulos completados hasta hoy (`main`)
- **Base y Autenticación:** diseño mobile-first con Tailwind v4, `Bienvenida`, `Login`, `ActivarCuenta`, `PanelProximamente`, `Recuperar`, `AuthContext` con restauración de sesión (`GET /auth/me`), cliente `apiRequest` (`USE_MOCK` en desarrollo sin `VITE_API_URL`) y guardias `RequireAuth` / `GuestOnly` / `RequireRole`.
- **Plataformas de personal y Recepción completa (Lecciones 12, 13 y 14):** estructura lazy por rol (`src/areas/recepcion/*`), puerta única `request(moduleName, endpoint)` (`config.js`, `VITE_MOCK_MODULES`), API simulada con la forma del contrato (`services/mock/{db.js,router.js}` v3), utilidades en céntimos (`lib/money.js`), adaptadores (`services/reception.js`), `MockDataNotice`, `SelectField`, `PageLoader`, `Dialog`, `usePlans`, `RecepcionInicio`, `Socios` (con renovar/congelar/anular membresías), `NuevoSocio`, `PasesDiarios` y `Caja` (resumen, cierre con `CloseCashDialog` e historial).
- **Plataforma del Coach — parte 1 (Lección 15):** rutas lazy `/coach`, `/coach/socios` y `/coach/socios/:memberId` (`src/areas/coach/*`), `TRAINER` redirigido a `/coach` en `roles.js`, `lib/membership.js` y `services/mock/helpers.js` compartidos, `db.js` v4 (`asistencias`, `notas_coach`, objetivos/medidas), `services/coach.js` y `services/mock/coach.js` con 4 endpoints propuestos (sin contrato aún), buscador debounced, ficha protegida por asignación (`findMine` 404) y notas del Coach (`validateCoachNote`).
- **Plataforma del Coach — parte 2: Ejercicios y Rutinas (Lección 16):** módulo `training` independiente (`services/training.js`, `services/mock/training.js`, conmutable vía `VITE_MOCK_MODULES` porque sí existe en el contrato), `NOT_HANDLED` movido a `helpers.js`, `MockDataNotice` multi-módulo, `db.js` v5 (catálogos, 17 ejercicios, 3 rutinas), rutas lazy `/coach/ejercicios`, `/coach/rutinas`, `/coach/rutinas/nueva` (antes de `:routineId`) y `/coach/rutinas/:routineId`, menú inferior de 4 pestañas, sección `MemberRoutines` en ficha, constructor inmutable por llaves propias (`RutinaNueva`) y asignación mediante lectura + copia en 2 peticiones no atómicas (sin endpoint de edición ni asignación directa en el contrato).
- **Plataforma del Dueño — parte 1: Panel e Ingresos (Lección 17):** piezas compartidas extraídas desde Recepción (`lib/{cash,payments,text}.js`, `lib/money.js` `formatMoney`, `components/{StatCard,CashClosingList}.jsx`, `mock/payments.js` como fuente única `listPayments`/`paymentsOf`), `db.js` v6 con historial de pagos (`membresias[0]` ya no es la actual → `currentMembership`), `OwnerHomeLink` en Recepción/Coach, `GYM_OWNER` redirigido directo a `/dueno`, rutas lazy `/dueno` y `/dueno/ingresos`, módulos `analytics` (contrato real) y `owner` (propuesta), Panel con `Promise.allSettled` e Ingresos con período en `useSearchParams`, `safeFormatDate` y gráfico de `div`s sin librerías.
- **Plataforma del Dueño — parte 2: Socios y Planes (Lección 18):** piezas de socios compartidas en `components/members/` (`RenewDialog`, `FreezeDialog`, `CancelDialog`, `usePlans`, `MemberActionButtons`, `MemberActionDialog`, `MemberCard`), hook `useRemoteData`, `toSearchItem` movido a `helpers.js`, `db.js` v7 (`fecha_registro`), `mock/ownerMembers.js` y `mock/ownerPlans.js` (endpoints propuestos en `'owner'`), rutas lazy `/dueno/socios`, `/dueno/socios/:memberId` y `/dueno/planes`, menú del Dueño de 4 pestañas, filtros `?estado=` en URL, ficha con historial de pagos/asistencia, y gestión de planes (desactivar oculta en Recepción conservando vigentes; editar precio no modifica ventas pasadas).
- **Plataforma del Dueño — parte 3: Personal (Lección 19):** piezas compartidas (`components/Notice.jsx`, `lib/documents.js`, `validatePerson` interna en `validators.js`), `db.js` v8 (`personal`, estado deducido de `activo` y `activada`, sin contraseñas: cada persona activa su cuenta vía `POST /auth/activar-cuenta`), `mock/ownerStaff.js` y `entrenador_id`/`entrenador_nombre` en `mock/ownerMembers.js` (endpoints propuestos `/owner/personal…`), rutas lazy `/dueno/personal` y `/dueno/personal/:staffId`, menú de 5 pestañas en `DuenoLayout`, filtros `?rol=` en URL, alta/rol/acceso (regla `409` para coach con socios), asignación de socios desde ficha del coach y línea del coach en `DuenoSocioFicha`.
- **Inicio y Notificaciones:** dashboard por secciones independientes (`MembershipSection`, `NextClassSection`, `RoutineSection`), esqueletos, pull-to-refresh táctil + botón manual y bandeja `/notificaciones`.
- **Clases y Reservas:** selector de 7 días y filtro de disciplina en URL, `DetalleClase`, `MisReservas` (Próximas/Historial), `ReservationsContext`, lista de espera, límite semanal (3), cruce horario, bloqueo de clases iniciadas, cancelación con confirmación previa y manejo de carrera.
- **Rutina e Historial:** plan semanal de 6 días + descanso (`?dia=`), racha semanal, series completadas, peso levantado (kg) con referencia previa, protección ante cambio de día sin guardar e historial (`/rutina/historial`).
- **Progreso Corporal:** gráfico `LineChart` interactivo (`?metrica=`, `?rango=`), IMC, meta de peso (`WeightGoalSheet`), creación/edición de medidas de hoy (`MeasurementForm`) y borrado confirmado exclusivo de hoy (`DeleteMeasurementSheet`).
- **Perfil completo (Lecciones 9 y 10):** avatar e identidad (`Perfil` con 6 secciones), edición con confirmación al salir sin guardar (`EditarPerfil` + `DiscardChangesSheet`), membresía con carga única y marca de `"Tu plan actual"` (`Membresia` + `MembershipPanel` + `PlanCard`), historial filtrable (`Pagos` con `?metodo=`), comprobante individual anti-enumeración (`PagoDetalle`), asistencias con progreso semanal y calendario mensual (`Asistencias` + `AttendanceCalendar`), seguridad con ojo por campo, medidor, requisitos en vivo y bloqueo tras 5 fallos (`Seguridad` + `PasswordField` + `PasswordStrength`), y privacidad con consentimientos, descarga JSON y borrado a 30 días con aviso de membresía vigente (`Privacidad` + `SwitchRow` + `DeleteAccountSheet`).
- **Checkout completo:** flujo sin barra inferior (`FocusLayout`), resumen de vigencia, cupón validado/recalculado en servidor (`CouponField`), selección de método e idempotencia ante reintentos (`Checkout` + `attemptKeyRef`).

### Detalles técnicos preexistentes a tener en cuenta (no tocar salvo encargo)
- **Reglas de contraseña en `ActivarCuenta` y `Seguridad`:** `ActivarCuenta.jsx` (`validateActivation` en `src/lib/validators.js`) ya reutiliza `validateNewPassword` de `src/lib/security.js` (≥ 8 chars, mayúscula, minúscula, número, máximo 72); `validateRegister` permanece sin uso en `validators.js` pendiente de limpieza.
- **Error conocido (rutinas en modo simulado):** `src/services/training.js` pide `/routines`, pero `src/services/mock/training.js` (líneas 236-237) solo reconoce `/routines/`. Con `training` simulado, listar, crear y asignar rutinas responde `404 NOT_FOUND`.
- **Token de activación incompleto en el mock:** el alta de socios simulada no devuelve token ni `pendiente_activacion`, y no existe la ruta simulada `token-activacion`. Con login real y `reception` simulada, un socio creado en Recepción no puede activar su cuenta.
- **Personal sin token:** la activación exige un token, pero el alta de personal del Dueño (`PersonalFormDialog`, `DuenoPersonalFicha`) no lo muestra ni lo menciona.
- **Activación a medias:** `activateAccount` activa y luego inicia sesión. Si falla solo el login (p. ej. por red), reintentar puede dar `ACTIVATION_FAILED` porque el token ya se usó; el socio debe entrar por `/login`.
- **Módulos simulados en producción:** `isMocked()` no comprueba `import.meta.env.DEV`, así que `VITE_MOCK_MODULES` también se aplica al build de producción.
- **App del socio con login real:** sus servicios no pasan por `request()` y solo siembran datos para `user.id === 1`. Un socio real ve todo vacío; cambiar la contraseña siempre falla, y la recuperación, los consentimientos y la eliminación de cuenta nunca llegan al servidor.
- En `src/context/AuthProvider.jsx` (línea 78), `logout()` usa `window.confirm(...)` nativo (candidato futuro a `BottomSheet`).
- En `index.html`, `<title>` sigue siendo `gym-app` y `<meta name="viewport">` aún no incluye `viewport-fit=cover` (por si se ajusta para `safe-area-inset-bottom` en iOS).
- En `src/services/classes.js`, `getNextReservation` se conserva exportada aunque `NextClassSection` ahora usa `ReservationsContext`.
- En `src/services/progress.js`, `getProgress` sigue devolviendo `loggedToday` por compatibilidad aunque `Progreso.jsx` usa `progress.today`.

### Siguientes pasos previstos en la hoja de ruta
1. **Pasar a la API real módulo por módulo (`VITE_MOCK_MODULES`):** `auth` ya usa la API real; `training` (ejercicios/rutinas) y `analytics` (dashboard) ya tienen contrato y se pueden conmutar quitándolos de `VITE_MOCK_MODULES`; `reception`, `coach` y `owner` se irán conmutando conforme el backend publique sus endpoints.
2. **Conectar la app del socio con las plataformas de personal:** pasar primero sus servicios a `request()` (hoy `VITE_MOCK_MODULES` no los afecta) y reemplazar los mocks locales de socio (`routines`, `progress`, `attendance`, `classes`, `gym`, `profile`) para que la rutina asignada por el Coach, las asistencias registradas y las membresías vendidas compartan datos reales.
3. **Perfil avanzado con backend (Lección 10b):** cambio de correo con verificación y gestión de sesiones activas en otros dispositivos.
4. **Acceso QR en vivo (`/qr`):** sustituir el placeholder actual por pase dinámico.
5. **Endurecimiento técnico y PWA:** incorporación de TanStack Query para caché/sincronización, migración de JWT a cookies `HttpOnly`, Web App Manifest, íconos instalables y Service Worker.

### Decisiones de producto abiertas (preguntar al dueño antes de asumir)
- **Contrato pendiente en backend:** aprobación/alineación de los endpoints propuestos en `coach` (`/coach/*`) y `owner` (`/owner/*` + campos propuestos en Recepción), regla `409` para coaches con socios al cambiar rol/desactivar, e invalidación inmediata vs por vencimiento de tokens al revocar acceso o cambiar rol.
- **Unificación visual menor pendiente:** llevar `<Notice>` también a Recepción (`Socios`, `Caja`) y Coach (`Ejercicios`, `Rutinas`, `RutinaDetalle`, `MemberRoutines`).
- ¿El acceso a `/qr` se queda solo en `Inicio` o también tendrá botón destacado en `TabBar`?
- ¿Inicio de sesión / activación con Google OAuth al conectar FastAPI?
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
