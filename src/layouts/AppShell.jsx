import { Outlet } from 'react-router'
import TabBar from '../components/TabBar'

function AppShell() {
  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pt-8 pb-28">
      <Outlet />
      <TabBar />
    </div>
  )
}

export default AppShell