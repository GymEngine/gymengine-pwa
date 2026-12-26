// Tipos de documento que acepta la API (mismos textos que el contrato) y cómo mostrarlos.
// Los usan Recepción (nuevo socio) y el Dueño (nuevo personal).
export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'Carné de extranjería' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'OTRO', label: 'Otro documento' },
]
