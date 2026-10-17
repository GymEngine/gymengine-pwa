import { Link } from 'react-router'
import PagePlaceholder from '../../../../components/PagePlaceholder'

function EditarPerfil() {
  return (
    <>
      <PagePlaceholder
        title="Editar perfil"
        description="Aquí cambiarás tus datos personales"
      />
      <Link to="/perfil" className="mt-6 block text-center text-sm font-semibold text-brand-700">
        ← Volver a mi perfil
      </Link>
    </>
  )
}

export default EditarPerfil