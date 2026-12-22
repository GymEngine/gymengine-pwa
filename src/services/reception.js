import { request } from './request'

const MODULE = 'reception'

// ---- Adaptadores: la API habla en español; la app, en inglés ----

function toPlan(plan) {
  return {
    id: plan.id,
    name: plan.nombre,
    days: plan.duracion_dias,
    price: Number(plan.precio), // la API manda el dinero como texto
    active: plan.activo,
  }
}

function toMember(item) {
  return {
    id: item.id,
    firstName: item.nombres,
    lastName: item.apellidos,
    fullName: `${item.nombres} ${item.apellidos}`,
    documentType: item.tipo_documento,
    documentNumber: item.numero_documento,
    email: item.email,
    phone: item.telefono,
    expiresAt: item.fecha_vencimiento, // 'AAAA-MM-DD' o null si nunca tuvo membresía
    isActive: item.vigente,
  }
}

function toMembership(item) {
  return {
    id: item.id,
    startsAt: item.fecha_inicio,
    endsAt: item.fecha_fin,
    amount: Number(item.monto_pagado),
    currency: item.moneda,
    method: item.metodo_pago,
    status: item.estado,
  }
}

// ---- Funciones que usan las pantallas ----

export async function listPlans() {
  const plans = await request(MODULE, '/reception/planes')
  return plans.map(toPlan).filter((plan) => plan.active) // los planes inactivos no se pueden vender
}

export async function searchMembers(query) {
  const text = query.trim()
  const endpoint = text ? `/reception/socios/buscar?q=${encodeURIComponent(text)}` : '/reception/socios/buscar'
  const items = await request(MODULE, endpoint)
  return items.map(toMember)
}

// plan es opcional: un socio puede registrarse sin membresía y pagarla después
export async function createMember({ documentType, documentNumber, firstName, lastName, email, phone, plan, amount, method }) {
  const data = await request(MODULE, '/reception/socios', {
    method: 'POST',
    body: {
      tipo_documento: documentType,
      numero_documento: documentNumber.trim(),
      nombres: firstName.trim(),
      apellidos: lastName.trim(),
      email: email.trim() ? email.trim().toLowerCase() : null,
      telefono: phone.trim() ? phone.trim() : null,
      ...(plan
        ? {
            plan_membresia_id: plan.id,
            monto_pagado: Number(String(amount).replace(',', '.')).toFixed(2),
            metodo_pago: method,
          }
        : {}),
    },
  })

  return {
    id: data.id,
    fullName: `${data.nombres} ${data.apellidos}`,
    documentType: data.tipo_documento,
    documentNumber: data.numero_documento,
    email: data.email,
    phone: data.telefono,
    status: data.estado,
    membership: data.membresia ? toMembership(data.membresia) : null,
  }
}
