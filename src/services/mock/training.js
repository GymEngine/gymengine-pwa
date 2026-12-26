import { ApiError } from '../api'
import { COACH_ID, GYM_ID, loadDb, saveDb, uuid } from './db'
import { invalid, NOT_HANDLED, normalize } from './helpers'

// Rutas simuladas de ejercicios y rutinas. A diferencia del Coach, ESTAS SÍ ESTÁN EN EL CONTRATO:
// GET/POST /catalogs/ejercicios, DELETE /catalogs/ejercicios/{id}, GET /catalogs/grupos-musculares,
// GET /catalogs/equipamiento, GET/POST /routines/ y GET/DELETE /routines/{id}.
// Lo que el contrato no dice está marcado como SUPOSICIÓN.

// ---------- Ejercicios ----------
function toExerciseOut(db, exercise) {
  const group = db.grupos_musculares.find((item) => item.id === exercise.grupo_muscular_id)
  const equipment = db.equipamiento.find((item) => item.id === exercise.equipamiento_id)
  return {
    ...exercise,
    grupo_muscular_nombre: group?.nombre ?? null,
    equipamiento_nombre: equipment?.nombre ?? null,
  }
}

// GET /catalogs/ejercicios?q=&grupo_muscular_id=&equipamiento_id=
function listExercises(url) {
  const db = loadDb()
  const needle = normalize(url.searchParams.get('q') ?? '').trim()
  const groupId = url.searchParams.get('grupo_muscular_id')
  const equipmentId = url.searchParams.get('equipamiento_id')

  return db.ejercicios
    .filter((exercise) => exercise.activo)
    .filter((exercise) => !needle || normalize(exercise.nombre).includes(needle))
    .filter((exercise) => !groupId || String(exercise.grupo_muscular_id) === groupId)
    .filter((exercise) => !equipmentId || String(exercise.equipamiento_id) === equipmentId)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((exercise) => toExerciseOut(db, exercise))
}

// POST /catalogs/ejercicios
function createExercise(body) {
  const db = loadDb()
  const fields = {}
  const name = String(body.nombre ?? '').trim()
  const note = body.nota_tecnica ? String(body.nota_tecnica).trim() : null
  const videoUrl = body.video_url ? String(body.video_url).trim() : null

  if (name.length < 2 || name.length > 120) fields.nombre = 'String should have at least 2 characters'
  const group = db.grupos_musculares.find((item) => String(item.id) === String(body.grupo_muscular_id))
  if (!group) fields.grupo_muscular_id = 'Grupo muscular no encontrado'
  const hasEquipment = body.equipamiento_id !== undefined && body.equipamiento_id !== null
  const equipment = hasEquipment ? db.equipamiento.find((item) => String(item.id) === String(body.equipamiento_id)) : null
  if (hasEquipment && !equipment) fields.equipamiento_id = 'Equipamiento no encontrado'
  if (note && note.length > 500) fields.nota_tecnica = 'String should have at most 500 characters' // SUPOSICIÓN: el contrato no fija un máximo
  if (Object.keys(fields).length > 0) throw invalid(fields)

  // SUPOSICIÓN: no puede haber dos ejercicios activos con el mismo nombre
  if (db.ejercicios.some((item) => item.activo && normalize(item.nombre) === normalize(name))) {
    throw new ApiError('CONFLICT', undefined, { status: 409 })
  }

  const exercise = {
    id: db.ejercicios.reduce((max, item) => Math.max(max, item.id), 0) + 1,
    alcance: 'GIMNASIO', // lo que crea un coach es del gimnasio, nunca del catálogo general
    gimnasio_id: GYM_ID,
    creado_por_id: COACH_ID,
    nombre: name,
    grupo_muscular_id: group.id,
    equipamiento_id: equipment?.id ?? null,
    video_url: videoUrl,
    video_plataforma: videoUrl ? (body.video_plataforma ?? null) : null,
    nota_tecnica: note,
    activo: true,
  }
  db.ejercicios.push(exercise)
  saveDb()
  return toExerciseOut(db, exercise)
}

