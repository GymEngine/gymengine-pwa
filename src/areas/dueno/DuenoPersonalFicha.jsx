import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import Notice from '../../components/Notice'
import { useRemoteData } from '../../hooks/useRemoteData'
import { formatDate } from '../../lib/dates'
import { roleLabel } from '../../lib/roles'
import { getStaffDetail, unassignMember } from '../../services/owner'
import AssignMembersDialog from './AssignMembersDialog'
import PersonalRoleDialog from './PersonalRoleDialog'
import PersonalStatusDialog from './PersonalStatusDialog'
import { staffStatus } from './staff'

const DIALOGS = { role: PersonalRoleDialog, status: PersonalStatusDialog }

function DuenoPersonalFicha() {
  const { staffId } = useParams()
  const loadDetail = useCallback(() => getStaffDetail(staffId), [staffId])
  const detail = useRemoteData(loadDetail)

  const [dialog, setDialog] = useState(null) // 'role' | 'status' | 'assign' | null
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState(null) // socio que se está quitando ahora
  const [actionError, setActionError] = useState('')

  function handleDone(message) {
    setDialog(null)
    setNotice(message)
    detail.reload()
  }

  async function handleUnassign(member) {
    setBusyId(member.id)
    setActionError('')
    try {
      await unassignMember({ staffId, memberId: member.id })
      setNotice(`${member.fullName} ya no es socio de este coach.`)
      detail.reload()
    } catch (caught) {
      setActionError(caught.code === 'NOT_FOUND' ? 'Ese socio ya no estaba asignado.' : caught.message)
    } finally {
      setBusyId(null)
    }
  }

  const backLink = (
    <Link to="/dueno/personal" className="-ml-2 flex min-h-11 w-fit items-center gap-1.5 rounded-full px-2 text-sm font-bold text-brand-700">
      <ArrowLeft size={18} aria-hidden="true" />
      Personal
    </Link>
  )

  if (detail.error) {
    return (
      <div>
        {backLink}
        <div className="mt-3">
          <ErrorState
            message={detail.errorCode === 'NOT_FOUND' ? 'No encontramos a esta persona.' : detail.error}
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

  const { staff, members } = detail.data
  const status = staffStatus(staff.status)
  const isTrainer = staff.role === 'TRAINER'
  const Dialog = DIALOGS[dialog]

  return (
    <div className={detail.isLoading ? 'opacity-60 transition' : 'transition'}>
      {backLink}

      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold">{staff.fullName}</h1>
          <p className="text-sm text-slate-500">
            {roleLabel(staff.role)} · {staff.documentType} {staff.documentNumber}
            {staff.phone && ` · ${staff.phone}`}
          </p>
          <p className="truncate text-sm text-slate-500">{staff.email}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
      </div>

      {staff.status === 'PENDIENTE' && (
        <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          Todavía no activó su cuenta. Debe entrar a "Activar cuenta" con su documento o correo y crear su contraseña. Tú no ves ni defines contraseñas.
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDialog('role')}
          className="min-h-10 rounded-full bg-white px-4 text-sm font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
        >
          Cambiar rol
        </button>
        <button
          type="button"
          onClick={() => setDialog('status')}
          className={`min-h-10 rounded-full bg-white px-4 text-sm font-bold ring-1 transition active:scale-95 ${
            staff.status === 'INACTIVO' ? 'text-brand-700 ring-brand-100' : 'text-red-700 ring-red-200'
          }`}
        >
          {staff.status === 'INACTIVO' ? 'Devolver acceso' : 'Quitar acceso'}
        </button>
      </div>

      <Notice message={notice} onClose={() => setNotice('')} />

      {isTrainer && (
        <section aria-labelledby="members-title" className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="members-title" className="text-lg font-extrabold">
              Socios asignados ({members.length})
            </h2>
            {staff.status !== 'INACTIVO' && (
              <button
                type="button"
                onClick={() => setDialog('assign')}
                className="min-h-10 rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition active:scale-95"
              >
                Asignar socios
              </button>
            )}
          </div>

          {actionError && (
            <p role="alert" className="mt-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {actionError}
            </p>
          )}

          {members.length === 0 ? (
            <p className="mt-2 rounded-3xl bg-white p-5 text-center text-sm text-slate-500 ring-1 ring-brand-100">Aún no tiene socios asignados.</p>
          ) : (
            <ul className="mt-2 divide-y divide-brand-100 rounded-3xl bg-white ring-1 ring-brand-100">
              {members.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link to={`/dueno/socios/${member.id}`} className="block truncate font-bold text-brand-700">
                      {member.fullName}
                    </Link>
                    <p className="text-sm text-slate-500">
                      {member.expiresAt ? `${member.isActive ? 'Vence' : 'Venció'} el ${formatDate(member.expiresAt)}` : 'Sin membresía'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnassign(member)}
                    disabled={busyId !== null}
                    aria-label={`Quitar a ${member.fullName}`}
                    className="min-h-10 shrink-0 rounded-full bg-white px-4 text-sm font-bold text-red-700 ring-1 ring-red-200 transition active:scale-95 disabled:opacity-50"
                  >
                    {busyId === member.id ? 'Quitando…' : 'Quitar'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {Dialog && <Dialog staff={staff} onClose={() => setDialog(null)} onDone={handleDone} />}
      {dialog === 'assign' && <AssignMembersDialog staff={staff} onClose={() => setDialog(null)} onChanged={detail.reload} />}
    </div>
  )
}

export default DuenoPersonalFicha
