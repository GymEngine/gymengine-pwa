import { ChevronLeft, LoaderCircle, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import SubmitButton from '../../components/SubmitButton'
import { formatDate } from '../../lib/dates'
import { membershipStatus } from '../../lib/membership'
import { validateCoachNote } from '../../lib/validators'
import { addCoachNote, getCoachMember } from '../../services/coach'
import { describeVisit, formatChange, formatNoteDate } from './format'
import MemberRoutines from './MemberRoutines'

function Section({ title, children }) {
  return (
    <section aria-label={title} className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function NoteForm({ memberId, onSaved }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validateCoachNote({ text })
    if (errors.text) {
      setError(errors.text)
      return
    }

    setIsSaving(true)
    try {
      await addCoachNote({ memberId, text })
      setText('')
      onSaved()
    } catch (caught) {
      // INVALID_DATA trae el detalle por campo; cualquier otro error, el mensaje general
      setError(caught.code === 'INVALID_DATA' && caught.fields.texto ? caught.fields.texto : caught.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div>
        <label htmlFor="coach-note" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Nueva nota
        </label>
        <textarea
          id="coach-note"
          rows={3}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setError('')
          }}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? 'coach-note-error' : undefined}
          placeholder="Lesiones, avances, recordatorios…"
          className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 outline-hidden focus:ring-2 ${
            error ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
          }`}
        />
        {error && (
          <p id="coach-note-error" className="mt-1.5 text-sm font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
      <SubmitButton isLoading={isSaving} text="Guardando...">
        Guardar nota
      </SubmitButton>
    </form>
  )
}

function CoachSocioFicha() {
  const { memberId } = useParams()
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, member: null, error: '', code: '' })

  const requestKey = `${memberId}|${retryKey}`

  useEffect(() => {
    let ignore = false

    getCoachMember(memberId)
      .then((member) => {
        if (!ignore) setResult({ key: requestKey, member, error: '', code: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, member: null, error: error.message, code: error.code })
      })

    return () => {
      ignore = true
    }
  }, [memberId, requestKey])

  // Mientras llega el socio nuevo no se muestran los datos del anterior
  const member = result.member?.id === memberId ? result.member : null
  const isLoading = result.key !== requestKey && !member
  const status = member ? membershipStatus(member) : null
  const lastMeasure = member?.measurements.at(-1)
  const firstMeasure = member?.measurements[0]

  return (
    <div>
      <Link to="/coach/socios" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-bold text-brand-700">
        <ChevronLeft size={18} aria-hidden="true" />
        Mis socios
      </Link>

      {isLoading && (
        <p role="status" className="mt-10 flex items-center justify-center gap-2 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      )}

      {!isLoading && !member && result.code === 'NOT_FOUND' && (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
          <p className="font-bold">No encontramos a este socio</p>
          <p className="mt-1 text-sm text-slate-500">Puede que no esté entre tus socios asignados.</p>
        </div>
      )}

      {!isLoading && !member && result.error && result.code !== 'NOT_FOUND' && (
        <div className="mt-4">
          <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
        </div>
      )}

      {member && (
        <>
          <div className="mt-2">
            <h1 className="text-2xl font-extrabold">{member.fullName}</h1>
            <p className="mt-1 text-sm text-slate-500">
              DNI {member.documentNumber}
              {member.goal && ` · ${member.goal}`}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
              {member.phone && (
                <a
                  href={`tel:${member.phone}`}
                  className="flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold text-brand-700 ring-1 ring-brand-100"
                >
                  <Phone size={16} aria-hidden="true" />
                  {member.phone}
                </a>
              )}
            </div>
          </div>

          <Section title="Membresía">
            {member.membership ? (
              <p className="text-slate-700">
                {member.membership.planName ?? 'Plan'} · vence el <strong>{formatDate(member.membership.endsAt)}</strong>
                {member.frozenUntil && <span className="block text-sm text-sky-800">Congelada hasta el {formatDate(member.frozenUntil)}</span>}
              </p>
            ) : (
              <p className="text-slate-500">Sin membresía.</p>
            )}
          </Section>

          <Section title="Asistencia">
            <p className="text-slate-700">
              <strong>{member.visitsLast7Days}</strong> {member.visitsLast7Days === 1 ? 'visita' : 'visitas'} en los últimos 7 días
            </p>
            {member.recentVisits.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Aún no ha venido.</p>
            ) : (
              <ul className="mt-2 divide-y divide-brand-100 text-sm">
                {member.recentVisits.map((visit) => (
                  <li key={`${visit.date}-${visit.time}`} className="flex justify-between py-2">
                    <span>
                      {describeVisit(visit.date)} · {formatDate(visit.date)}
                    </span>
                    <span className="font-mono text-slate-600">{visit.time}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Progreso">
            {member.measurements.length === 0 ? (
              <p className="text-slate-500">Sin medidas registradas todavía.</p>
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-brand-50 p-3">
                    <dt className="text-xs font-semibold text-slate-500">Peso</dt>
                    <dd className="text-xl font-extrabold">{lastMeasure.weightKg.toFixed(1)} kg</dd>
                    <dd className="text-xs text-slate-500">{formatChange(firstMeasure.weightKg, lastMeasure.weightKg, 'kg')} desde el inicio</dd>
                  </div>
                  <div className="rounded-2xl bg-brand-50 p-3">
                    <dt className="text-xs font-semibold text-slate-500">Cintura</dt>
                    <dd className="text-xl font-extrabold">{lastMeasure.waistCm.toFixed(1)} cm</dd>
                    <dd className="text-xs text-slate-500">{formatChange(firstMeasure.waistCm, lastMeasure.waistCm, 'cm')} desde el inicio</dd>
                  </div>
                </dl>
                <ul className="mt-3 divide-y divide-brand-100 text-sm">
                  {member.measurements
                    .slice()
                    .reverse()
                    .map((measure) => (
                      <li key={measure.date} className="flex justify-between py-2">
                        <span>{formatDate(measure.date)}</span>
                        <span className="text-slate-600">
                          {measure.weightKg.toFixed(1)} kg · {measure.waistCm.toFixed(1)} cm
                        </span>
                      </li>
                    ))}
                </ul>
              </>
            )}
          </Section>

          <Section title="Rutina">
            <MemberRoutines member={member} />
          </Section>

          <Section title="Notas del coach">
            <NoteForm memberId={member.id} onSaved={() => setRetryKey((current) => current + 1)} />
            <ul className="mt-4 space-y-2" aria-live="polite">
              {member.notes.length === 0 && <li className="text-sm text-slate-500">Todavía no hay notas.</li>}
              {member.notes.map((note) => (
                <li key={note.id} className="rounded-2xl bg-brand-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">{formatNoteDate(note.createdAt)}</p>
                  <p className="mt-0.5 whitespace-pre-line text-slate-800">{note.text}</p>
                </li>
              ))}
            </ul>
          </Section>
        </>
      )}
    </div>
  )
}

export default CoachSocioFicha
