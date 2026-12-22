/** Configuration D persistée dans BusinessProfile. Les préférences E sont déclaratives.
 * Seule la matrice des responsabilités est lue comme garde par les capacités existantes. */
import type { DataStatus, Field } from './schema'

export type SetupValue = string | number | boolean | null
export interface SetupField {
  key: string
  label: string
  kind: 'text' | 'long' | 'number' | 'choice' | 'flag'
  required?: boolean
  choices?: readonly (readonly [string, string])[]
  min?: number
  max?: number
  hint?: string
}
const text = (key: string, label: string, required = false, hint?: string): SetupField => ({ key, label, kind: 'text', required, hint })
const long = (key: string, label: string, hint?: string): SetupField => ({ key, label, kind: 'long', hint })
const flag = (key: string, label: string, hint?: string): SetupField => ({ key, label, kind: 'flag', hint })
const number = (key: string, label: string, min: number, max: number): SetupField => ({ key, label, kind: 'number', min, max })
const choice = (key: string, label: string, choices: SetupField['choices'], required = false): SetupField => ({ key, label, kind: 'choice', choices, required })

export const COMMUNICATIONS = [
  ['booking', 'Confirmation de réservation'], ['followUp', 'Suivi prospect'], ['reminder', 'Rappel avant rendez-vous'],
  ['change', 'Confirmation de modification'], ['cancellation', 'Confirmation d’annulation'],
  ['recoveryCancellation', 'Relance après annulation'], ['recoveryAbsence', 'Relance après absence'],
  ['smartfill', 'Proposition de créneau libéré'], ['satisfaction', 'Demande de satisfaction'],
  ['nextBooking', 'Proposition de prochain rendez-vous'], ['reactivation', 'Réactivation'],
  ['review', 'Demande d’avis'], ['referral', 'Parrainage'], ['campaign', 'Campagnes marketing'],
] as const
export type Communication = typeof COMMUNICATIONS[number][0]
export const RESPONSIBILITIES = [['novia', 'NOVIA'], ['external', 'Prestataire externe'], ['professional', 'Professionnelle'], ['off', 'Désactivée']] as const
export const DOMAINS = [['acquire', 'Acquisition et conversion'], ['recovery', 'Annulations et absences'], ['smartfill', 'Remplissage des créneaux'], ['retention', 'Satisfaction, fidélisation et réactivation'], ['reputation', 'Avis et visibilité locale'], ['referral', 'Parrainage'], ['campaigns', 'Campagnes et jeux-concours'], ['voice', 'Téléphone en option']] as const

