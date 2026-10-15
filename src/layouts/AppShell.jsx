import { Outlet } from 'react-router'
import TabBar from '../components/TabBar'
import { useLocation } from 'react-router'

function AppShell() {
  const location = useLocation()
  console.log(location.pathname)
  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pt-8 pb-28">
      <Outlet />
      <TabBar />
    </div>
  )
}

export default AppShell