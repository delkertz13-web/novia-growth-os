/** Parcours D sur la configuration P3 persistée ; aucun état d'activation côté interface. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useBeforeUnload, useBlocker, useNavigate, useParams } from 'react-router-dom'
import { COMMUNICATION_CAPABILITY } from '../../config/requirements'
import { equalConfiguration } from '../../config/equality'
import { COMMUNICATIONS, DOMAINS, emptySetup, SETUP_FIELDS, STEPS, type SetupField, type SetupSection, type SetupValue } from '../../config/setup'
import type { Field } from '../../config/schema'
import { fmt, Sheet } from '../../ui/common'
import { pilotApi, type Onboarding } from '../client'
import type { ProfileSection } from '../onboarding'
import { pilotSession } from '../session'
import { setupSummary, STEP_LABELS } from '../setupView'
import { DirtyContext, FactEditor, ProfileEditor } from './Preparation'
import { ActionMsg, isOwner, Loading, OwnerOnly, PilotPage, StatusPicker, useAction, useLoad } from './kit'
import './setup.css'

export function Setup() {
  const { step: requested } = useParams()
  const navigate = useNavigate()
  const { data, error, reload } = useLoad(pilotApi.onboarding)
  const [dirtyParts, setDirty] = useState<Record<string, boolean>>({})
  const reportDirty = useCallback((id: string, value: boolean) => setDirty(old => old[id] === value ? old : { ...old, [id]: value }), [])
  const dirty = Object.values(dirtyParts).some(Boolean)
  const blocker = useBlocker(dirty)
  useBeforeUnload(useCallback((event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = '' } }, [dirty]))
  const progress = useAction()
  const [retry, setRetry] = useState(0)
  const setup = data?.profile.setup ?? emptySetup()
  const step = STEPS.find(s => s === requested) ?? setup.journey.step
  const index = STEPS.indexOf(step)
  const shortLabels = ['Départ', 'Établissement', 'Prestations', 'Horaires', 'Agenda', 'Responsabilités', 'Communications', 'Domaines', 'Réputation', 'Parrainage', 'Campagnes', 'Messages et FAQ', 'Clientes', 'Synthèse']
  const autoSave = useRef(false)
  // La progression garde la dernière étape consultée, sans modifier aucun niveau de preuve.
  useEffect(() => {
    if (!data || !isOwner() || setup.journey.step === step || autoSave.current) return
    autoSave.current = true
    void progress.run(async () => {
      await pilotApi.saveSetup(setup.version, 'journey', { ...setup.journey, step, visited: [...new Set([...setup.journey.visited, step])] })
      await reload()
    }, 'Étape de reprise enregistrée.').finally(() => { autoSave.current = false })
  }, [step, data?.profile.setup?.version, retry])
  if (!data) return <PilotPage title="Configurer mon établissement"><Loading error={error} /><button className="btn btn--ghost" onClick={reload}>Réessayer</button></PilotPage>
  const syncPending = isOwner() && setup.journey.step !== step
  const ownerMode = setup.journey.mode === 'assisted'
  const move = (i: number) => navigate(`/pro/configuration/${STEPS[i]}`)
  const form = (section: SetupSection) => <SetupEditor key={section} section={section} data={data} reportDirty={reportDirty} onSaved={reload} assisted={ownerMode} />
  const profiles = (...sections: ProfileSection[]) => sections.map(section => <ProfileEditor key={section} section={section} data={data} onSaved={reload} />)
  const links = (items: [string, string][]) => <div className="d-links">{items.map(([to, label]) => <Link className="btn btn--ghost" key={to} to={to}>{label}</Link>)}</div>
  const summary = setupSummary(data.profile, data.engineProfile, data.facts, data.settings)
  let content
  switch (step) {
    case 'depart': content = <>
      <p>Un seul profil pour deux façons de préparer votre établissement. Vous pouvez quitter puis reprendre les informations enregistrées.</p>
      <div className="d-modes">{[['self', 'Je configure mon établissement', 'Un parcours guidé pour la professionnelle propriétaire du compte.'], ['assisted', 'Configuration accompagnée NOVIA', 'L’administrateur habilité sur cet établissement saisit et vérifie avec vous.']].map(([value, title, hint]) => <button key={value} className="d-mode" aria-pressed={setup.journey.mode === value} disabled={!isOwner() || progress.busy} onClick={() => progress.run(async () => { await pilotApi.saveSetup(setup.version, 'journey', { ...setup.journey, mode: value, visited: [...new Set([...setup.journey.visited, 'depart'])] }); await reload() })}><strong>{title}</strong><span>{hint}</span></button>)}</div>
      <p className="pl-msg">Objectif de conception : moins de 30 minutes pour une configuration standard, hors intégrations et vérifications externes. Cette durée n’a pas été mesurée.</p>
      <p className="pl-msg">Le mode accompagné ne donne aucun droit sur un autre établissement. Seul un compte habilité à administrer cet établissement peut enregistrer ou approuver sa configuration.</p>
    </>; break
    case 'etablissement': content = <>{profiles('identity')}{form('business')}</>; break
    case 'prestations': content = <>{profiles('services', 'cancellation')}<FactEditor item={{ key: 'noshow.consequences', label: 'Politique d’absence', hint: 'Conditions à expliquer aux clientes, sans inventer de règle' }} data={data} onSaved={reload} /></>; break
    case 'horaires': content = <>{profiles('hours', 'booking')}</>; break
    case 'agenda': content = <>{profiles('schedule')}<p className="pl-msg">Choisir NOVIA demande de confirmer la transition et de maintenir un seul agenda de référence. Aucun rendez-vous n’est transféré automatiquement. Un export ancien ou une copie manuelle ne prouve pas une disponibilité réelle.</p></>; break
    case 'responsabilites': content = <><p>Pour chaque communication, indiquez qui en est responsable aujourd’hui. À vérifier, estimé, prestataire externe, professionnelle ou désactivé : NOVIA ne prend pas l’initiative de la communication concernée.</p>{form('responsibilities')}</>; break
    case 'communications': content = <>{profiles('rules')}{form('communications')}<p className="pl-msg">La plage horaire ci-dessus est appliquée par les mécanismes existants. Jours autorisés, quota partagé et situations supplémentaires ci-dessous restent préparatoires pour E2. Les exclusions sensibles et le contrôle humain existants restent appliqués.</p></>; break
    case 'domaines': content = <>{form('domains')}<DomainCards data={data} /></>; break
    case 'reputation': content = <><p>Aucune connexion Google. Aucun classement promis. Sans fiche, vous pouvez préparer des témoignages internes ou demander un accompagnement à la création, sous réserve d’éligibilité.</p><p className="pl-msg">Interdits : filtrage des demandes selon la satisfaction, faux avis, avis écrits au nom d’une cliente et récompenses conditionnées à un avis. Les réponses aux avis exigent une validation humaine.</p>{form('reputation')}</>; break
    case 'parrainage': content = <><p>Préparer le futur programme, sans invitation, récompense ni paiement déclenché. La prestation doit être effectuée ; les avis Google restent indépendants.</p>{form('referral')}</>; break
    case 'campagnes': content = <><p>Préférences pour le futur Lot E7, sans campagne active. Une participation ou récompense ne dépend jamais d’un avis Google. Le consentement marketing est distinct et facultatif.</p>{form('campaigns')}</>; break
    case 'connaissances': content = <><p>Réutilisez vos textes et réponses approuvés : prestation, tarifs, horaires, adresse, accès, annulation et questions fréquentes. Une réponse inconnue conduit à une clarification ou à une reprise humaine.</p><p>{data.templates.filter(t => t.status === 'APPROVED').length} textes et {data.faq.filter(f => f.status === 'APPROVED').length} réponses approuvés. Un brouillon n’autorise pas une réponse automatique.</p>{links([['/pro/pilote/messages', 'Rédiger et approuver les messages'], ['/pro/pilote/faq', 'Configurer les réponses aux questions']])}<p className="pl-msg">Votre étape de reprise est enregistrée. Ces mêmes connaissances pourront servir aux assistants futurs ; aucune téléphonie n’est connectée.</p></>; break
    case 'clientes': content = <>{profiles('consent')}<p>Importer une cliente ne crée aucun consentement marketing. Un STOP existant reste prioritaire. L’import conserve aperçu, correspondance des colonnes, validation, doublons, erreurs, provenance et confirmation avant écriture.</p>{links([['/pro/pilote/import', 'Ouvrir l’import CSV avec aperçu'], ['/pro/pilote/saisie', 'Saisir une information avec sa provenance']])}<FactEditor item={{ key: 'clients.marketingConsent', label: 'État des preuves de consentement marketing', hint: 'Les consentements individuels ne sont jamais déduits de cette note.' }} data={data} onSaved={reload} /></>; break
    case 'synthese': content = <><section className="pl-card"><h2>{summary.recorded ? 'Configuration enregistrée' : 'Configuration à renseigner'}</h2><p>Enregistrer ne signifie pas activer. Plafond actuel : prêt pour observation sans envoi. Les intégrations et autorisations réelles restent à qualifier ; une validation humaine reste nécessaire.</p>{summary.missing.length ? <><h3>Informations à vérifier</h3><ul>{summary.missing.map((m, i) => <li key={i}>{m}</li>)}</ul></> : <p>Les informations principales sont vérifiées. Cela n’active aucun module.</p>}</section><h2>Préparation par capacité</h2>{summary.capabilities.map(c => <section key={c.id} className="pl-card"><h3>{c.title}</h3><strong>{c.level === 'READY_FOR_SHADOW' ? 'Préconditions réunies pour observation' : c.level === 'NOT_CONFIGURED' ? 'Non disponible dans ce pilote' : 'Configuration incomplète'}</strong>{c.disabled && <p>Automatisation désactivée : ce parcours ne la réactive pas.</p>}<ul>{c.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul></section>)}<DomainCards data={data} /><p>Aucune activation réelle automatique à la fin de ce parcours.</p>{links([['/pro/configuration/etablissement', 'Modifier la configuration'], ['/pro/pilote/shadow', 'Consulter les décisions en observation']])}</>; break
  }
  return <PilotPage title={STEP_LABELS[index]} eyebrow={ownerMode ? 'Configuration accompagnée NOVIA' : 'Configuration de mon établissement'} back="/pro/novia" navigation={false}>
    <div className="d-progress"><label htmlFor="d-progress">Étape {index + 1} sur {STEPS.length} · progression du parcours, pas un score de préparation</label><progress id="d-progress" value={index + 1} max={STEPS.length} /><select aria-label="Aller à une étape" value={step} onChange={e => navigate(`/pro/configuration/${e.target.value}`)}>{STEPS.map((s, i) => <option key={s} value={s}>{i + 1}. {shortLabels[i]}</option>)}</select></div>
    {!isOwner() && <OwnerOnly />}
    {error && <p className="pl-msg pl-msg--error" role="alert">{error} <button className="btn btn--ghost" onClick={reload}>Réessayer</button></p>}
    <ActionMsg msg={progress.msg} />
    {syncPending ? <><p role="status">Enregistrement de l’étape de reprise…</p><button className="btn btn--ghost" disabled={progress.busy} onClick={async () => { await reload(); setRetry(n => n + 1) }}>Réessayer la reprise</button></> : <DirtyContext.Provider value={reportDirty}><div className="d-step">{content}</div></DirtyContext.Provider>}
    {data.profileMeta && <p className="pl-msg">Dernier enregistrement du profil : {fmt.date(data.profileMeta.updatedAt, { dateStyle: 'short', timeStyle: 'short' })}. Les notes de source sont déclarées, aucune vérification externe n’est présumée.</p>}
    {dirty && <p className="pl-msg" role="status">Des modifications ne sont pas enregistrées. Utilisez le bouton du bloc avant de continuer.</p>}
    <nav className="d-actions" aria-label="Parcours de configuration"><button className="btn btn--ghost" disabled={index === 0 || progress.busy} onClick={() => move(index - 1)}>Étape précédente</button><button className="btn btn--primary" disabled={index === STEPS.length - 1 || progress.busy || syncPending} onClick={() => move(index + 1)}>Étape suivante</button></nav>
    <Sheet open={blocker.state === 'blocked'} onClose={() => blocker.state === 'blocked' && blocker.reset()} label="Modifications non enregistrées"><h2>Quitter ce bloc sans enregistrer ?</h2><p>Vos dernières modifications locales seront abandonnées. Les informations déjà enregistrées sont conservées.</p><button className="btn btn--primary" onClick={() => blocker.state === 'blocked' && blocker.reset()}>Rester et enregistrer</button><button className="btn btn--ghost" onClick={() => blocker.state === 'blocked' && blocker.proceed()}>Quitter sans enregistrer</button></Sheet>
  </PilotPage>
}

function DomainCards({ data }: { data: Onboarding }) {
  const s = setupSummary(data.profile, data.engineProfile, data.facts, data.settings)
  return <div className="d-domains">{s.domains.map(d => <section className="pl-card" key={d.id}><h3>{DOMAINS.find(x => x[0] === d.id)?.[1]} · {d.id === 'smartfill' ? 'SmartFill' : d.id.charAt(0).toUpperCase() + d.id.slice(1)}</h3><dl><dt>Souhait</dt><dd>{d.wished}</dd><dt>Configuration</dt><dd>{d.configured}</dd><dt>Disponibilité technique</dt><dd>{d.available}</dd><dt>Simulation / observation</dt><dd>{d.simulation}</dd><dt>Intégrations</dt><dd>{d.integration}</dd><dt>Encore à développer</dt><dd>{d.missing}</dd></dl></section>)}</div>
}

function SetupEditor({ section, data, reportDirty, onSaved, assisted }: { section: SetupSection; data: Onboarding; reportDirty: (id: string, dirty: boolean) => void; onSaved: () => Promise<unknown>; assisted: boolean }) {
  const config = data.profile.setup ?? emptySetup()
  const [values, setValues] = useState(config.sections[section])
  const [note, setNote] = useState(config.notes[section] ?? '')
  const [expectedVersion, setVersion] = useState(config.version)
  const a = useAction()
  const ro = !isOwner()
  const dirty = !equalConfiguration(values, config.sections[section]) || note !== (config.notes[section] ?? '')
  useEffect(() => { reportDirty(section, dirty); return () => reportDirty(section, false) }, [section, dirty, reportDirty])
  const set = (key: string, patch: Partial<Field<SetupValue>>) => setValues(old => ({ ...old, [key]: { ...old[key], ...patch, ...(Object.hasOwn(patch, 'value') && old[key].status === 'verified' ? { status: 'estimated' as const } : {}) } }))
  const fields = SETUP_FIELDS[section].filter(f => section !== 'reputation' || !['profileUrl', 'reviewUrl', 'verification', 'reviewCount', 'rating', 'referenceDate', 'referenceSource'].includes(f.key) || values.route.value === 'has' || values.route.value === 'create' || values[f.key].value !== '' && values[f.key].value !== null)
  const controlled = new Set(Object.values(COMMUNICATION_CAPABILITY))
  const render = (spec: SetupField) => <SetupInput key={spec.key} spec={spec} value={values[spec.key]} disabled={ro || a.busy} onValue={value => set(spec.key, { value })} onStatus={status => set(spec.key, { status })} hint={section === 'responsibilities' ? controlled.has(spec.key as typeof COMMUNICATIONS[number][0]) ? 'Garde appliquée aux capacités existantes : seule NOVIA vérifiée peut prendre cette initiative.' : 'Responsabilité enregistrée pour un parcours futur ; aucun nouveau message n’est développé.' : spec.hint} />
  return <section className="pl-card d-editor"><p className="pl-msg">{section === 'responsibilities' ? 'Responsabilités vérifiées avant les communications existantes ; les lignes futures restent préparatoires.' : section === 'domains' ? 'Choisir un domaine enregistre un souhait. Cela n’active ni module ni automatisation.' : 'Préférences préparatoires enregistrées pour les futurs parcours. Elles ne changent pas les règles actuelles.'} Les champs requis peuvent rester inconnus dans un brouillon ; une estimation n’est jamais vérifiée automatiquement.</p>
    {section === 'responsibilities' ? <>{fields.filter(f => controlled.has(f.key as typeof COMMUNICATIONS[number][0])).map(render)}<details><summary>Autres responsabilités à préparer</summary>{fields.filter(f => !controlled.has(f.key as typeof COMMUNICATIONS[number][0])).map(render)}</details></> : fields.map(render)}
    <label className="pl-label">{assisted ? 'Note de vérification avec la professionnelle' : 'Source ou note (facultative)'}<textarea value={note} maxLength={600} disabled={ro || a.busy} onChange={e => setNote(e.target.value)} /></label>
    <button className="btn btn--primary" disabled={ro || a.busy || !dirty} onClick={() => a.run(async () => { await pilotApi.saveSetup(expectedVersion, section, values, note); setVersion(expectedVersion + 1); await pilotSession()?.sync(); await onSaved() }, 'Bloc enregistré. Aucun module activé.').then(ok => { if (!ok) void onSaved() })}>Enregistrer ce bloc</button>
    <ActionMsg msg={a.msg} />
    {expectedVersion !== config.version && <p className="pl-msg">Le profil a changé depuis l’ouverture de ce bloc. Vos saisies locales sont conservées ; une écriture périmée sera refusée. Quittez puis rouvrez le bloc pour reprendre la dernière version.</p>}
  </section>
}

function SetupInput({ spec, value, disabled, onValue, onStatus, hint }: { spec: SetupField; value: Field<SetupValue>; disabled: boolean; onValue: (v: SetupValue) => void; onStatus: (s: 'unknown' | 'estimated' | 'verified') => void; hint?: string }) {
  const choices = spec.kind === 'flag' ? [['true', 'Oui'], ['false', 'Non']] : spec.choices
  return <div className="d-field"><label className="pl-label"><span>{spec.label} <small>{spec.required ? 'Requis pour préparer' : 'Facultatif'}</small></span>
    {choices ? <select aria-label={spec.label} value={value.value === null ? '' : String(value.value)} disabled={disabled} onChange={e => onValue(spec.kind === 'flag' ? e.target.value === '' ? null : e.target.value === 'true' : e.target.value)}><option value="">À vérifier / inconnu</option>{choices.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
      : spec.kind === 'long' ? <textarea value={String(value.value ?? '')} disabled={disabled} maxLength={2000} onChange={e => onValue(e.target.value)} />
        : <input type={spec.kind === 'number' ? 'number' : 'text'} value={value.value === null ? '' : String(value.value)} min={spec.min} max={spec.max} step={spec.kind === 'number' ? ['rating', 'amount'].includes(spec.key) ? '0.01' : '1' : undefined} disabled={disabled} maxLength={500} onChange={e => onValue(spec.kind === 'number' ? e.target.value === '' ? null : Number(e.target.value) : e.target.value)} />}
  </label>{choices?.some(c => c[0] === String(value.value) && c[1].length > 48) && <p className="pl-msg">Choix affiché : {choices.find(c => c[0] === String(value.value))?.[1]}</p>}{hint && <p className="pl-msg">{hint}</p>}<StatusPicker label={spec.label} value={value.status === 'verified' || value.status === 'estimated' ? value.status : 'unknown'} disabled={disabled} onChange={onStatus} /></div>
}