export const SETUP_FIELDS: Record<string, SetupField[]> = {
  business: [text('sector', 'Secteur d’activité', true), text('area', 'Zone d’intervention'), long('team', 'Équipe et ressources', 'Préparatoire : le moteur actuel gère un seul agenda, sans allocation multi-ressources.'), long('brand', 'Identité visuelle et logo', 'Notes préparatoires ; aucun téléversement ou changement de thème n’est appliqué.'), text('language', 'Langue des communications', true), text('tone', 'Ton souhaité'), long('closures', 'Fermetures ponctuelles', 'Préparatoire : les fermetures hebdomadaires sont configurées dans les horaires ; ces notes ne bloquent pas de date automatiquement.')],
  responsibilities: COMMUNICATIONS.map(([key, label]) => choice(key, label, RESPONSIBILITIES, true)),
  communications: [long('days', 'Jours autorisés', 'Préparatoire pour E2 : la plage horaire existante reste appliquée, pas cette liste de jours.'), number('maxMonthly', 'Sollicitations maximum par cliente et par mois', 0, 100), long('approval', 'Situations nécessitant une validation humaine'), long('takeover', 'Situations nécessitant une reprise humaine'), text('channels', 'Canaux souhaités', false, 'Préparatoire ; aucun canal n’est connecté. Les réglages effectifs restent consultables séparément.')],
  domains: DOMAINS.map(([key, label]) => choice(key, label, [['yes', 'Souhaité'], ['no', 'Non souhaité']])),
  reputation: [choice('route', 'Votre situation Google', [['has', 'Fiche existante'], ['create', 'Création à accompagner'], ['none', 'Sans fiche Google']], true), text('profileUrl', 'Lien de la fiche Google'), text('reviewUrl', 'Lien officiel de demande d’avis'), choice('verification', 'Vérification de la fiche déclarée', [['unverified', 'Non vérifiée'], ['verified', 'Vérifiée (déclaration)']]), number('reviewCount', 'Nombre d’avis de référence', 0, 10000000), number('rating', 'Note de référence', 0, 5), text('referenceDate', 'Date du relevé (AAAA-MM-JJ)'), text('referenceSource', 'Provenance du relevé'), choice('requests', 'Politique de demande d’avis', [['neutral', 'Demande neutre']]), choice('replies', 'Réponses aux avis', [['human', 'Validation humaine']]), flag('testimonials', 'Souhait de publier des témoignages internes', 'Préférence de l’établissement : chaque publication exigera l’autorisation distincte de la cliente.')],
  referral: [text('sponsorReward', 'Récompense du parrain'), text('referredReward', 'Récompense du filleul'), number('amount', 'Montant ou valeur de l’avantage (€)', 0, 10000), long('eligibility', 'Conditions d’éligibilité'), flag('completedService', 'Prestation réellement effectuée requise'), number('validityDays', 'Durée de validité (jours)', 1, 3650), long('limits', 'Limites du programme'), long('abuse', 'Prévention des abus')],
  campaigns: [flag('contests', 'Jeux-concours souhaités'), flag('birthday', 'Campagnes anniversaires'), flag('seasonal', 'Offres saisonnières'), flag('promotions', 'Promotions ponctuelles'), number('maxMonthly', 'Sollicitations maximum par cliente et par mois', 0, 100), flag('humanApproval', 'Validation humaine de chaque campagne'), flag('marketingOptional', 'Consentement marketing distinct et facultatif'), flag('reviewIndependent', 'Participation et récompense indépendantes d’un avis Google')],
}
export type SetupSection = 'business' | 'responsibilities' | 'communications' | 'domains' | 'reputation' | 'referral' | 'campaigns'
export const STEPS = ['depart', 'etablissement', 'prestations', 'horaires', 'agenda', 'responsabilites', 'communications', 'domaines', 'reputation', 'parrainage', 'campagnes', 'connaissances', 'clientes', 'synthese'] as const
export type SetupStep = typeof STEPS[number]
export interface Setup {
  schemaVersion: 1 | 2
  version: number
  sections: Record<SetupSection, Record<string, Field<SetupValue>>>
  notes: Partial<Record<SetupSection, string>>
  journey: { mode: '' | 'self' | 'assisted'; step: SetupStep; visited: SetupStep[] }
}
export class SetupError extends Error {}
export function emptySetup(): Setup {
  const sections = Object.fromEntries(Object.entries(SETUP_FIELDS).map(([key, fields]) => [key, Object.fromEntries(fields.map(f => [f.key, { value: f.kind === 'number' || f.kind === 'flag' ? null : '', status: 'unknown' }]))])) as Setup['sections']
  return { schemaVersion: 2, version: 0, sections, notes: {}, journey: { mode: '', step: 'depart', visited: [] } }
}

function exact(o: unknown, allowed: string[], what: string): asserts o is Record<string, unknown> {
  if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).some(k => !allowed.includes(k))) throw new SetupError(`${what} : champs invalides.`)
}
function validateSection(section: SetupSection, raw: unknown): Setup['sections'][SetupSection] {
  const fields = SETUP_FIELDS[section]
  exact(raw, fields.map(f => f.key), 'Configuration')
  const result: Record<string, Field<SetupValue>> = {}
  for (const spec of fields) {
    const rawField = raw[spec.key]
    exact(rawField, ['value', 'status'], spec.label)
    const { value, status } = rawField
    if (!['unknown', 'estimated', 'verified'].includes(String(status))) throw new SetupError(`${spec.label} : niveau de preuve invalide.`)
    const blank = value === null || typeof value === 'string' && value.trim() === ''
    const valid = spec.kind === 'number' ? value === null || typeof value === 'number' && Number.isFinite(value) && value >= spec.min! && value <= spec.max! && (['rating', 'amount'].includes(spec.key) || Number.isInteger(value))
      : spec.kind === 'flag' ? value === null || typeof value === 'boolean'
        : typeof value === 'string' && value.length <= (spec.kind === 'long' ? 2000 : 500) && (spec.kind !== 'choice' || value === '' || spec.choices!.some(c => c[0] === value))
    if (!valid || status !== 'unknown' && blank) throw new SetupError(`${spec.label} : valeur ou niveau de preuve invalide.`)
    if (['profileUrl', 'reviewUrl'].includes(spec.key) && value !== '') {
      try { const u = new URL(String(value)); if (u.protocol !== 'https:' || u.username || u.password) throw new Error() } catch { throw new SetupError(`${spec.label} : lien HTTPS valide attendu.`) }
    }
    result[spec.key] = { value: value as SetupValue, status: status as DataStatus }
  }
  if (section === 'reputation') {
    const v = (k: string) => result[k].value
    if (v('referenceDate') && (!/^\d{4}-\d{2}-\d{2}$/.test(String(v('referenceDate'))) || !Number.isFinite(Date.parse(String(v('referenceDate')))) || new Date(String(v('referenceDate'))).toISOString().slice(0, 10) !== v('referenceDate'))) throw new SetupError('Date du relevé invalide.')
    if ((v('reviewCount') !== null || v('rating') !== null) && (!v('referenceDate') || !String(v('referenceSource')).trim())) throw new SetupError('Un nombre d’avis ou une note exige une date et une provenance.')
  }
  if (section === 'campaigns') for (const key of ['humanApproval', 'marketingOptional', 'reviewIndependent']) if (result[key].value === false) throw new SetupError('Validation humaine, consentement facultatif et indépendance des avis sont obligatoires pour préparer une campagne.')
  if (section === 'referral' && result.completedService.value === false) throw new SetupError('La prestation réellement effectuée est requise pour préparer le parrainage.')
  return result
}

