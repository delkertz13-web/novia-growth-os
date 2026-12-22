/** Égalité des valeurs JSON de formulaire : PostgreSQL JSONB peut réordonner les clés. */
export function equalConfiguration(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => equalConfiguration(v, b[i]))
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  const left = a as Record<string, unknown>, right = b as Record<string, unknown>
  const keys = Object.keys(left).filter(k => left[k] !== undefined)
  return keys.length === Object.keys(right).filter(k => right[k] !== undefined).length && keys.every(k => Object.hasOwn(right, k) && equalConfiguration(left[k], right[k]))
}
