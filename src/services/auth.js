import { apiRequest } from './api'

export async function login(identificador, password) {
  const tokenData = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identificador: identificador.trim(),
      password,
    }),
  })

  localStorage.setItem('gymengine_token', tokenData.access_token)

  const me = await apiRequest('/auth/me')

  return {
    id: me.id,
    firstName: me.nombres,
    lastName: me.apellidos,
    email: me.email,
    rol: me.rol,
    gimnasioId: me.gimnasio_id,
    fechaVencimiento: me.fecha_vencimiento,
    vigente: me.vigente,
  }
}

export async function register(data) {
  // En GymEngine las cuentas se crean en recepción y el socio las activa con su DNI/correo
  await apiRequest('/auth/activar-cuenta', {
    method: 'POST',
    body: JSON.stringify({
      identificador: (data.email || data.documento || '').trim(),
      password: data.password,
    }),
  })

  return login(data.email || data.documento, data.password)
}

export async function requestPasswordReset(_email) {
  return { ok: true }
}