export function validateSetup(raw: unknown): Setup {
  exact(raw, ['schemaVersion', 'version', 'sections', 'notes', 'journey'], 'Configuration')
  if ((raw.schemaVersion !== 1 && raw.schemaVersion !== 2) || !Number.isSafeInteger(raw.version) || Number(raw.version) < 0) throw new SetupError('Version de configuration invalide.')
  exact(raw.sections, Object.keys(SETUP_FIELDS), 'Sections')
  const source = { ...(raw.sections as Record<string, unknown>) }
  if (raw.schemaVersion === 1) {
    const old = source.responsibilities as Record<string, unknown>
    if (!old || Object.hasOwn(old, 'followUp')) throw new SetupError('Matrice ancienne invalide.')
    source.responsibilities = { ...old, followUp: { value: '', status: 'unknown' } }
  }
  const sections = Object.fromEntries(Object.keys(SETUP_FIELDS).map(key => [key, validateSection(key as SetupSection, source[key])])) as Setup['sections']
  exact(raw.notes, Object.keys(SETUP_FIELDS), 'Notes')
  if (Object.values(raw.notes).some(n => typeof n !== 'string' || n.length > 600)) throw new SetupError('Note trop longue.')
  exact(raw.journey, ['mode', 'step', 'visited'], 'Progression')
  const j = raw.journey
  if (!['', 'self', 'assisted'].includes(String(j.mode)) || !STEPS.includes(j.step as SetupStep) || !Array.isArray(j.visited) || j.visited.length > STEPS.length || j.visited.some(k => !STEPS.includes(k)) || new Set(j.visited).size !== j.visited.length) throw new SetupError('Progression invalide.')
  return { schemaVersion: 2, version: Number(raw.version), sections, notes: raw.notes as Setup['notes'], journey: { mode: j.mode as Setup['journey']['mode'], step: j.step as SetupStep, visited: j.visited as SetupStep[] } }
}

/** Patch atomique d'un bloc, jamais une écriture issue d'une ancienne version. */
export function patchSetup(current: Setup | undefined, patch: unknown): Setup {
  const before = current ? validateSetup(current) : emptySetup()
  exact(patch, ['section', 'data', 'note', 'expectedVersion'], 'Enregistrement')
  if (patch.expectedVersion !== before.version) throw new SetupError('Cette configuration a changé sur un autre écran. Rechargez avant d’enregistrer vos modifications.')
  if (patch.section === 'journey') return validateSetup({ ...before, version: before.version + 1, journey: patch.data })
  const section = patch.section as SetupSection
  if (!Object.hasOwn(SETUP_FIELDS, section) || typeof patch.note !== 'string' || patch.note.length > 600) throw new SetupError('Section ou note invalide.')
  // Ancien éditeur D : omet la nouvelle ligne, conserve son état actuel sans l'autoriser.
  const data = section === 'responsibilities' && patch.data && typeof patch.data === 'object' && !Array.isArray(patch.data) && !Object.hasOwn(patch.data, 'followUp')
    ? { ...patch.data, followUp: before.sections.responsibilities.followUp } : patch.data
  return validateSetup({ ...before, version: before.version + 1, sections: { ...before.sections, [section]: data }, notes: { ...before.notes, [section]: patch.note } })
}
