import CancelDialog from './CancelDialog'
import FreezeDialog from './FreezeDialog'
import RenewDialog from './RenewDialog'

const DIALOGS = { renew: RenewDialog, freeze: FreezeDialog, cancel: CancelDialog }

// Muestra la ventana que corresponde a la acción elegida (o nada si no hay acción).
// action: { type: 'renew' | 'freeze' | 'cancel', member } o null
function MemberActionDialog({ action, onClose, onDone }) {
  if (!action) return null
  const ActionDialog = DIALOGS[action.type]
  return <ActionDialog member={action.member} onClose={onClose} onDone={onDone} />
}

export default MemberActionDialog
