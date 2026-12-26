import { ArrowLeft, CircleCheck, LoaderCircle, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import MemberActionButtons from '../../components/members/MemberActionButtons'
import MemberActionDialog from '../../components/members/MemberActionDialog'
import StatCard from '../../components/StatCard'
import { useRemoteData } from '../../hooks/useRemoteData'
import { daysUntil, formatDate, todayISO } from '../../lib/dates'
import { membershipStatus } from '../../lib/membership'
import { formatMoney } from '../../lib/money'
import { paymentMethodLabel } from '../../lib/payments'
import { plural } from '../../lib/text'
import { getMemberDetail } from '../../services/owner'

// Estado de UNA membresía del historial (distinto del estado general del socio)
function periodState(item) {
  if (item.status === 'ANULADA') return { label: 'Anulada', className: 'bg-red-100 text-red-800' }
  if (item.endsAt < todayISO()) return { label: 'Terminada', className: 'bg-slate-100 text-slate-700' }
  if (item.startsAt > todayISO()) return { label: 'Programada', className: 'bg-sky-100 text-sky-800' }
  return { label: 'En curso', className: 'bg-emerald-100 text-emerald-800' }
}

// Si la API no manda una fecha, se muestra un guion (formatDate falla con un texto que no es una fecha)
const dateOrDash = (iso) => (iso ? formatDate(iso) : '—')

function DuenoSocioFicha() {
  const { memberId } = useParams()
  const loadDetail = useCallback(() => getMemberDetail(memberId), [memberId])
  const detail = useRemoteData(loadDetail)

  const [action, setAction] = useState(null)
  const [notice, setNotice] = useState('')

  function handleActionDone(message) {
    setAction(null)
    setNotice(message)
    detail.reload()
  }

  const backLink = (
    <Link to="/dueno/socios" className="-ml-2 flex min-h-11 w-fit items-center gap-1.5 rounded-full px-2 text-sm font-bold text-brand-700">
      <ArrowLeft size={18} aria-hidden="true" />
      Socios
    </Link>
  )

  if (detail.error) {
    return (
      <div>
        {backLink}
        <div className="mt-3">
          <ErrorState
            message={detail.errorCode === 'NOT_FOUND' ? 'No encontramos a este socio.' : detail.error}
            onRetry={detail.errorCode === 'NOT_FOUND' ? undefined : detail.reload}
          />
        </div>
      </div>
    )
  }

  if (!detail.data) {
    return (
      <div>
        {backLink}
        <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      </div>
    )
  }

  const { member, memberships, visits } = detail.data
  const status = membershipStatus(member)

  return (
    <div className={detail.isLoading ? 'opacity-60 transition' : 'transition'}>
      {backLink}

      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold">{member.fullName}</h1>
          <p className="text-sm text-slate-500">
            {member.documentType} {member.documentNumber}
            {member.phone && ` · ${member.phone}`}
          </p>
          {member.email && !member.email.endsWith('@sin-correo.local') && <p className="truncate text-sm text-slate-500">{member.email}</p>}
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
      </div>

      {member.expiresAt && (
        <p className="mt-2 text-sm text-slate-600">
          {member.planName && <strong>{member.planName} · </strong>}
          {member.isActive ? 'Vence' : 'Venció'} el {formatDate(member.expiresAt)}
          {!member.isActive && ` (hace ${Math.abs(daysUntil(member.expiresAt))} días)`}
          {member.frozenUntil && ` · Congelada hasta el ${formatDate(member.frozenUntil)}`}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <MemberActionButtons member={member} onAction={(type) => setAction({ type, member })} />
      </div>

      {notice && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <section aria-label="Resumen del socio" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Socio desde" value={dateOrDash(member.registeredAt)} />
        <StatCard label="Total pagado" value={formatMoney(detail.data.totalPaid)} hint={plural(memberships.length, 'membresía', 'membresías')} />
        <StatCard label="Visitas (30 días)" value={detail.data.visitsLast30Days} featured />
      </section>

      <section aria-labelledby="history-title" className="mt-6">
        <h2 id="history-title" className="text-lg font-extrabold">
          Membresías y pagos
        </h2>
        {memberships.length === 0 ? (
          <p className="mt-2 rounded-3xl bg-white p-5 text-center text-sm text-slate-500 ring-1 ring-brand-100">Este socio aún no tiene membresías.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {memberships.map((item) => {
              const itemState = periodState(item)
              return (
                <li key={item.id} className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold">{item.planName}</p>
                      <p className="text-sm text-slate-500">
                        {formatDate(item.startsAt)} – {formatDate(item.endsAt)}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${itemState.className}`}>{itemState.label}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    <strong>{formatMoney(item.amount)}</strong> · {paymentMethodLabel(item.method)} · pagado el {dateOrDash(item.paidOn)}
                  </p>
                  {item.status === 'ANULADA' && item.cancelReason && <p className="mt-1 text-sm text-red-700">Motivo: {item.cancelReason}</p>}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="visits-title" className="mt-6">
        <h2 id="visits-title" className="text-lg font-extrabold">
          Asistencia reciente
        </h2>
        {visits.length === 0 ? (
          <p className="mt-2 rounded-3xl bg-white p-5 text-center text-sm text-slate-500 ring-1 ring-brand-100">Aún no registra visitas.</p>
        ) : (
          <ul className="mt-2 divide-y divide-brand-100 rounded-3xl bg-white ring-1 ring-brand-100">
            {visits.map((visit) => (
              <li key={`${visit.date}-${visit.time}`} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>{formatDate(visit.date)}</span>
                <span className="text-slate-500">{visit.time}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MemberActionDialog action={action} onClose={() => setAction(null)} onDone={handleActionDone} />
    </div>
  )
}

export default DuenoSocioFicha
