import { useCallback } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { getMembership } from '../../../services/gym'
import MembershipPanel from '../../../components/MembershipPanel'

function MembershipSection({ userId, refreshKey }) {
  const fetchMembership = useCallback(() => getMembership(userId), [userId])
  const { data: membership, error, isLoading, isRefreshing, reload } = useAsync(fetchMembership, refreshKey)

  return (
    <MembershipPanel
      membership={membership}
      error={error}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      onRetry={reload}
    />
  )
}

export default MembershipSection
