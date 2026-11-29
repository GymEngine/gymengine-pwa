import { Outlet, useLocation } from 'react-router'
import TabBar from '../components/TabBar'
import ReservationsProvider from '../context/ReservationsProvider'

function AppShell() {
  const location = useLocation()
  console.log(location.pathname)
  return (
    <ReservationsProvider>
      <div className="mx-auto min-h-dvh max-w-md px-4 pt-8 pb-28">
        <Outlet />
        <TabBar />
      </div>
    </ReservationsProvider>
  )
}

export default AppShell