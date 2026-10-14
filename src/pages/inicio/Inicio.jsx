import MembershipCard from '../../components/MembershipCard'

function Inicio() {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8">
      <h1 className="text-2xl font-extrabold">Hola Usuario</h1>
      <p className="mt-1 text-slate-500">Así se ve tu membresía hoy</p>

      <div className="mt-6 space-y-4">
        <MembershipCard plan="Plan Mensual" daysLeft={21} endDate="2 nov 2026" />
        <MembershipCard plan="Plan Trimestral" daysLeft={5} endDate="17 oct 2026" />
        <MembershipCard plan="Plan Anual" daysLeft={-3} endDate="9 oct 2026" />
        <MembershipCard plan="Pase diario" daysLeft={1} endDate="9 oct 2026" />
        <MembershipCard plan="Pase diario" daysLeft={0} endDate="9 oct 2026" />
      </div>
    </main>
  )
}

export default Inicio