/* Qualification locale réelle du cockpit. Fixtures synthétiques uniquement.
 * Aucun remplacement du moteur ni du transport ; aucune connexion externe. */
const { chromium, webkit } = require(process.env.NOVIA_PLAYWRIGHT_PACKAGE || 'playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = 'http://127.0.0.1:4173'
const output = path.resolve(process.env.NOVIA_QA_OUTPUT || 'qa/lot-c/browser')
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
    const go = async route => { await page.goto(base + route); await page.waitForLoadState('networkidle'); await page.locator('main h1').waitFor() }
    const text = () => page.locator('body').innerText()
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('novia-demo-state')))
    const click = async locator => mobile ? locator.tap() : locator.click()
    const shot = async label => {
      const file = `${name}-${label}.jpg`
      await page.screenshot({ path: path.join(output, file), fullPage: true, type: 'jpeg', quality: 75 })
      result.screenshots.push(file)
      if (label === 'accueil') {
        const cover = `${name}-premier-ecran.jpg`
        await page.screenshot({ path: path.join(output, cover), type: 'jpeg', quality: 80 })
        result.screenshots.push(cover)
      }
    }
    const width = async label => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label + ' : largeur document')
      const outside = await page.locator('.c-priorities a, .c-decision .btn, .ck-card .outcome, .sheet button').evaluateAll(elements => elements.filter(el => {
        const r = el.getBoundingClientRect()
        return r.width && (r.left < -1 || r.right > innerWidth + 1)
      }).map(el => el.textContent))
      assert.deepEqual(outside, [], label + ' : actions contenues')
    }
    await go('/pro')
    await page.getByRole('button', { name: 'Commandes de la démonstration' }).click()
    await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click()
    await page.getByRole('button', { name: 'Oui, tout remettre à zéro' }).click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    const seed = await read()
    assert(seed, 'La démonstration a un état persistant')
    assert.match(await text(), /295\s*€ réservé/)
    assert.match(await text(), /35\s*€ confirmé/)
    assert.match(await text(), /80\s*€ potentiels/)
    assert.match(await text(), /245\s*€ attribués/)
    const headings = await page.locator('main h2').allTextContents()
    assert(headings.findIndex(x => x.includes('Présences')) < headings.findIndex(x => x.includes('Vos résultats')))
    assert.equal(await page.getByRole('navigation', { name: 'Priorités de votre journée' }).getByRole('link').count(), 4)
    await width('Accueil')
    await shot('accueil')
    pass('Priorités avant les résultats ; quatre accès, KPI déterministes et absence jamais déduite de l’heure')
    result.contrast = await page.locator('.ck-card .c-explain').first().evaluate(el => {
      const rgba = color => color.match(/[\d.]+/g).map(Number)
      const fg = rgba(getComputedStyle(el).color)
      const bg = rgba(getComputedStyle(el.closest('.ck-card')).backgroundColor)
      const blend = fg.slice(0, 3).map((v, i) => (v * (fg[3] ?? 1) + bg[i] * (1 - (fg[3] ?? 1))) / 255)
      const lum = rgb => rgb.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
      const a = lum(blend), b = lum(bg.slice(0, 3).map(v => v / 255))
      return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
    })
    assert(result.contrast >= 4.5, 'Contraste du texte secondaire de la carte ≥4,5:1')
    pass('Contraste calculé du texte explicatif sur sa carte ≥4,5:1 (contrôle ciblé, pas audit WCAG intégral)')

    await click(page.getByRole('link', { name: /Messages humains/ }))
    assert.equal(new URL(page.url()).hash, '#c-messages')
    assert.match(await page.locator('section[aria-labelledby="c-messages"]').innerText(), /Pourquoi :/)
    const conversation = page.locator('section[aria-labelledby="c-messages"]').getByRole('link').first()
    await click(conversation)
    await page.waitForURL(/\/pro\/messages\//)
    assert(await page.locator('main').isVisible())
    await go('/pro')
    pass('Priorités : accès direct et ouverture d’une vraie conversation nécessitant une réponse humaine')

    const runCard = page.locator('section[aria-labelledby="c-suivis"] article').filter({ hasText: 'Manon' })
    assert.match(await runCard.innerText(), /Pourquoi :.*annulation/s)
    await click(runCard.getByText('Origine et fiabilité des données', { exact: true }))
    assert.match(await runCard.innerText(), /Scénario fictif/)
    await click(runCard.getByRole('button', { name: 'Reprendre ce suivi', exact: true }))
    await runCard.getByText('En pause : vous avez la main', { exact: true }).waitFor()
    assert((await read()).customers.find(c => c.id === 'c11').humanTakeover)
    await click(runCard.getByRole('button', { name: 'Rendre la main à NOVIA', exact: true }))
    await runCard.getByText('Suivi simulé en cours', { exact: true }).waitFor()
    assert.equal((await read()).customers.find(c => c.id === 'c11').humanTakeover, false)
    pass('Décision expliquée, source visible, pause humaine et retour par les intentions réelles')

    const help = page.getByRole('button', { name: /Comment sont calculés ces chiffres/ })
    await help.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Calcul des indicateurs' })
    const close = dialog.getByRole('button', { name: 'Fermer le panneau : Calcul des indicateurs', exact: true })
    assert(await close.evaluate(el => el === document.activeElement))
    await page.keyboard.press('Shift+Tab')
    assert(await dialog.evaluate(el => el.contains(document.activeElement)))
    await page.keyboard.press('Tab')
    assert(await close.evaluate(el => el === document.activeElement))
    await width('Panneau des indicateurs')
    await shot('preuves-indicateurs')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert(await help.evaluate(el => el === document.activeElement))
    await click(help)
    await click(close)
    await dialog.waitFor({ state: 'hidden' })
    pass('Panneau : ouverture clavier, focus, boucle Tab, Échap, retour au bouton et fermeture tactile')

    const beforeRefusal = await read()
    await click(page.locator('section[aria-labelledby="c-creneaux"]').getByRole('button', { name: 'Garder ce créneau libre', exact: true }).first())
    await page.getByText('Aucun créneau à examiner dans les données reçues.', { exact: true }).waitFor()
    const afterRefusal = await read()
    assert.deepEqual(afterRefusal.appointments, beforeRefusal.appointments)
    assert.deepEqual(afterRefusal.messages, beforeRefusal.messages)
    assert.equal(afterRefusal.opportunities.find(o => o.id === 'o-sf-slot').status, 'lost')
    await go('/pro/novia')
    assert.match(await text(), /Proposition fermée : aucun nouveau rendez-vous/)
    pass('Refus SmartFill persistant : proposition fermée, aucun message ni rendez-vous inventé')

    // Restauration du seul scénario fictif, par le stockage prévu de la démo.
    await page.evaluate(s => localStorage.setItem('novia-demo-state', JSON.stringify(s)), seed)
    await go('/pro/novia')
    const fill = page.getByRole('button', { name: 'Remplir ce créneau', exact: true }).first()
    await click(fill)
    const sf = page.getByRole('dialog', { name: 'SmartFill', exact: true })
    assert.match(await sf.innerText(), /opposition et de reprise humaine/)
    await click(sf.getByRole('button', { name: 'Proposer ce créneau', exact: true }))
    await sf.getByText(/a pris le créneau \(simulé\)/).waitFor()
    const won = await read()
    assert.equal(won.appointments.length, seed.appointments.length + 1)
    assert.equal(won.opportunities.find(o => o.id === 'o-sf-slot').status, 'won')
    await width('Résultat SmartFill')
    await shot('smartfill')
    await click(sf.getByRole('button', { name: 'Fermer le panneau : SmartFill', exact: true }))
    await sf.waitFor({ state: 'hidden' })
    assert.equal(await page.getByRole('button', { name: 'Remplir ce créneau', exact: true }).count(), 0)
    await page.reload()
    assert.equal((await read()).appointments.length, won.appointments.length)
    pass('Acceptation SmartFill par le moteur, réservation fictive unique, absence de seconde acceptation')

    await go('/pro/agenda')
    assert.match(await text(), /Agenda de référence : NOVIA/)
    assert.match(await text(), /Scénario fixe et fictif/)
    await click(page.getByText('Qui communique avec vos clientes ?', { exact: true }))
    assert.match(await text(), /Responsable à confirmer séparément/)
    assert.match(await text(), /Parcours futurs ; non activés/)
    await width('Agenda et responsabilités')
    await shot('agenda')
    pass('Agenda unique, origine fictive et responsabilités sans annonce de synchronisation ou activation')

    await go('/pro/revenue')
    assert.match(await text(), /Période commune aux trois niveaux : novembre 2026/)
    assert.match(await text(), /Une réservation n’est pas un encaissement/)
    assert.match(await text(), /preuve de paiement \(fictive/)
    const levels = await page.locator('.level__value').allTextContents()
    await click(page.getByRole('button', { name: 'Tout l’historique démo', exact: true }))
    assert.match(await text(), /Période commune aux trois niveaux : tout l’historique/)
    assert.notDeepEqual(await page.locator('.level__value').allTextContents(), levels)
    assert.equal(await page.getByRole('button', { name: 'Tout l’historique démo', exact: true }).getAttribute('aria-pressed'), 'true')
    await width('Résultats')
    await shot('resultats')
    pass('Trois niveaux, preuves et période commune ; passage à tout l’historique sans mélange de périodes')

    await go('/pro/novia')
    await click(page.getByText('La vision NOVIA et les domaines encore à développer', { exact: true }))
    assert.equal(await page.locator('.c-product-vision li').count(), 8)
    assert.match(await page.locator('.c-product-vision').innerText(), /À développer, avec ou sans fiche Google. Aucune API Google active/)
    await width('Vision produit')
    pass('Huit domaines lisibles, modules futurs distingués de l’existant')

    // Cas vide : données synthétiques sans clientes ni rendez-vous, pas un moteur simulé.
    const empty = { ...seed }
    for (const key of ['customers', 'appointments', 'runs', 'opportunities', 'conversations', 'messages', 'journal', 'calls']) empty[key] = []
    await page.evaluate(s => localStorage.setItem('novia-demo-state', JSON.stringify(s)), empty)
    await go('/pro')
    for (const label of ['Aucune présence à confirmer', 'Aucun message en attente', 'Aucune annulation ou absence', 'Aucun créneau à examiner']) assert((await text()).includes(label), label)
    await width('Accueil vide')
    await shot('vide')
    if (!mobile) {
      await page.evaluate(() => { document.documentElement.style.zoom = '2' })
      await width('Agrandissement CSS 200 %')
      await page.evaluate(() => { document.documentElement.style.zoom = '' })
    }
    pass('États vides réels ; aucun débordement (agrandissement CSS 200 % également sur desktop)')
    await page.evaluate(s => localStorage.setItem('novia-demo-state', JSON.stringify(s)), seed)
    await go('/pro')
    assert.match(await text(), /295\s*€ réservé/)
    const small = await page.locator('.c-decision button, .ck-card .outcome').evaluateAll(elements => elements.filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height < 43.5 }).map(el => el.textContent))
    assert.deepEqual(small, [])
    assert.deepEqual(result.errors, [])
    assert.deepEqual(result.external, [])
    assert.deepEqual(result.api, [])
    pass('Cibles tactiles ≥44 px, état initial restauré, aucune erreur JS, requête API ou tentative externe')
    result.status = 'PASS'
  } catch (e) {
    result.status = 'FAIL'
    result.failure = e.stack
    console.error(name, e.message)
    if (page) await page.screenshot({ path: path.join(output, `${name}-failure.jpg`), fullPage: true, type: 'jpeg', quality: 65 }).catch(() => {})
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
    ['chrome-narrow', chromium, { width: 320, height: 740 }, true],
    ['webkit-desktop', webkit, { width: 1440, height: 1000 }, false],
    ['webkit-mobile', webkit, { width: 393, height: 852 }, true],
    ['webkit-narrow', webkit, { width: 320, height: 740 }, true],
  ]) results.push(await qualify(name, engine, viewport, mobile))
  fs.writeFileSync(path.join(output, 'browser-summary.json'), JSON.stringify(results, null, 2) + '\n')
  if (results.some(r => r.status !== 'PASS')) process.exitCode = 1
})()
