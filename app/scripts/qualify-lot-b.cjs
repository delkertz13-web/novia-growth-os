/* Qualification navigateur locale : aucun accès à un compte ou service externe.
 * NOVIA_PLAYWRIGHT_PACKAGE désigne une installation déjà disponible de Playwright.
 * NOVIA_WEBKIT_EXECUTABLE est facultatif pour un moteur WebKit déjà installé.
 */
const { chromium, webkit } = require(process.env.NOVIA_PLAYWRIGHT_PACKAGE || 'playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = 'http://127.0.0.1:4173'
const output = process.env.NOVIA_QA_OUTPUT ? path.resolve(process.env.NOVIA_QA_OUTPUT) : path.resolve(__dirname, '../qa/lot-b')
fs.mkdirSync(output, { recursive: true })

async function qualify(name, engine, viewport, mobile) {
  const result = { name, viewport, checks: [], errors: [], external: [], api: [], screenshots: [] }
  let browser
  const pass = label => { result.checks.push(label); console.log('PASS', name, label) }
  try {
    browser = await engine.launch(name.startsWith('chrome') ? { channel: 'chrome', headless: true } : {
      headless: true, ...(process.env.NOVIA_WEBKIT_EXECUTABLE ? { executablePath: process.env.NOVIA_WEBKIT_EXECUTABLE } : {}),
    })
    result.browserVersion = browser.version()
    const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce' })
    await context.route('**/*', route => {
      const url = route.request().url()
      if (url.startsWith(base + '/') || url.startsWith('data:') || url.startsWith('blob:')) return route.continue()
      result.external.push(url)
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => result.errors.push(e.message))
    page.on('request', r => { if (new URL(r.url()).pathname.startsWith('/api/')) result.api.push(r.url()) })
    const body = () => page.locator('body').innerText()
    const go = async route => { await page.goto(base + route); await page.waitForLoadState('networkidle'); await page.locator('main').waitFor() }
    const shot = async label => {
      const jpeg = process.env.NOVIA_QA_JPEG === '1'
      const file = `${name}-${label}.${jpeg ? 'jpg' : 'png'}`
      await page.screenshot({ path: path.join(output, file), fullPage: true, ...(jpeg ? { type: 'jpeg', quality: 75 } : {}) })
      result.screenshots.push(file)
    }
    const noOverflow = async label => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label)
      pass(label + ' sans débordement horizontal')
    }
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('novia-demo-state')))
    const reset = async () => {
      await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
      await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click()
      await page.getByRole('button', { name: 'Oui, tout remettre à zéro' }).click()
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
    }
    const checkKpi = async () => {
      const text = await body()
      for (const re of [/295\s*€ réservé/, /35\s*€ confirmé/, /80\s*€/, /245\s*€/]) assert.match(text, re)
    }

    await go('/pro')
    await checkKpi()
    assert.match(await body(), /Fictif.*aucun envoi réel/)
    pass('KPI de référence 295 / 35 / 80 / 245 et bandeau fictif')
    await noOverflow('Cockpit')
    await shot('dashboard')
    await go('/')
    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    const dialog = page.getByRole('dialog', { name: 'Commandes de la démonstration' })
    await dialog.getByText('Périmètre commercial', { exact: true }).waitFor()
    for (const text of ['Acquire / réservation', 'Recovery / SmartFill', 'Retention', 'Reputation / Referral / Campaigns', 'Voice']) {
      await dialog.getByText(text, { exact: true }).waitFor()
    }
    assert.match(await dialog.innerText(), /VISION FUTURE/)
    assert.match(await dialog.innerText(), /aucun appel ni SMS réel/)
    pass('Panneau Lot B visible : périmètres et vision future explicités')
    await noOverflow('Panneau commercial')
    await dialog.locator('.demo-sheet__vision').scrollIntoViewIfNeeded()
    await shot('sales-panel')
    await dialog.getByRole('switch').check()
    await page.keyboard.press('Escape')
    const before = await state()
    await page.getByRole('button', { name: 'Étape suivante' }).click()
    await page.waitForURL(base + '/galerie')
    await page.getByRole('button', { name: 'Étape précédente' }).click()
    await page.waitForURL(base + '/')
    // Activer/naviguer le guide ne crée aucune réservation ni aucun message.
    assert.deepEqual((await state())?.appointments, before?.appointments)
    pass('Guide historique : activer, suivant, précédent sans mutation métier')
    await shot('presentation')
    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    await dialog.getByRole('switch').uncheck()
    await page.keyboard.press('Escape')

    await go('/')
    await noOverflow('Accueil cliente')
    await shot('home')
    await go('/reserver')
    await page.getByRole('button', { name: /Pose complète gel/ }).click()
    await page.getByRole('button', { name: 'Continuer', exact: true }).click()
    await page.locator('button.bk-slot').first().click()
    await page.getByRole('button', { name: 'Continuer', exact: true }).click()
    await page.getByLabel('Prénom', { exact: true }).fill('QA')
    await page.getByLabel('Nom', { exact: true }).fill('Synthétique')
    await page.getByLabel('Téléphone', { exact: true }).fill('0600000099')
    await page.getByLabel('Email', { exact: true }).fill('qa-sales@example.invalid')
    await page.getByRole('button', { name: 'Continuer', exact: true }).click()
    await page.getByRole('button', { name: 'Confirmer la réservation' }).click()
    await page.getByText('C’est réservé.', { exact: false }).waitFor()
    pass('Réservation cliente fictive bout en bout')
    await shot('booking')

    await go('/pro')
    const julie = page.locator('.ck-actions').locator('article, .ck-action').filter({ hasText: 'Julie Martin' }).first()
    await julie.getByRole('button', { name: 'Absente', exact: true }).click()
    await page.getByRole('link', { name: 'Suivre la récupération' }).click()
    const run = page.locator('article.run').filter({ hasText: 'Julie Martin' })
    await run.getByRole('button', { name: 'Le temps passe' }).click()
    await run.getByRole('button', { name: 'Elle réserve', exact: true }).click()
    await run.getByText('Récupérée : elle a repris rendez-vous.').waitFor()
    pass('Absence → Recovery → réservation simulée')
    await shot('recovery')
    await go('/pro/novia')
    await page.getByRole('button', { name: 'Remplir ce créneau', exact: true }).first().click()
    await page.getByRole('button', { name: 'Proposer ce créneau' }).click()
    await page.getByText(/a pris le créneau \(simulé\)/).waitFor()
    const sf = await state()
    const smartfill = sf.opportunities.find(o => o.id === 'o-sf-slot')
    assert.equal(smartfill.status, 'won')
    assert.equal(sf.appointments.find(a => a.id === smartfill.resultAppointmentId).paymentProof, undefined)
    pass('SmartFill simulé : réservation créée, aucun paiement confirmé')
    await noOverflow('SmartFill')
    await shot('smartfill')
    await page.getByRole('link', { name: 'Dans l’agenda', exact: true }).click()
    assert.match(await body(), /Emma/)
    pass('Lien SmartFill vers agenda')

    await go('/pro/messages/conv-c13')
    await page.getByRole('button', { name: 'Reprendre la conversation' }).click()
    await page.getByRole('button', { name: 'Rendre à NOVIA' }).waitFor()
    assert((await state()).runs.filter(r => r.customerId === 'c13').some(r => r.state === 'paused'))
    await page.getByRole('button', { name: 'Rendre à NOVIA' }).click()
    await page.getByRole('button', { name: 'Reprendre la conversation' }).waitFor()
    pass('Reprise humaine puis retour à NOVIA avec état du moteur vérifié')
    await shot('human-control')
    await go('/pro/voice')
    const beforeCall = await state()
    await page.getByRole('button', { name: 'Simuler un appel entrant' }).click()
    await page.getByRole('dialog', { name: 'Détail de l’appel' }).waitFor()
    const afterCall = await state()
    assert.equal(afterCall.calls.length, beforeCall.calls.length + 1, 'Un clic doit créer exactement un appel')
    assert.equal(afterCall.appointments.length, beforeCall.appointments.length + 1, 'Un appel doit créer exactement un RDV')
    await shot('voice')
    await page.getByRole('link', { name: 'Dans l’agenda' }).click()
    assert.match(await body(), /Margaux/)
    pass('Voice simulée : un clic → exactement un appel et un RDV Margaux dans l’agenda')
    await go('/pro/revenue')
    for (const text of ['CA POTENTIEL', 'CA RÉSERVÉ', 'CA CONFIRMÉ']) assert.match(await body(), new RegExp(text))
    assert(await page.locator('.badge--sim').evaluate(el => el.getBoundingClientRect().right <= innerWidth), 'Avertissement financier entièrement dans la largeur de l’écran')
    await noOverflow('Revenus')
    await shot('revenue')
    pass('Potentiel / réservé / confirmé séparés')
    await go('/pro/reglages')
    await noOverflow('Réglages')
    await shot('settings')
    await reset()
    await go('/pro')
    await checkKpi()
    const fresh = await state()
    assert.equal(fresh.customers.some(c => c.firstName === 'QA'), false)
    pass('Reset : KPI restaurés et contact synthétique supprimé')

    await go('/pro/novia')
    const cancellation = page.locator('article.run').filter({ hasText: 'Manon Dupuis' })
    await cancellation.getByRole('button', { name: 'Le temps passe' }).click()
    await cancellation.getByRole('button', { name: 'Elle réserve', exact: true }).click()
    await cancellation.getByText('Récupérée : elle a repris rendez-vous.').waitFor()
    assert.equal((await state()).runs.find(r => r.id === 'run-seed-w03-c11').state, 'completed')
    pass('Annulation → Recovery → réservation simulée')
    await reset()
    await go('/pro')
    await checkKpi()
    assert.deepEqual(await state(), fresh)
    pass('Second reset : état identique au premier')
    assert.deepEqual(result.errors, [])
    assert.deepEqual(result.external, [])
    assert.deepEqual(result.api, [])
    pass('Aucune erreur JavaScript, requête externe ou appel backend')
    result.status = 'PASS'
  } catch (e) {
    result.status = 'FAIL'
    result.failure = e.stack
    console.error(name, e.message)
  } finally {
    if (browser) await browser.close()
    fs.writeFileSync(path.join(output, `${name}-results.json`), JSON.stringify(result, null, 2) + '\n')
  }
  return result
}

;(async () => {
  const results = []
  for (const [name, engine, viewport, mobile] of [
    ['chrome-desktop', chromium, { width: 1440, height: 1000 }, false],
    ['chrome-mobile', chromium, { width: 393, height: 852 }, true],
    ['webkit-desktop', webkit, { width: 1440, height: 1000 }, false],
    ['webkit-mobile', webkit, { width: 393, height: 852 }, true],
  ]) results.push(await qualify(name, engine, viewport, mobile))
  fs.writeFileSync(path.join(output, 'browser-summary.json'), JSON.stringify(results.map(({ failure, ...r }) => ({ ...r, failure })), null, 2) + '\n')
  if (results.some(r => r.status !== 'PASS')) process.exitCode = 1
})()
