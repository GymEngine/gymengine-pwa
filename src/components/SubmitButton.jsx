import { LoaderCircle } from 'lucide-react'

function SubmitButton({ children, text, isLoading = false}) {
  return (
    <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:opacity-70"
    >
      {isLoading && <LoaderCircle size={20} className="animate-spin" />}
      {isLoading ? text : children}
    </button>
  )
}

export default SubmitButton