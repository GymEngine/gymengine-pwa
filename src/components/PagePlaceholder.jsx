function PagePlaceholder({ title, description }) {
  return (
    <section>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="mt-1 text-slate-500">{description}</p>

      <div className="mt-6 rounded-3xl border-2 border-dashed border-brand-100 bg-white/60 p-8 text-center text-slate-400">
        Próximamente
      </div>
    </section>
  )
}

export default PagePlaceholder