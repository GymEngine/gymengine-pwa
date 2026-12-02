import { Link } from 'react-router'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getPlans } from '../../../../services/gym'
import PageHeader from '../../../../components/PageHeader'
import PlanCard from '../../../../components/PlanCard'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'
import MembershipSection from '../../../mod_4_workouts/inicio/MembershipSection'

// Cada sección pide SUS datos: si fallan los planes, tu membresía se sigue viendo (y al revés)
function PlansSection() {
  const { data: plans, error, isLoading, reload } = useAsync(getPlans)

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-44 rounded-3xl" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!plans || plans.length === 0) return <EmptyCard message="Por ahora no hay planes disponibles." />

  return (
    <ul className="space-y-3">
      {plans.map((plan) => (
        <li key={plan.id}>
          <PlanCard plan={plan} />
        </li>
      ))}
    </ul>
  )
}

function Membresia() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader title="Membresía y planes" />

      <section className="mt-5">
        <MembershipSection userId={user.id} />
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-extrabold">Elige un plan</h2>
        <PlansSection />
      </section>

      <Link
        to="/perfil/pagos"
        className="mt-6 block rounded-full bg-white px-6 py-3 text-center font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
      >
        Ver historial de pagos
      </Link>
    </>
  )
}

export default Membresia