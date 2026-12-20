/* Qualification du mode commercial : interfaces réelles, comptes fictifs locaux. */
const { chromium, webkit } = require(process.env.NOVIA_PLAYWRIGHT_PACKAGE || 'playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = 'http://127.0.0.1:4173'
const output = process.env.NOVIA_QA_OUTPUT ? path.resolve(process.env.NOVIA_QA_OUTPUT) : path.resolve(__dirname, '../qa/lot-b1/final')
fs.mkdirSync(output, { recursive: true })

async function qualify(name, engine, viewport, mobile) {
  const result = { name, viewport, checks: [], errors: [], external: [], api: [], screenshots: [] }
  let browser, page
  const pass = label => { result.checks.push(label); console.log('PASS', name, label) }
  try {
    browser = await engine.launch(name.startsWith('chrome') ? { channel: 'chrome', headless: true } : { headless: true })
    result.browserVersion = browser.version()
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce' })
    await ctx.route('**/*', route => {
      const url = route.request().url()
      if (url.startsWith(base + '/') || url.startsWith('data:') || url.startsWith('blob:')) return route.continue()
      result.external.push(url)
      return route.abort()
    })
    page = await ctx.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => result.errors.push(e.message))
    page.on('request', r => { if (new URL(r.url()).pathname.startsWith('/api/')) result.api.push(r.url()) })
    const text = () => page.locator('body').innerText()
    const shot = async label => {
      const jpeg = process.env.NOVIA_QA_JPEG === '1'
      const file = `${name}-${label}.${jpeg ? 'jpg' : 'png'}`
      await page.screenshot({ path: path.join(output, file), fullPage: true, ...(jpeg ? { type: 'jpeg', quality: 75 } : {}) })
      result.screenshots.push(file)
    }
    const width = async label => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label)
      const outside = await page.locator('.sales a, .sales button').evaluateAll(elements => elements.filter(el => {
        const r = el.getBoundingClientRect()
        return r.width && (r.left < -1 || r.right > innerWidth + 1)
      }).map(el => el.textContent))
      assert.deepEqual(outside, [], label)
    }
    const next = async heading => {
      const b = page.getByRole('button', { name: 'Étape suivante', exact: true })
      await (mobile ? b.tap() : b.click())
      await page.getByRole('heading', { name: heading, level: 1, exact: true }).waitFor()
      assert(await page.locator('h1').evaluate(el => document.activeElement === el), 'Le titre reçoit le focus')
      await width(heading)
    }
    const play = async name => {
      const b = page.getByRole('button', { name, exact: true })
      await (mobile ? b.tap() : b.click())
      await page.locator('.sales-status').filter({ hasText: 'Données fictives · aucun envoi réel' }).waitFor()
      assert(await b.isDisabled(), name + ' ne peut pas être rejoué sans reset')
    }

    await page.goto(base + '/pro')
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click()
    await page.getByRole('button', { name: 'Oui, tout remettre à zéro' }).click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    const history = await page.evaluate(() => localStorage.getItem('novia-demo-state'))
    await page.getByRole('link', { name: 'Présenter NOVIA', exact: true }).click()
    await page.waitForURL(base + '/presenter')
    await page.getByRole('heading', { name: 'Votre croissance', level: 1 }).waitFor()
    assert.match(await text(), /durée non mesurée/)
    assert.equal(await page.getByRole('link', { name: 'Agenda', exact: true }).count(), 0)
    await width('Entrée commerciale')
    await shot('intro')
    pass('Point d’entrée explicite, session dédiée, progression et durée annoncée sans fausse mesure')

    await next('Une annulation, avant / après')
    await shot('before')
    await play('Simuler la proposition de récupération')
    assert.match(await page.getByTestId('sales-cancellation-state').innerText(), /1 message/)
    await play('Reprendre la main')
    assert.match(await page.getByTestId('sales-cancellation-state').innerText(), /en pause humaine/)
    await play('Rendre la main à NOVIA')
    await play('Simuler la nouvelle réservation de Manon')
    assert.match(await page.getByTestId('sales-cancellation-state').innerText(), /récupération réussie/)
    assert.match(await text(), /45.*réservés, aucun paiement confirmé/)
    await shot('after')
    pass('Avant/après réel : proposition, contrôle humain, réservation et preuve financière distincte')
    await page.getByRole('button', { name: 'Étape précédente', exact: true }).click()
    await next('Une annulation, avant / après')
    assert(await page.getByRole('button', { name: /Simuler la nouvelle réservation de Manon/ }).isDisabled())
    pass('Retour à une étape sans doubler une action')

    await next('Absence et créneau libéré')
    await play('Simuler le remplissage du créneau')
    await play('Jouer l’absence puis sa récupération')
    assert.match(await page.getByTestId('sales-smartfill-state').innerText(), /Emma a réservé/)
    await shot('absence-smartfill')
    pass('Absence et remplissage fictifs via le moteur, sans paiement confirmé')

    await next('Une cliente dit STOP')
    await play('Recevoir un STOP synthétique')
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /STOP reçu et enregistré/)
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /Bloqués par opposition/)
    await play('Vérifier le blocage et le retour de la main humaine')
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /Arrêté après opposition/)
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /0 nouveau message automatique/)
    await play('Simuler une question de service d’Océane')
    assert.match(await text(), /répondu à sa question avec un texte approuvé/)
    await play('Simuler une réservation demandée par Océane')
    assert.match(await text(), /Aucune réinscription marketing/)
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /Bloqués par opposition/)
    await page.getByText('Conversation, consentement et audit', { exact: true }).click()
    assert.match(await text(), /message STOP entrant synthétique/)
    assert.match(await text(), /la cliente a répondu STOP/i)
    assert.match(await text(), /Simulé, non envoyé/)
    await shot('stop-audit')
    pass('STOP reçu, registre/audit, absence de relance et réponse/confirmation de service sans réinscription')

    await next('Comprendre les montants')
    const confirmed = await page.getByTestId('sales-confirmed').innerText()
    // Toute l'histoire fictive (885), et non le sous-total mensuel historique (635).
    assert.equal(confirmed.replace(/\s+/g, ' '), '885 €')
    assert.match(await text(), /Ils ne s’additionnent pas/)
    await shot('revenue')
    pass('Potentiel/réservé/confirmé : pas de confirmation automatique après réservation')
    await next('Le téléphone, en option')
    await play('Simuler un seul appel et sa réservation')
    assert.match(await page.getByTestId('sales-voice-state').innerText(), /1 appel.*1 rendez-vous/)
    await shot('voice')
    pass('Un clic Voice → un seul appel et un seul RDV fictifs')
    await next('La vision complète')
    for (const name of ['Acquire', 'Recovery', 'SmartFill', 'Retention', 'Reputation', 'Referral', 'Campaigns', 'Voice']) await page.getByText(name, { exact: true }).waitFor()
    assert.match(await text(), /Reputation, Referral et Campaigns ne sont pas opérationnels/)
    await shot('vision')
    pass('Huit domaines visibles, modules futurs explicitement non opérationnels')

    await page.getByRole('button', { name: 'Recommencer le parcours', exact: true }).click()
    assert(await page.getByRole('region', { name: 'Confirmation de remise à zéro' }).evaluate(el => el === document.activeElement))
    await page.keyboard.press('Escape')
    assert.equal(await page.getByRole('region', { name: 'Confirmation de remise à zéro' }).count(), 0)
    assert(await page.getByRole('button', { name: 'Recommencer le parcours', exact: true }).evaluate(el => el === document.activeElement))
    await page.getByRole('button', { name: 'Recommencer le parcours', exact: true }).click()
    await page.getByRole('button', { name: 'Oui, recommencer', exact: true }).click()
    await page.getByRole('heading', { name: 'Votre croissance', level: 1 }).waitFor()
    pass('Reset : confirmation annulable au clavier et retour au départ')
    await next('Une annulation, avant / après')
    assert.match(await page.getByTestId('sales-cancellation-state').innerText(), /0 message/)
    await next('Absence et créneau libéré')
    assert.doesNotMatch(await page.getByTestId('sales-smartfill-state').innerText(), /Emma a réservé/)
    await next('Une cliente dit STOP')
    assert.match(await page.getByTestId('sales-stop-facts').innerText(), /Aucun STOP reçu/)
    await next('Comprendre les montants')
    assert.equal(await page.getByTestId('sales-confirmed').innerText(), confirmed)
    await next('Le téléphone, en option')
    assert.match(await page.getByTestId('sales-voice-state').innerText(), /0 appel.*0 rendez-vous/)
    pass('Reset complet : consentements, actions, réservations, Voice et montants restaurés')
    await page.getByRole('link', { name: 'Quitter la présentation', exact: true }).click()
    await page.waitForURL(base + '/pro')
    assert.equal(await page.evaluate(() => localStorage.getItem('novia-demo-state')), history)
    await page.locator('.ck-split').filter({ hasText: /295\s*€ réservé/ }).waitFor()
    assert.match(await text(), /295\s*€ réservé/)
    pass('Sortie : état et KPI de la démo historique inchangés')

    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    const dialog = page.getByRole('dialog', { name: 'Commandes de la démonstration' })
    assert(await dialog.getByRole('button', { name: 'Fermer les commandes', exact: true }).evaluate(el => el === document.activeElement))
    await dialog.getByRole('link', { name: 'Présenter NOVIA', exact: true }).focus()
    await page.keyboard.press('Shift+Tab')
    assert(await dialog.evaluate(el => el.contains(document.activeElement)))
    await page.keyboard.press('Tab')
    assert(await dialog.getByRole('link', { name: 'Présenter NOVIA', exact: true }).evaluate(el => el === document.activeElement))
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert(await page.getByRole('button', { name: 'Commandes de la démonstration' }).evaluate(el => el === document.activeElement))
    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    await dialog.getByRole('button', { name: 'Fermer les commandes', exact: true }).click()
    await dialog.waitFor({ state: 'hidden' })
    pass('Commandes de démo : focus, boucle Tab/Maj+Tab, Échap et fermeture tactile')
    assert.deepEqual(result.errors, [])
    assert.deepEqual(result.external, [])
    assert.deepEqual(result.api, [])
    pass('Aucune erreur JavaScript, tentative externe ou requête backend')
    result.status = 'PASS'
  } catch (e) {
    result.status = 'FAIL'
    result.failure = e.stack
    console.error(name, e.message)
    if (page) await page.screenshot({ path: path.join(output, `${name}-failure.png`), fullPage: true }).catch(() => {})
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
    ['webkit-narrow', webkit, { width: 320, height: 740 }, true],
  ]) results.push(await qualify(name, engine, viewport, mobile))
  fs.writeFileSync(path.join(output, 'browser-summary.json'), JSON.stringify(results, null, 2) + '\n')
  if (results.some(r => r.status !== 'PASS')) process.exitCode = 1
})()
