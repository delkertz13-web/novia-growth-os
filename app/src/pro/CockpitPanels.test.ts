import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReadState } from './CockpitPanels'

describe('États de lecture visibles', () => {
  it('annonce le chargement, l’échec et la reprise sans inventer un succès', () => {
    const render = (phase: 'loading' | 'refreshing' | 'ready' | 'error') => renderToStaticMarkup(createElement(ReadState, { state: { phase, error: 'Réseau indisponible' }, onRefresh: () => {} }))
    expect(render('loading')).toContain('role="status"')
    expect(render('refreshing')).toContain('Vos données affichées sont conservées')
    expect(render('error')).toContain('role="alert"')
    expect(render('error')).toContain('Réessayer l’actualisation')
    expect(render('ready')).toBe('')
  })
})
