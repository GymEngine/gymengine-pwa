// Tarjeta de un indicador: nombre, valor grande y una pista opcional. `featured` la hace ocupar todo el ancho en celular.
function StatCard({ label, value, hint, featured = false }) {
  return (
    <div className={`rounded-3xl bg-white p-5 ring-1 ring-brand-100 ${featured ? 'col-span-2 lg:col-span-1' : ''}`}>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 font-extrabold ${featured ? 'text-3xl' : 'text-2xl'}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

export default StatCard
