import { Mail, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { daysUntil, formatDate } from '../../lib/dates'
import { membershipStatus } from '../../lib/membership'
import MemberActionButtons from './MemberActionButtons'

// Tarjeta de un socio con su estado, contacto y acciones. La usan Recepción y el Dueño.
// detailTo (opcional): si se manda, aparece un enlace "Ver ficha" hacia esa ruta.
function MemberCard({ member, onAction, detailTo }) {
  const status = membershipStatus(member)

  return (
    <li className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold">{member.fullName}</p>
          <p className="text-sm text-slate-500">
            {member.documentType} {member.documentNumber}
          </p>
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

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        {member.phone && (
          <a href={`tel:${member.phone}`} className="flex min-h-8 items-center gap-1.5">
            <Phone size={14} aria-hidden="true" />
            {member.phone}
          </a>
        )}
        {member.email && !member.email.endsWith('@sin-correo.local') && (
          <span className="flex min-h-8 min-w-0 items-center gap-1.5">
            <Mail size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{member.email}</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-brand-100 pt-3">
        <MemberActionButtons member={member} onAction={(type) => onAction(type, member)} />
        {detailTo && (
          <Link
            to={detailTo}
            className="flex min-h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition active:scale-95"
          >
            Ver ficha
          </Link>
        )}
      </div>
    </li>
  )
}

export default MemberCard
