import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AppShell from './layouts/AppShell'

// Módulo 1: Autenticación y Perfil
import Bienvenida from './pages/mod_1_auth/auth/Bienvenida'
import Login from './pages/mod_1_auth/auth/Login'
import ActivarCuenta from './pages/mod_1_auth/auth/ActivarCuenta'
import PanelProximamente from './pages/mod_1_auth/auth/PanelProximamente'
import Perfil from './pages/mod_1_auth/auth/perfil/Perfil'
import EditarPerfil from './pages/mod_1_auth/auth/perfil/EditarPerfil'

// Módulo 2: Catálogos
import Clases from './pages/mod_2_catalogs/clases/Clases'

// Módulo 3: Rutinas
import Rutina from './pages/mod_3_routines/rutina/Rutina'
import Historial from './pages/mod_3_routines/rutina/Historial'

// Módulo 4: Entrenamientos (Inicio y Progreso)
import Notificaciones from './pages/mod_4_workouts/inicio/Notificaciones'
import Inicio from './pages/mod_4_workouts/inicio/Inicio'
import Progreso from './pages/mod_4_workouts/inicio/progreso/Progreso'

import Qr from './pages/mod_1_auth/auth/Qr'

// Módulo 5: Analíticas y Otros
import NotFound from './pages/mod_5_analytics/NotFound'

import Recuperar from './pages/mod_1_auth/auth/Recuperar'

import AuthProvider from './context/AuthProvider'

import RequireAuth from './components/RequireAuth' // verifica si el usuario está autenticado antes de renderizar los componentes hijos
import GuestOnly from './components/GuestOnly' // verifica si el usuario está autenticado antes de renderizar los componentes hijos
import RequireRole from './components/RequireRole'
import PageLoader from './components/PageLoader'
import { ROLES, rolesForArea } from './lib/roles'

import DetalleClase from './pages/mod_2_catalogs/clases/DetalleClase'
import MisReservas from './pages/mod_2_catalogs/clases/MisReservas'

import FocusLayout from './layouts/FocusLayout'

import Membresia from './pages/mod_1_auth/auth/perfil/Membresia'
import Pagos from './pages/mod_1_auth/auth/perfil/Pagos'
import PagoDetalle from './pages/mod_1_auth/auth/perfil/PagoDetalle'
import Asistencias from './pages/mod_1_auth/auth/perfil/Asistencias'
import Seguridad from './pages/mod_1_auth/auth/perfil/Seguridad'
import Privacidad from './pages/mod_1_auth/auth/perfil/Privacidad'
import Checkout from './pages/mod_6_checkout/checkout/Checkout'

