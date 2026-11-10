import PagePlaceholder from '../../../components/PagePlaceholder'
import { useNavigate } from 'react-router'

function Qr() {
    const navigate = useNavigate()

    return (
        <main className="mx-auto min-h-dvh max-w-md px-6 py-10">
            <button
        type="button" onClick={() => navigate(-1)} className="text-sm font-semibold text-brand-700">
        ← Volver
        </button>
        
        <PagePlaceholder 
            title="Registrar asistencia" 
            description="Escanea el código QR para registrar tu asistencia a la clase" 
        />
        </main>
    )
}

export default Qr