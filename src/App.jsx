import { BrowserRouter, Routes, Route } from 'react-router'
import AppShell from './layouts/AppShell'

// Módulo 1: Autenticación y Perfil
import Bienvenida from './pages/mod_1_auth/auth/Bienvenida'
import Login from './pages/mod_1_auth/auth/Login'
import Registro from './pages/mod_1_auth/auth/Registro'
import Perfil from "./pages/mod_1_auth/auth/perfil/Perfil";
import EditarPerfil from "./pages/mod_1_auth/auth/perfil/EditarPerfil";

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


import RequireAuth from './components/RequireAuth' //verifica si el usuario esta autenticado antes de renderizar los componentes hijos
import GuestOnly from './components/GuestOnly' //verifica si el usuario esta autenticado antes de renderizar los componentes hisjos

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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Pantallas públicas: sin barra inferior */}
          <Route element={<GuestOnly />} > {/* verifica si el usuario esta autentificado*/}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
          </Route>

          <Route path="/" element={<Bienvenida />} />
          <Route path='/recuperar' element={<Recuperar />} />

          {/* Pantallas privadas: comparten el layout con barra inferior */}
          <Route element={<RequireAuth />}> {/* verifica si el usuarios esta autentificado*/}
            <Route path='/notificaciones' element={<Notificaciones />} />
            <Route path='/qr' element={<Qr />} />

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
          

          {/* Cualquier otra ruta */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App