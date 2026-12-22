import { createServer } from 'node:net'
import { resolve } from 'node:path'
import { createAuth } from '../../application/auth'
import { createHttpServer } from '../../http/server'
import { setup } from '../fixtures'
import { createAuthenticator } from '../authenticator'
import { device } from '../http-client'

export async function startSetupQa(opts: { verified?: boolean; currentTime?: boolean } = {}) {
  const t = await setup({ businesses: [{ id: 'd-synthetic', verified: opts.verified }, { id: 'd-other', verified: true }] })
  if (opts.currentTime) t.clock.set(new Date())
  const probe = createServer()
  await new Promise<void>(r => probe.listen(0, '127.0.0.1', r))
  const port = (probe.address() as { port: number }).port
  await new Promise<void>(r => probe.close(() => r()))
  const base = `http://localhost:${port}`
  const auth = createAuth(t.db, { rpId: 'localhost', rpName: 'NOVIA QA synthétique', origin: base }, t.clock)
  const server = createHttpServer({ app: t.app, auth, db: t.db, clock: t.clock, config: { origin: base, secureCookies: false, staticDir: resolve('dist-pilot') } })
  await new Promise<void>(r => server.listen(port, '127.0.0.1', r))
  const owner = device(base, createAuthenticator(base, 'localhost'), base)
  const pro = device(base, createAuthenticator(base, 'localhost'), base)
  const accept = await owner.acceptInvitation(await auth.createInvitation('d-synthetic', 'OWNER', 'QA propriétaire synthétique', 'system:qa'), 'Propriétaire synthétique')
  if (accept.status !== 200) throw new Error('Authentification synthétique refusée')
  if ((await pro.acceptInvitation(await auth.createInvitation('d-synthetic', 'PRO', 'QA lecture', 'system:qa'))).status !== 200) throw new Error('Authentification synthétique PRO refusée')
  return { base, owner, pro, t, auth, server, async close() { await new Promise<void>(r => server.close(() => r())); await t.close() } }
}
