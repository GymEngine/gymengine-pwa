import { useEffect, useId, useRef } from 'react'

function BottomSheet({ open, onClose, title, children }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function handleClick(event) {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleClick}
      aria-labelledby={titleId}
      className="fixed inset-x-0 top-auto bottom-0 mx-auto mt-auto mb-0 w-full max-w-md rounded-t-3xl border-0 bg-white p-0 backdrop:bg-slate-900/50"
    >
      <div className="p-6">
        <h2 id={titleId} className="text-xl font-extrabold">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}

export default BottomSheet