import { apiRequest } from './api'

export async function getMembership() {
  const me = await apiRequest('/auth/me')
  if (!me.fecha_vencimiento) return null

  return {
    plan: me.vigente ? 'Membresía Activa' : 'Membresía Vencida',
    endDate: me.fecha_vencimiento,
  }
}

export async function getNextClass() {
  return null
}

export async function getTodayRoutine() {
  const rutinas = await apiRequest('/routines/?solo_plantillas=false')
  if (!rutinas || rutinas.length === 0) return null

  const activa = rutinas[0]
  const primerDia = activa.dias?.[0]

  return {
    id: activa.id,
    name: primerDia ? `${activa.nombre} · ${primerDia.nombre}` : activa.nombre,
    exercises: (primerDia?.ejercicios || []).map((ej) => ({
      id: ej.ejercicio_id || ej.id,
      name: ej.ejercicio_nombre || 'Ejercicio',
      sets: ej.series_objetivo ?? 3,
      reps: ej.repeticiones_objetivo ?? 10,
    })),
  }
}