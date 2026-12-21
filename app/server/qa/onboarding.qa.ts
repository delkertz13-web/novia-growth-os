/** Chaque navigateur utilise un profil neuf, un vrai serveur HTTP, passkeys et PostgreSQL. */
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { startSetupQa } from './host'

describe('Lot D — interfaces sur API et PostgreSQL réels', () => {
  for (const name of ['chrome-desktop', 'chrome-mobile', 'chrome-narrow', 'webkit-desktop', 'webkit-mobile', 'webkit-narrow']) it(name, async () => {
    const host = await startSetupQa()
    try {
      const code = await new Promise<number | null>((resolveCode, reject) => {
        const child = spawn(process.execPath, ['scripts/qualify-lot-d.cjs'], { env: { ...process.env, NOVIA_D_QA_CASE: name, NOVIA_D_QA_BASE: host.base, NOVIA_D_QA_OWNER: host.owner.cookie, NOVIA_D_QA_PRO: host.pro.cookie, NOVIA_D_QA_OUTPUT: resolve(process.env.NOVIA_D_QA_OUTPUT || 'qa/lot-d/browser-attempt1') }, stdio: ['ignore', 'inherit', 'inherit'] })
        child.on('error', reject)
        child.on('exit', resolveCode)
      })
      expect(code, 'Tous les contrôles du navigateur doivent réussir').toBe(0)
    } finally { await host.close() }
  })
})
