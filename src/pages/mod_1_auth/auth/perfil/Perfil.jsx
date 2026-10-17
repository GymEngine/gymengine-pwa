import PagePlaceholder from '../../../../components/PagePlaceholder'
import { Link } from 'react-router'

function Perfil() {
  return (
    <>
      <PagePlaceholder
        title="Mi perfil"
        description="Aquí gestionarás tus datos, membresía y pagos"
      />

      <Link to="/perfil/editar" className="mt-6 block rounded-full bg-brand-600 px-6 py-4 text-center font-bold text-white transition active:scale-95">
        Editar perfil
      </Link>

    </>
  )
}

export default Perfil