const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const SIMULATE_ERROR = false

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

export async function getHomeData(userId) {
  await wait(900)

  if (SIMULATE_ERROR) {
    throw new Error('No pudimos cargar tu información. Revisa tu conexión.')
  }

  if (userId !== 1) {
    return { membership: null, nextClass: null, todayRoutine: null }
  }

  return {
    membership: { plan: 'Plan Mensual', endDate: dateFromToday(21) },
    nextClass: {
      id: 10,
      name: 'Spinning',
      instructor: 'Carla Ruiz',
      startsAt: dateTimeFromToday(1, 7),
    },
    todayRoutine: {
      name: 'Empuje · Pecho y hombros',
      exercises: [
        { id: 1, name: 'Press de banca', sets: 4, reps: 10 },
        { id: 2, name: 'Press militar', sets: 3, reps: 12 },
        { id: 3, name: 'Aperturas con mancuernas', sets: 3, reps: 15 },
        { id: 4, name: 'Fondos en banco', sets: 3, reps: 12 },
      ],
    },
  }
}