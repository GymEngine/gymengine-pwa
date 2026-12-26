import { request } from './request'

// Dos módulos, porque no están en el mismo estado:
//  - 'analytics': el dashboard SÍ existe en el contrato (se puede pasar a la API real ya).
//  - 'owner': ingresos por día y por método son una PROPUESTA (siguen simulados hasta que tu amigo los cree).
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
