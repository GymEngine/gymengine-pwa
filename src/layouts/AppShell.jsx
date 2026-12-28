import { Outlet } from 'react-router'
import TabBar from '../components/TabBar'
import ReservationsProvider from '../context/ReservationsProvider'

function AppShell() {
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