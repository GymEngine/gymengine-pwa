import { request } from './request'

const MODULE = 'coach'

// ---- Adaptadores: la API habla en español; la app, en inglés ----
// OJO: el contrato actual NO tiene endpoints de Coach. Todo esto es una PROPUESTA para el backend.

function toCoachMember(item) {
  return {
    id: item.id,
    firstName: item.nombres,
    lastName: item.apellidos,
    fullName: `${item.nombres} ${item.apellidos}`,
    documentNumber: item.numero_documento,
    phone: item.telefono,
    goal: item.objetivo,
    expiresAt: item.fecha_vencimiento, // 'AAAA-MM-DD' o null
    isActive: item.vigente,
    frozenUntil: item.congelada_hasta ?? null,
    lastVisit: item.ultima_asistencia, // 'AAAA-MM-DD' o null si nunca vino
    visitsLast7Days: item.visitas_7_dias,
  }
}

function toMeasurement(item) {
  return { date: item.fecha, weightKg: item.peso_kg, waistCm: item.cintura_cm }
}

function toNote(item) {
  return { id: item.id, text: item.texto, createdAt: item.created_at }
}

// ---- Funciones que usan las pantallas ----

export async function listCoachMembers(query = '') {
  const text = query.trim()
  const endpoint = text ? `/coach/socios?q=${encodeURIComponent(text)}` : '/coach/socios'
  const items = await request(MODULE, endpoint)
  return items.map(toCoachMember)
}

export async function getCoachMember(memberId) {
  const data = await request(MODULE, `/coach/socios/${encodeURIComponent(memberId)}`)
  return {
    ...toCoachMember(data),
    email: data.email,
    membership: data.membresia
      ? { planName: data.membresia.plan_nombre, startsAt: data.membresia.fecha_inicio, endsAt: data.membresia.fecha_fin }
      : null,
    measurements: data.medidas.map(toMeasurement), // de la más antigua a la más reciente
    recentVisits: data.asistencias_recientes.map((visit) => ({ date: visit.fecha, time: visit.hora })),
    notes: data.notas.map(toNote), // de la más reciente a la más antigua
  }
}

export async function addCoachNote({ memberId, text }) {
  const data = await request(MODULE, `/coach/socios/${encodeURIComponent(memberId)}/notas`, {
    method: 'POST',
    body: { texto: text.trim() },
  })
  return toNote(data)
}

// Asistencia de TODO el gimnasio ese día (sin fecha: hoy). isMine marca a los socios de este coach.
export async function getAttendance(date) {
  const endpoint = date ? `/coach/asistencia?fecha=${encodeURIComponent(date)}` : '/coach/asistencia'
  const data = await request(MODULE, endpoint)
  return {
    date: data.fecha,
    total: data.total,
    items: data.items.map((item) => ({
      memberId: item.usuario_id,
      fullName: `${item.nombres} ${item.apellidos}`,
      time: item.hora,
      isMine: item.es_mio,
    })),
  }
}
