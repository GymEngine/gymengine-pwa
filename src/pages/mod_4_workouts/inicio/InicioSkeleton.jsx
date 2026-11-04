import Skeleton from '../../../components/Skeleton'

function InicioSkeleton() {
  return (
    <div role="status" aria-busy="true" className="mt-6 space-y-6">
      <span className="sr-only">Cargando tu información…</span>
      <Skeleton className="h-36 rounded-3xl" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-24 rounded-3xl" />
      <Skeleton className="h-44 rounded-3xl" />
    </div>
  )
}

export default InicioSkeleton