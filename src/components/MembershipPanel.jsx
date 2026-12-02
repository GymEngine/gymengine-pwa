import { daysUntil, formatDate } from '../lib/dates'
import Skeleton from './Skeleton'
import ErrorState from './ErrorState'
import EmptyCard from './EmptyCard'
import MembershipCard from './MembershipCard'
import ExpiryNotice from './ExpiryNotice'

function MembershipPanel({ membership, error, isLoading, isRefreshing, onRetry }) {
  if (isLoading) return <Skeleton className="h-36 rounded-3xl" />
  if (error) return <ErrorState message={error} onRetry={onRetry} />
  if (!membership) {
    return (
      <EmptyCard
        message="Aún no tienes una membresía activa"
        actionLabel="Elegir un plan"
        to="/perfil/membresia"
      />
    )
  }

  const daysLeft = daysUntil(membership.endDate)

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <MembershipCard
        plan={membership.plan}
        daysLeft={daysLeft}
        endDate={formatDate(membership.endDate)}
      />
      <ExpiryNotice daysLeft={daysLeft} />
    </div>
  )
}

export default MembershipPanel
