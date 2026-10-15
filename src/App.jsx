import { BrowserRouter, Routes, Route } from 'react-router'
import AppShell from './layouts/AppShell'
import Bienvenida from './pages/auth/Bienvenida'
import Login from './pages/auth/Login'
import Registro from './pages/auth/Registro'
import Inicio from './pages/inicio/Inicio'
import Notificaciones from './pages/inicio/Notificaciones'
import Clases from './pages/clases/Clases'
import Rutina from './pages/rutina/Rutina'
import Progreso from './pages/progreso/Progreso'
import Perfil from './pages/perfil/Perfil'
import EditarPerfil from './pages/perfil/EditarPerfil'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pantallas públicas: sin barra inferior */}
        <Route path="/" element={<Bienvenida />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path='/notificaciones' element={<Notificaciones />} />

        {/* Pantallas privadas: comparten el layout con barra inferior */}
        <Route element={<AppShell />}>
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/clases" element={<Clases />} />
          <Route path="/rutina" element={<Rutina />} />
          <Route path="/progreso" element={<Progreso />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/perfil/editar" element={<EditarPerfil />} />
        </Route>

        {/* Cualquier otra ruta */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App