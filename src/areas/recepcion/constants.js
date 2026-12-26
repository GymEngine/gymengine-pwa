// Valores que acepta la API (mismos textos que el contrato) y cómo mostrarlos
export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'Carné de extranjería' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'OTRO', label: 'Otro documento' },
]

// Los métodos de pago los usan Recepción y el Dueño: viven en lib/ y se vuelven a exportar aquí
export { PAYMENT_METHOD_OPTIONS, paymentMethodLabel } from '../../lib/payments'
