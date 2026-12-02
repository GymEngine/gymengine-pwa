import { Outlet } from 'react-router'

// Para flujos críticos (como pagar): la misma columna centrada, pero SIN barra inferior,
// para que la persona no se distraiga ni salga a mitad del pago por accidente.
function FocusLayout() {
  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pt-8 pb-10">
      <Outlet />
    </div>
  )
}

export default FocusLayout