const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const FAIL = { membership: false }

function dateFromToday(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}



export async function getMembership(userId) {
  await wait(600)
  if (FAIL.membership) throw new Error('No pudimos cargar tu membresía.')
  if (userId !== 1) return null
  return { plan: 'Plan Mensual', endDate: dateFromToday(21) }
}



