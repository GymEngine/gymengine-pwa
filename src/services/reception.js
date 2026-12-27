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

// Lo usa también el Dueño (su lista de socios tiene los mismos campos que la búsqueda de Recepción)
export function toMember(item) {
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
    membershipId: item.membresia_id ?? null,
    planName: item.plan_nombre ?? null,
    frozenUntil: item.congelada_hasta ?? null,
    pendingActivation: Boolean(item.pendiente_activacion),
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

// El formulario guarda texto ("89,50"); la API espera el monto como texto con punto y 2 decimales ("89.50")
function toAmountText(amount) {
  return Number(String(amount).replace(',', '.')).toFixed(2)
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
            monto_pagado: toAmountText(amount),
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
    activationToken: data.activation_token ?? null,
    activationTokenExpiresAt: data.activation_token_expira_en ?? null,
  }
}

export async function generateActivationToken(memberId) {
  const data = await request(MODULE, `/reception/socios/${encodeURIComponent(memberId)}/token-activacion`, {
    method: 'POST',
  })
  return {
    memberId: data.usuario_id,
    activationToken: data.activation_token,
    expiresAt: data.expira_en,
  }
}

// Renovar = registrar una membresía nueva para un socio que ya existe
export async function registerMembership({ memberId, plan, amount, method, startsAt }) {
  const data = await request(MODULE, '/reception/membresias', {
    method: 'POST',
    body: {
      usuario_id: memberId,
      plan_membresia_id: plan.id,
      fecha_inicio: startsAt,
      monto_pagado: toAmountText(amount),
      metodo_pago: method,
    },
  })
  return toMembership(data)
}

export async function freezeMembership({ membershipId, days, startsAt }) {
  const data = await request(MODULE, `/reception/membresias/${encodeURIComponent(membershipId)}/congelar`, {
    method: 'POST',
    body: { dias: Number(days), ...(startsAt ? { fecha_inicio: startsAt } : {}) },
  })
  return { id: data.id, days: data.dias, startsAt: data.fecha_inicio, endsAt: data.fecha_fin }
}

export async function cancelMembership({ membershipId, reason }) {
  const data = await request(MODULE, `/reception/membresias/${encodeURIComponent(membershipId)}/anular`, {
    method: 'PATCH',
    body: { motivo_anulacion: reason.trim() },
  })
  return toMembership(data)
}

function toDayPass(item) {
  return {
    id: item.id,
    code: item.codigo,
    visitorName: item.nombre_visitante,
    amount: Number(item.monto_pagado),
    method: item.metodo_pago,
    status: item.estado,
    date: item.fecha,
  }
}

export async function createDayPass({ visitorName, amount, method }) {
  const data = await request(MODULE, '/reception/pases-diarios', {
    method: 'POST',
    body: { nombre_visitante: visitorName.trim(), monto_pagado: toAmountText(amount), metodo_pago: method },
  })
  return toDayPass(data)
}

export async function listDayPasses(limit = 30) {
  const items = await request(MODULE, `/reception/pases-diarios?limite=${limit}`)
  return items.map(toDayPass)
}

// ---- Caja del día ----

function toCashSummary(data) {
  return {
    date: data.fecha,
    expectedCash: Number(data.efectivo_esperado),
    digitalTotal: Number(data.total_digital),
    grandTotal: Number(data.total_general),
    membershipCount: data.cantidad_membresias,
    dayPassCount: data.cantidad_pases_diarios,
    isClosed: data.ya_cerrada,
    breakdown: data.desglose_por_metodo.map((item) => ({
      method: item.metodo_pago,
      total: Number(item.total),
      count: item.cantidad,
    })),
  }
}

function toCashClosing(data) {
  return {
    id: data.id,
    date: data.fecha,
    expectedCash: Number(data.efectivo_esperado),
    countedCash: Number(data.efectivo_contado),
    difference: Number(data.diferencia), // negativo = faltó dinero, positivo = sobró
    digitalTotal: Number(data.total_digital),
    note: data.observacion ?? '',
  }
}

// Sin fecha, la API usa "hoy" en la zona horaria del gimnasio
export async function getCashSummary(date) {
  const endpoint = date ? `/reception/caja/resumen?fecha=${encodeURIComponent(date)}` : '/reception/caja/resumen'
  return toCashSummary(await request(MODULE, endpoint))
}

export async function closeCash({ countedCash, note }) {
  const data = await request(MODULE, '/reception/caja/cierre', {
    method: 'POST',
    body: {
      efectivo_contado: toAmountText(countedCash),
      ...(note.trim() ? { observacion: note.trim() } : {}),
    },
  })
  return toCashClosing(data)
}

export async function listCashClosings(limit = 10) {
  const items = await request(MODULE, `/reception/caja/cierres?limite=${limit}`)
  return items.map(toCashClosing)
}