// DELETE /catalogs/ejercicios/{id} -> 204
function deleteExercise(exerciseId) {
  const db = loadDb()
  const exercise = db.ejercicios.find((item) => String(item.id) === String(exerciseId))
  if (!exercise) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  // SUPOSICIÓN: el catálogo general (GLOBAL) no se puede borrar desde un gimnasio
  if (exercise.alcance === 'GLOBAL') throw new ApiError('FORBIDDEN', undefined, { status: 403 })
  // SUPOSICIÓN: un ejercicio usado en alguna rutina no se puede borrar (la API real quizá solo lo desactive)
  const inUse = db.rutinas.some((routine) =>
    routine.dias.some((day) => day.ejercicios.some((row) => String(row.ejercicio_id) === String(exercise.id))),
  )
  if (inUse) throw new ApiError('CONFLICT', undefined, { status: 409 })

  db.ejercicios = db.ejercicios.filter((item) => item.id !== exercise.id)
  saveDb()
  return null
}

// ---------- Rutinas ----------
function toRoutineFull(db, routine) {
  return {
    id: routine.id,
    gimnasio_id: routine.gimnasio_id,
    usuario_id: routine.usuario_id,
    creado_por_id: routine.creado_por_id,
    es_plantilla: routine.es_plantilla,
    nombre: routine.nombre,
    fecha_inicio: routine.fecha_inicio,
    fecha_fin: routine.fecha_fin,
    activa: routine.activa,
    dias: routine.dias
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((day) => ({
        ...day,
        ejercicios: day.ejercicios
          .slice()
          .sort((a, b) => a.orden - b.orden)
          .map((row) => {
            const exercise = db.ejercicios.find((item) => item.id === row.ejercicio_id)
            const group = db.grupos_musculares.find((item) => item.id === exercise?.grupo_muscular_id)
            return { ...row, ejercicio_nombre: exercise?.nombre ?? null, grupo_muscular_nombre: group?.nombre ?? null }
          }),
      })),
  }
}

// GET /routines/?usuario_id=&solo_plantillas=
function listRoutines(url) {
  const db = loadDb()
  const memberId = url.searchParams.get('usuario_id')
  const onlyTemplates = url.searchParams.get('solo_plantillas') === 'true'

  return db.rutinas
    .filter((routine) => !memberId || (routine.usuario_id != null && String(routine.usuario_id) === memberId))
    .filter((routine) => !onlyTemplates || routine.es_plantilla)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((routine) => ({
      id: routine.id,
      nombre: routine.nombre,
      usuario_id: routine.usuario_id,
      es_plantilla: routine.es_plantilla,
      fecha_inicio: routine.fecha_inicio,
      fecha_fin: routine.fecha_fin,
      activa: routine.activa,
      total_dias: routine.dias.length,
    }))
}

// GET /routines/{id}
function routineDetail(routineId) {
  const db = loadDb()
  const routine = db.rutinas.find((item) => String(item.id) === String(routineId))
  if (!routine) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  return toRoutineFull(db, routine)
}

