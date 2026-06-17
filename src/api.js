import demoModules from './demoModules.json'

const DEMO_DELAY_MS = 1500

export const DEMO_DISCIPLINES_BY_WORK = (() => {
  const map = {}
  for (const key of Object.keys(demoModules)) {
    const [workId, discipline] = key.split('-')
    if (!map[workId]) map[workId] = new Set()
    map[workId].add(discipline)
  }
  return map
})()

export function hasDemoForDiscipline(workId, discipline) {
  return DEMO_DISCIPLINES_BY_WORK[workId]?.has(discipline) ?? false
}

function pickFallback(workId) {
  const fallbackKey = Object.keys(demoModules).find((k) => k.startsWith(`${workId}-`))
  return fallbackKey ? demoModules[fallbackKey] : null
}

export async function generateModule(workId, discipline, level) {
  await new Promise((r) => setTimeout(r, DEMO_DELAY_MS))

  const key = `${workId}-${discipline}-${level}`
  const exact = demoModules[key]
  if (exact) return exact

  const fallback = pickFallback(workId)
  if (fallback) {
    console.warn(`[api] No demo for "${key}" — falling back to closest available module.`)
    return fallback
  }

  throw new Error(`No demo module available for work "${workId}".`)
}
