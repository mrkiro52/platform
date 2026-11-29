export function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

const visitedKey = user => `kiro_winter_visited:${user?.id || 'anon'}`

export function loadVisited(user) {
  try {
    const raw = JSON.parse(localStorage.getItem(visitedKey(user)))
    return new Set(Array.isArray(raw) ? raw : [])
  } catch {
    return new Set()
  }
}

export function markVisited(user, key) {
  if (!key) return
  try {
    const set = loadVisited(user)
    if (set.has(key)) return
    set.add(key)
    localStorage.setItem(visitedKey(user), JSON.stringify([...set]))
  } catch { /* localStorage недоступен */ }
}
