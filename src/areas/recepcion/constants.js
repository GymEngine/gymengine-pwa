// Valores que acepta la API (mismos textos que el contrato) y cómo mostrarlos
export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'Carné de extranjería' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'OTRO', label: 'Otro documento' },
]

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'YAPE', label: 'Yape' },
  { value: 'PLIN', label: 'Plin' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
  { value: 'TARJETA', label: 'Tarjeta' },
  { value: 'OTRO', label: 'Otro' },
]

export function paymentMethodLabel(value) {
  return PAYMENT_METHOD_OPTIONS.find((option) => option.value === value)?.label ?? value
}
