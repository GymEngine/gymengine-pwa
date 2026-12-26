import { RefreshCw, Snowflake, X } from 'lucide-react'

function ActionButton({ icon: Icon, label, onClick, tone = 'brand' }) {
  const colors = tone === 'danger' ? 'text-red-700 ring-red-200' : 'text-brand-700 ring-brand-100'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold ring-1 transition active:scale-95 ${colors}`}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  )
}

// Los tres botones de una membresía: Renovar, Congelar y Anular. Los usan Recepción y el Dueño.
// onAction recibe 'renew' | 'freeze' | 'cancel'. Cada pantalla decide qué hacer con eso (normalmente abrir un diálogo).
function MemberActionButtons({ member, onAction }) {
  // Anular y congelar necesitan el id de la membresía; si la API no lo manda, no se ofrecen
  const canFreeze = member.membershipId && member.isActive && !member.frozenUntil
  const canCancel = Boolean(member.membershipId)

  return (
    <>
      <ActionButton icon={RefreshCw} label="Renovar" onClick={() => onAction('renew')} />
      {canFreeze && <ActionButton icon={Snowflake} label="Congelar" onClick={() => onAction('freeze')} />}
      {canCancel && <ActionButton icon={X} label="Anular" tone="danger" onClick={() => onAction('cancel')} />}
    </>
  )
}

export default MemberActionButtons