// Las áreas del personal se descargan solo cuando alguien entra (los socios nunca bajan ese código)
const RecepcionLayout = lazy(() => import('./areas/recepcion/RecepcionLayout'))
const RecepcionInicio = lazy(() => import('./areas/recepcion/RecepcionInicio'))
const Socios = lazy(() => import('./areas/recepcion/Socios'))
const NuevoSocio = lazy(() => import('./areas/recepcion/NuevoSocio'))
const PasesDiarios = lazy(() => import('./areas/recepcion/PasesDiarios'))
const Caja = lazy(() => import('./areas/recepcion/Caja'))
const CoachLayout = lazy(() => import('./areas/coach/CoachLayout'))
const CoachHoy = lazy(() => import('./areas/coach/CoachHoy'))
const CoachSocios = lazy(() => import('./areas/coach/CoachSocios'))
const CoachSocioFicha = lazy(() => import('./areas/coach/CoachSocioFicha'))
const Ejercicios = lazy(() => import('./areas/coach/Ejercicios'))
const Rutinas = lazy(() => import('./areas/coach/Rutinas'))
const RutinaNueva = lazy(() => import('./areas/coach/RutinaNueva'))
const RutinaDetalle = lazy(() => import('./areas/coach/RutinaDetalle'))
const DuenoLayout = lazy(() => import('./areas/dueno/DuenoLayout'))
const DuenoPanel = lazy(() => import('./areas/dueno/DuenoPanel'))
const DuenoIngresos = lazy(() => import('./areas/dueno/DuenoIngresos'))
const DuenoSocios = lazy(() => import('./areas/dueno/DuenoSocios'))
const DuenoSocioFicha = lazy(() => import('./areas/dueno/DuenoSocioFicha'))
const DuenoPlanes = lazy(() => import('./areas/dueno/DuenoPlanes'))
const DuenoPersonal = lazy(() => import('./areas/dueno/DuenoPersonal'))
const DuenoPersonalFicha = lazy(() => import('./areas/dueno/DuenoPersonalFicha'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          {/* Pantallas públicas: sin barra inferior */}
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/activar-cuenta" element={<ActivarCuenta />} />
          </Route>
          {/* El registro público ya no existe: recepción crea la cuenta y el socio la activa */}
          <Route path="/registro" element={<Navigate to="/activar-cuenta" replace />} />

          <Route path="/" element={<Bienvenida />} />
          <Route path="/recuperar" element={<Recuperar />} />

          {/* Pantallas privadas: requieren sesión */}
          <Route element={<RequireAuth />}>
            {/* Roles sin app propia todavía (y rol desconocido) */}
            <Route path="/panel" element={<PanelProximamente />} />

            {/* Recepción (y el dueño, que puede hacer todo lo de recepción) */}
            <Route element={<RequireRole allow={rolesForArea('/recepcion')} />}>
              <Route path="/recepcion" element={<RecepcionLayout />}>
                <Route index element={<RecepcionInicio />} />
                <Route path="socios" element={<Socios />} />
                <Route path="socios/nuevo" element={<NuevoSocio />} />
                <Route path="pases" element={<PasesDiarios />} />
                <Route path="caja" element={<Caja />} />
              </Route>
            </Route>

            {/* Coach (y el dueño, que puede ver todo) */}
            <Route element={<RequireRole allow={rolesForArea('/coach')} />}>
              <Route path="/coach" element={<CoachLayout />}>
                <Route index element={<CoachHoy />} />
                <Route path="socios" element={<CoachSocios />} />
                <Route path="socios/:memberId" element={<CoachSocioFicha />} />
                <Route path="ejercicios" element={<Ejercicios />} />
                <Route path="rutinas" element={<Rutinas />} />
                <Route path="rutinas/nueva" element={<RutinaNueva />} />
                <Route path="rutinas/:routineId" element={<RutinaDetalle />} />
              </Route>
            </Route>

            {/* Dueño */}
            <Route element={<RequireRole allow={rolesForArea('/dueno')} />}>
              <Route path="/dueno" element={<DuenoLayout />}>
                <Route index element={<DuenoPanel />} />
                <Route path="ingresos" element={<DuenoIngresos />} />
                <Route path="socios" element={<DuenoSocios />} />
                <Route path="socios/:memberId" element={<DuenoSocioFicha />} />
                <Route path="planes" element={<DuenoPlanes />} />
                <Route path="personal" element={<DuenoPersonal />} />
                <Route path="personal/:staffId" element={<DuenoPersonalFicha />} />
              </Route>
            </Route>

            {/* Todo lo del socio */}
            <Route element={<RequireRole allow={[ROLES.MEMBER]} />}>
              <Route path="/notificaciones" element={<Notificaciones />} />
              <Route path="/qr" element={<Qr />} />

              <Route element={<AppShell />}>
                <Route path="/clases/mis-reservas" element={<MisReservas />} />
                <Route path="/clases/:sesionId" element={<DetalleClase />} />
                <Route path="/inicio" element={<Inicio />} />
                <Route path="/clases" element={<Clases />} />
                <Route path="/rutina" element={<Rutina />} />
                <Route path="/rutina/historial" element={<Historial />} />
                <Route path="/progreso" element={<Progreso />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/perfil/editar" element={<EditarPerfil />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/perfil/editar" element={<EditarPerfil />} />
                <Route path="/perfil/membresia" element={<Membresia />} />
                <Route path="/perfil/pagos" element={<Pagos />} />
                <Route path="/perfil/pagos/:pagoId" element={<PagoDetalle />} />
                <Route path="/perfil/asistencias" element={<Asistencias />} />
                <Route path="/perfil/seguridad" element={<Seguridad />} />
                <Route path="/perfil/privacidad" element={<Privacidad />} />
              </Route>

              {/* Flujo crítico: privado, pero SIN barra inferior */}
              <Route element={<FocusLayout />}>
                <Route path="/checkout/:planId" element={<Checkout />} />
              </Route>
            </Route>
          </Route>

          {/* Cualquier otra ruta */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
