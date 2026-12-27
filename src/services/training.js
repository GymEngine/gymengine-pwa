import { request } from './request'

// Módulo propio ('training'): ejercicios y rutinas SÍ existen en el contrato de la API, así que pueden pasarse
// a la API real sin esperar a los endpoints del Coach (que son propuestas). En .env: VITE_MOCK_MODULES.
const MODULE = 'training'

// ---- Adaptadores ----

function toExercise(item) {
  return {
    id: item.id,
    name: item.nombre,
    isOwn: item.alcance === 'GIMNASIO', // solo estos se pueden borrar; el resto es el catálogo general
    groupId: item.grupo_muscular_id,
    groupName: item.grupo_muscular_nombre,
    equipmentId: item.equipamiento_id,
    equipmentName: item.equipamiento_nombre,
    videoUrl: item.video_url,
    technicalNote: item.nota_tecnica,
  }
}

function toOption(item) {
  return { id: item.id, name: item.nombre }
}

// dia_semana puede llegar como número (1 = lunes) o como texto ("LUNES"): se muestra siempre como texto
const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const WEEKDAY_OPTIONS = WEEKDAYS.map((label, index) => ({ value: String(index + 1), label }))

function toWeekdayLabel(value) {
  if (value === null || value === undefined || value === '') return null
  const asNumber = Number(value)
  if (Number.isInteger(asNumber) && asNumber >= 1 && asNumber <= 7) return WEEKDAYS[asNumber - 1]
  const text = String(value).toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function toRoutineSummary(item) {
  return {
    id: item.id,
    name: item.nombre,
    memberId: item.usuario_id,
    isTemplate: item.es_plantilla,
    startsAt: item.fecha_inicio,
    endsAt: item.fecha_fin,
    isActive: item.activa,
    dayCount: item.total_dias,
  }
}

function toRoutine(item) {
  return {
    ...toRoutineSummary({ ...item, total_dias: item.dias.length }),
    days: item.dias.map((day) => ({
      id: day.id,
      name: day.nombre,
      weekday: toWeekdayLabel(day.dia_semana),
      exercises: day.ejercicios.map((row) => ({
        id: row.id,
        exerciseId: row.ejercicio_id,
        name: row.ejercicio_nombre ?? 'Ejercicio',
        groupName: row.grupo_muscular_nombre,
        sets: row.series_esperadas,
        reps: row.reps_esperadas === null || row.reps_esperadas === undefined ? '' : String(row.reps_esperadas),
        restSeconds: row.descanso_seg,
        note: row.nota_personal ?? '',
      })),
    })),
  }
}

// De qué sitio es el enlace del video (valores válidos del CHECK en NeonDB: TIKTOK, YOUTUBE, INSTAGRAM, OTRO)
function videoPlatformFor(url) {
  try {
    const host = new URL(url).hostname.toLowerCase()
    if (host.includes('youtube.com') || host === 'youtu.be') return 'YOUTUBE'
    if (host.includes('tiktok.com')) return 'TIKTOK'
    if (host.includes('instagram.com')) return 'INSTAGRAM'
  } catch {
    // la pantalla ya validó el enlace; si algo raro llega, se manda como "OTRO"
  }
  return 'OTRO'
}

// ---- Catálogos ----

export async function listMuscleGroups() {
  return (await request(MODULE, '/catalogs/grupos-musculares')).map(toOption)
}

export async function listEquipment() {
  return (await request(MODULE, '/catalogs/equipamiento')).map(toOption)
}

// ---- Ejercicios ----

export async function listExercises({ query = '', groupId = '', equipmentId = '' } = {}) {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query.trim())
  if (groupId) params.set('grupo_muscular_id', groupId)
  if (equipmentId) params.set('equipamiento_id', equipmentId)
  const text = params.toString()
  const items = await request(MODULE, text ? `/catalogs/ejercicios?${text}` : '/catalogs/ejercicios')
  return items.map(toExercise)
}

export async function createExercise({ name, groupId, equipmentId, videoUrl, technicalNote }) {
  const data = await request(MODULE, '/catalogs/ejercicios', {
    method: 'POST',
    body: {
      nombre: name.trim(),
      grupo_muscular_id: groupId,
      equipamiento_id: equipmentId || null,
      video_url: videoUrl.trim() || null,
      video_plataforma: videoUrl.trim() ? videoPlatformFor(videoUrl.trim()) : null,
      nota_tecnica: technicalNote.trim() || null,
    },
  })
  return toExercise(data)
}

export async function deleteExercise(exerciseId) {
  await request(MODULE, `/catalogs/ejercicios/${encodeURIComponent(exerciseId)}`, { method: 'DELETE' })
}

// ---- Rutinas ----

export async function listRoutines({ memberId = '', onlyTemplates = false } = {}) {
  const params = new URLSearchParams()
  if (memberId) params.set('usuario_id', memberId)
  if (onlyTemplates) params.set('solo_plantillas', 'true')
  const text = params.toString()
  const items = await request(MODULE, text ? `/routines?${text}` : '/routines')
  return items.map(toRoutineSummary)
}

export async function getRoutine(routineId) {
  return toRoutine(await request(MODULE, `/routines/${encodeURIComponent(routineId)}`))
}

// El formulario guarda todo como texto; la API espera números en series y descanso
export async function createRoutine({ name, isTemplate, memberId, startsAt, days }) {
  const data = await request(MODULE, '/routines', {
    method: 'POST',
    body: {
      nombre: name.trim(),
      es_plantilla: isTemplate,
      usuario_id: isTemplate ? null : memberId,
      fecha_inicio: isTemplate ? null : startsAt || null,
      dias: days.map((day, dayIndex) => ({
        nombre: day.name.trim(),
        orden: dayIndex + 1,
        dia_semana: day.weekday ? Number(day.weekday) : null,
        ejercicios: day.exercises.map((row, rowIndex) => ({
          ejercicio_id: row.exerciseId,
          orden: rowIndex + 1,
          series_esperadas: Number(row.sets),
          reps_esperadas: row.reps.trim(),
          descanso_seg: Number(row.rest),
        })),
      })),
    },
  })
  return toRoutine(data)
}

export async function deleteRoutine(routineId) {
  await request(MODULE, `/routines/${encodeURIComponent(routineId)}`, { method: 'DELETE' })
}

// "Asignar" una plantilla a un socio = leerla y crear una COPIA a nombre del socio.
// El contrato no tiene un endpoint de asignar: son DOS peticiones y no son atómicas (si falla la segunda, no se crea nada).
export async function assignRoutine({ templateId, memberId, startsAt }) {
  const template = await request(MODULE, `/routines/${encodeURIComponent(templateId)}`)
  const data = await request(MODULE, '/routines', {
    method: 'POST',
    body: {
      nombre: template.nombre,
      es_plantilla: false,
      usuario_id: memberId,
      fecha_inicio: startsAt || null,
      dias: template.dias.map((day) => ({
        nombre: day.nombre,
        orden: day.orden,
        dia_semana: day.dia_semana,
        ejercicios: day.ejercicios.map((row) => ({
          ejercicio_id: row.ejercicio_id,
          orden: row.orden,
          series_esperadas: row.series_esperadas,
          reps_esperadas: row.reps_esperadas,
          descanso_seg: row.descanso_seg,
          nota_personal: row.nota_personal,
        })),
      })),
    },
  })
  return toRoutine(data)
}