// POST /routines/
// NOTA: FastAPI reporta los errores anidados con una ruta ("dias.0.nombre"), pero api.js solo conserva el último
// trozo ("nombre"). Por eso aquí los errores de días y ejercicios se reportan SIN índice: la pantalla ya validó
// cada fila, y esto es solo la red de seguridad.
function createRoutine(body) {
  const db = loadDb()
  const fields = {}
  const name = String(body.nombre ?? '').trim()
  const isTemplate = body.es_plantilla === true
  const memberId = body.usuario_id ?? null
  const days = Array.isArray(body.dias) ? body.dias : []

  if (name.length < 2 || name.length > 120) fields.nombre = 'String should have at least 2 characters'
  if (memberId && !db.socios.some((socio) => String(socio.id) === String(memberId))) fields.usuario_id = 'Socio no encontrado'
  // SUPOSICIÓN: una plantilla no pertenece a ningún socio
  if (isTemplate && memberId) fields.usuario_id = 'Una plantilla no puede tener socio'
  if (days.length === 0) fields.dias = 'La rutina necesita al menos un día' // SUPOSICIÓN: el contrato permite lista vacía

  for (const day of days) {
    const dayName = String(day.nombre ?? '').trim()
    if (dayName.length < 2 || dayName.length > 100) fields.nombre = 'String should have at least 2 characters'
    const rows = Array.isArray(day.ejercicios) ? day.ejercicios : []
    if (rows.length === 0) fields.ejercicios = 'Cada día necesita al menos un ejercicio' // SUPOSICIÓN
    for (const row of rows) {
      if (!db.ejercicios.some((exercise) => String(exercise.id) === String(row.ejercicio_id))) fields.ejercicio_id = 'Ejercicio no encontrado'
      const sets = row.series_esperadas ?? 3
      if (!Number.isInteger(sets) || sets < 1 || sets > 20) fields.series_esperadas = 'Input should be between 1 and 20'
      const rest = row.descanso_seg ?? 90
      if (!Number.isInteger(rest) || rest < 0 || rest > 600) fields.descanso_seg = 'Input should be between 0 and 600'
    }
  }
  if (Object.keys(fields).length > 0) throw invalid(fields)

  const routine = {
    id: uuid(),
    gimnasio_id: GYM_ID,
    usuario_id: memberId,
    creado_por_id: COACH_ID,
    es_plantilla: isTemplate,
    nombre: name,
    fecha_inicio: body.fecha_inicio ?? null,
    fecha_fin: body.fecha_fin ?? null,
    activa: true,
    created_at: new Date().toISOString(),
    dias: days.map((day, dayIndex) => ({
      id: uuid(),
      nombre: String(day.nombre).trim(),
      orden: day.orden ?? dayIndex + 1,
      dia_semana: day.dia_semana ?? null,
      ejercicios: day.ejercicios.map((row, rowIndex) => ({
        id: uuid(),
        // El id del ejercicio se guarda tal como existe en la base (número), aunque llegue como texto
        ejercicio_id: db.ejercicios.find((exercise) => String(exercise.id) === String(row.ejercicio_id)).id,
        orden: row.orden ?? rowIndex + 1,
        series_esperadas: row.series_esperadas ?? 3,
        reps_esperadas: row.reps_esperadas ?? '8-12',
        descanso_seg: row.descanso_seg ?? 90,
        nota_personal: row.nota_personal ?? null,
      })),
    })),
  }
  db.rutinas.push(routine)
  saveDb()
  return toRoutineFull(db, routine)
}

// DELETE /routines/{id} -> 204
function deleteRoutine(routineId) {
  const db = loadDb()
  const routine = db.rutinas.find((item) => String(item.id) === String(routineId))
  if (!routine) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  db.rutinas = db.rutinas.filter((item) => item.id !== routine.id)
  saveDb()
  return null
}

// ---------- Tabla de rutas ----------
export function handleTrainingRoute(route, url, body) {
  if (route === 'GET /catalogs/grupos-musculares') return loadDb().grupos_musculares
  if (route === 'GET /catalogs/equipamiento') return loadDb().equipamiento
  if (route === 'GET /catalogs/ejercicios') return listExercises(url)
  if (route === 'POST /catalogs/ejercicios') return createExercise(body)
  if (route === 'GET /routines/') return listRoutines(url)
  if (route === 'POST /routines/') return createRoutine(body)

  const exerciseId = route.match(/^DELETE \/catalogs\/ejercicios\/([^/]+)$/)?.[1]
  if (exerciseId) return deleteExercise(decodeURIComponent(exerciseId))

  const routineGet = route.match(/^GET \/routines\/([^/]+)$/)?.[1]
  if (routineGet) return routineDetail(decodeURIComponent(routineGet))

  const routineDelete = route.match(/^DELETE \/routines\/([^/]+)$/)?.[1]
  if (routineDelete) return deleteRoutine(decodeURIComponent(routineDelete))

  return NOT_HANDLED
}
