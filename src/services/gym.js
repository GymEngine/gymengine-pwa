const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const FAIL = { membership: false, nextClass: false, routine: false }

function dateFromToday(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function dateTimeFromToday(days, hour) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

export async function getMembership(userId) {
  await wait(600)
  if (FAIL.membership) throw new Error('No pudimos cargar tu membresía.')
  if (userId !== 1) return null
  return { plan: 'Plan Mensual', endDate: dateFromToday(21) }
}

export async function getNextClass(userId) {
  await wait(1200)
  if (FAIL.nextClass) throw new Error('No pudimos cargar tu próxima clase.')
  if (userId !== 1) return null
  return {
    id: 10,
    name: 'Spinning',
    instructor: 'Carla Ruiz',
    startsAt: dateTimeFromToday(1, 7),
  }
}

export async function getTodayRoutine(userId) {
  await wait(1800)
  if (FAIL.routine) throw new Error('No pudimos cargar tu rutina de hoy.')
  if (userId !== 1) return null
  return {
    name: 'Empuje · Pecho y hombros',
    exercises: [
      { id: 1, name: 'Press de banca', sets: 4, reps: 10 },
      { id: 2, name: 'Press militar', sets: 3, reps: 12 },
      { id: 3, name: 'Aperturas con mancuernas', sets: 3, reps: 15 },
      { id: 4, name: 'Fondos en banco', sets: 3, reps: 12 },
    ],
  }
}