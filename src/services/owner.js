import { toMember } from './reception'
import { request } from './request'

// Dos módulos, porque no están en el mismo estado:
//  - 'analytics': el dashboard SÍ existe en el contrato (se puede pasar a la API real ya).
//  - 'owner': ingresos, socios y planes del Dueño son una PROPUESTA (siguen simulados hasta que tu amigo los cree).
const ANALYTICS_MODULE = 'analytics'
const OWNER_MODULE = 'owner'

// ---- Adaptadores (dinero como número en soles; los cálculos exactos se hacen en céntimos en la API) ----

function toDashboard(data) {
  return {
    activeMembers: data.socios_vigentes,
    membershipsIncome: Number(data.ingresos_membresias_mes),
    dayPassesIncome: Number(data.ingresos_pases_mes),
    totalIncome: Number(data.ingresos_totales_mes),
  }
}

function toIncome(data) {
  return {
    from: data.desde,
    to: data.hasta,
    total: Number(data.total_general),
    membershipsTotal: Number(data.total_membresias),
    dayPassesTotal: Number(data.total_pases_diarios),
    membershipCount: data.cantidad_membresias,
    dayPassCount: data.cantidad_pases_diarios,
    byMethod: data.por_metodo.map((item) => ({ method: item.metodo_pago, total: Number(item.total), count: item.cantidad })),
    byDay: data.por_dia.map((item) => ({
      date: item.fecha,
      memberships: Number(item.total_membresias),
      dayPasses: Number(item.total_pases_diarios),
      total: Number(item.total),
    })),
  }
}

export async function getDashboard() {
  return toDashboard(await request(ANALYTICS_MODULE, '/analytics/gimnasio/dashboard'))
}

// from / to: fechas AAAA-MM-DD (incluyen ambos días)
export async function getIncome({ from, to }) {
  const params = new URLSearchParams({ desde: from, hasta: to })
  return toIncome(await request(OWNER_MODULE, `/owner/ingresos?${params}`))
}

// ---------- Socios (lección 18) ----------

// Los estados que acepta el filtro de la lista. 'VIGENTE' incluye a los que están por vencer.
export const MEMBER_STATES = ['VIGENTE', 'POR_VENCER', 'VENCIDA', 'SIN_MEMBRESIA']

function toOwnerMember(item) {
  return { ...toMember(item), registeredAt: item.fecha_registro, coachId: item.entrenador_id ?? null, coachName: item.entrenador_nombre ?? null }
}

function toMemberSummary(data) {
  return {
    counts: {
      all: data.por_estado.todos,
      active: data.por_estado.vigentes,
      expiring: data.por_estado.por_vencer,
      expired: data.por_estado.vencidos,
      none: data.por_estado.sin_membresia,
    },
    expiringIn7Days: data.vencen_7_dias,
    expiringIn30Days: data.vencen_30_dias,
    newThisMonth: data.altas_mes,
    renewalsThisMonth: data.renovaciones_mes,
    notRenewed: data.no_renovaron_30_dias,
  }
}

function toMemberDetail(data) {
  return {
    member: toOwnerMember(data.socio),
    totalPaid: Number(data.total_pagado),
    visitsLast30Days: data.asistencias_30_dias,
    visits: data.asistencias.map((visit) => ({ date: visit.fecha, time: visit.hora })),
    memberships: data.membresias.map((item) => ({
      id: item.id,
      planName: item.plan_nombre,
      startsAt: item.fecha_inicio,
      endsAt: item.fecha_fin,
      amount: Number(item.monto_pagado),
      method: item.metodo_pago,
      status: item.estado,
      cancelReason: item.motivo_anulacion,
      paidOn: item.fecha_pago,
    })),
  }
}

// state: '' (todos) o uno de MEMBER_STATES · query: nombre, documento o correo
export async function listOwnerMembers({ state = '', query = '' } = {}) {
  const params = new URLSearchParams()
  if (state) params.set('estado', state)
  if (query.trim()) params.set('q', query.trim())
  const text = params.toString()
  const items = await request(OWNER_MODULE, `/owner/socios${text ? `?${text}` : ''}`)
  return items.map(toOwnerMember)
}

