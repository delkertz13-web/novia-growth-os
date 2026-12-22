/** Banc natif opt-in, absent du serveur produit et de la suite normale.
 * Transfère une session synthétique obtenue par la vraie API, comme addCookies en Playwright.
 * Ne qualifie pas la création d'une passkey par Safari/Apple. */
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { startSetupQa } from './host'

it('Safari natif — parcours D manuel avec session synthétique authentifiée', async () => {
  if (process.env.NOVIA_NATIVE_QA !== '1') throw new Error('Banc natif uniquement sur demande explicite')
  const host = await startSetupQa()
  const output = resolve(process.env.NOVIA_NATIVE_OUTPUT || '/private/tmp/novia-d-native')
  mkdirSync(output, { recursive: true })
  const path = `/qanative/${randomUUID().replaceAll('-', '')}`
  let used = false
  const normal = host.server.listeners('request')
  host.server.removeAllListeners('request')
  host.server.on('request', (req, res) => {
    if (!req.url?.startsWith('/qanative/')) { for (const fn of normal) fn.call(host.server, req, res); return }
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Referrer-Policy', 'no-referrer')
    if (req.method !== 'GET' || req.url !== path || used) { res.writeHead(404); res.end(); return }
    used = true
    res.setHeader('Set-Cookie', `${host.owner.cookie}; Path=/; HttpOnly; SameSite=Strict`)
    res.writeHead(302, { Location: '/pro/configuration' }); res.end()
  })
  try {
    expect((await fetch(host.base + '/api/b/d-synthetic/onboarding')).status).toBe(401)
    writeFileSync(output + '/connection.json', JSON.stringify({ base: host.base, launchUrl: host.base + path, stopFile: output + '/finish' }), { mode: 0o600 })
    console.log('Banc natif prêt ; informations de connexion dans le fichier local privé.')
    const deadline = Date.now() + 25 * 60_000
    while (!existsSync(output + '/finish') && Date.now() < deadline) await new Promise(r => setTimeout(r, 1000))
    expect(existsSync(output + '/finish'), 'Qualification manuelle terminée explicitement').toBe(true)
    expect(used, 'Session ouverte dans Safari').toBe(true)
    expect((await fetch(host.base + path)).status, 'Lien de transfert à usage unique').toBe(404)
    const p = (await host.owner.call('GET', '/api/b/d-synthetic/onboarding')).body.profile
    expect(p.identity.name.value).toBe('Institut synthétique Safari')
    expect(p.setup.sections.business.sector.value).toBe('Esthétique synthétique Safari')
    expect(p.setup.sections.business.sector.status).toBe('estimated')
    expect(p.setup.journey.mode).toBe('assisted')
    expect(p.schedule.authority.value).toBe('external')
    expect((await host.t.app.snapshot('d-synthetic')).state.messages).toEqual([])
    writeFileSync(output + '/result.json', JSON.stringify({ status: 'PASS', sessionTransferUsedOnce: used, realApiAndPostgreSQL: true, profile: p, noMessages: true }, null, 2))
  } finally { await host.close() }
}, 27 * 60_000)
