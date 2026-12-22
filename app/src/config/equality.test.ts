import { expect, it } from 'vitest'
import { equalConfiguration } from './equality'
it('reconnaît un aller-retour JSONB sans ignorer une vraie modification ou un ordre de prestations différent', () => {
  const local = [{ id: 'a', name: 'Saisie', value: { open: '09:00', close: '18:00' }, buffer: undefined }]
  const database = [{ value: { close: '18:00', open: '09:00' }, name: 'Saisie', id: 'a' }]
  expect(equalConfiguration(local, database)).toBe(true)
  expect(equalConfiguration(local, [{ ...database[0], name: 'Autre valeur' }])).toBe(false)
  expect(equalConfiguration([{ id: 'a' }, { id: 'b' }], [{ id: 'b' }, { id: 'a' }])).toBe(false)
})