export async function getMemberSummary() {
  return toMemberSummary(await request(OWNER_MODULE, '/owner/socios/resumen'))
}

export async function getMemberDetail(memberId) {
  return toMemberDetail(await request(OWNER_MODULE, `/owner/socios/${encodeURIComponent(memberId)}`))
}

// ---------- Planes (lección 18) ----------

function toOwnerPlan(item) {
  return {
    id: item.id,
    name: item.nombre,
    days: item.duracion_dias,
    price: Number(item.precio),
    active: item.activo,
    activeMembers: item.socios_vigentes,
  }
}

// El formulario guarda texto ("89,50"); la API espera texto con punto y 2 decimales ("89.50")
function toPriceText(price) {
  return Number(String(price).replace(',', '.')).toFixed(2)
}

export async function listOwnerPlans() {
  const plans = await request(OWNER_MODULE, '/owner/planes')
  return plans.map(toOwnerPlan)
}

export async function createPlan({ name, days, price }) {
  const data = await request(OWNER_MODULE, '/owner/planes', {
    method: 'POST',
    body: { nombre: name.trim(), duracion_dias: Number(days), precio: toPriceText(price) },
  })
  return toOwnerPlan(data)
}

// Solo se manda lo que cambia: { price } y/o { active }
export async function updatePlan({ id, price, active }) {
  const body = {}
  if (price !== undefined) body.precio = toPriceText(price)
  if (active !== undefined) body.activo = active
  const data = await request(OWNER_MODULE, `/owner/planes/${encodeURIComponent(id)}`, { method: 'PATCH', body })
  return toOwnerPlan(data)
}

// ---------- Personal (lección 19) ----------

// Roles del personal que se pueden dar de alta (los mismos textos de roles.js; el Dueño no se da de alta aquí)
export const STAFF_ROLES = ['TRAINER', 'RECEPTIONIST']

function toStaff(item) {
  return {
    id: item.id,
    firstName: item.nombres,
    lastName: item.apellidos,
    fullName: `${item.nombres} ${item.apellidos}`,
    documentType: item.tipo_documento,
    documentNumber: item.numero_documento,
    email: item.email,
    phone: item.telefono,
    role: item.rol,
    status: item.estado, // 'ACTIVO' | 'PENDIENTE' (aún no activó su cuenta) | 'INACTIVO' (sin acceso)
    assignedMembers: item.socios_asignados, // solo coaches; null para los demás
  }
}

export async function listStaff() {
  const items = await request(OWNER_MODULE, '/owner/personal')
  return items.map(toStaff)
}

export async function getStaffDetail(staffId) {
  const data = await request(OWNER_MODULE, `/owner/personal/${encodeURIComponent(staffId)}`)
  return { staff: toStaff(data.persona), members: data.socios.map(toOwnerMember) }
}

// El alta NO lleva contraseña: la persona la crea ella misma al activar su cuenta
export async function createStaff({ documentType, documentNumber, firstName, lastName, email, phone, role }) {
  const data = await request(OWNER_MODULE, '/owner/personal', {
    method: 'POST',
    body: {
      tipo_documento: documentType,
      numero_documento: documentNumber.trim(),
      nombres: firstName.trim(),
      apellidos: lastName.trim(),
      email: email.trim().toLowerCase(),
      telefono: phone.trim() ? phone.trim() : null,
      rol: role,
    },
  })
  return toStaff(data)
}

// Solo se manda lo que cambia: { role } y/o { active }
export async function updateStaff({ id, role, active }) {
  const body = {}
  if (role !== undefined) body.rol = role
  if (active !== undefined) body.activo = active
  const data = await request(OWNER_MODULE, `/owner/personal/${encodeURIComponent(id)}`, { method: 'PATCH', body })
  return toStaff(data)
}

export async function assignMember({ staffId, memberId }) {
  await request(OWNER_MODULE, `/owner/personal/${encodeURIComponent(staffId)}/socios`, { method: 'POST', body: { socio_id: memberId } })
}

export async function unassignMember({ staffId, memberId }) {
  await request(OWNER_MODULE, `/owner/personal/${encodeURIComponent(staffId)}/socios/${encodeURIComponent(memberId)}`, { method: 'DELETE' })
}
