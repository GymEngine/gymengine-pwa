import { useCallback } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { getMembership } from '../../../services/gym'
import { daysUntil, formatDate } from '../../../lib/dates'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import MembershipCard from '../../../components/MembershipCard'
import ExpiryNotice from '../../../components/ExpiryNotice'

function MembershipSection({ userId, refreshKey }) {
  const fetchMembership = useCallback(() => getMembership(userId), [userId])
  const { data: membership, error, isLoading, isRefreshing, reload } = useAsync(fetchMembership, refreshKey,)

  if (isLoading) return <Skeleton className="h-36 rounded-3xl" />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!membership) {
    return (
      <EmptyCard
        message="Aún no tienes una membresía activa"
        actionLabel="Elegir un plan"
        to="/perfil"
      />
    )
  }

  const daysLeft = daysUntil(membership.endDate)

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <MembershipCard
        plan={membership.plan}
        daysLeft={daysLeft}
        endDate={formatDate(membership.endDate)}/>
        
      <ExpiryNotice daysLeft={daysLeft} />
    </div>
  )
}

export default MembershipSection