import type { ReadStatus } from '../app/readStatus'
import { novia } from '../domain'
import type { Appointment } from '../core/types'
import { agendaEvidence, appointmentEvidence } from './cockpitModel'
import { fmt } from '../ui/common'
import { Link } from 'react-router-dom'

export function ReadState({ state, onRefresh }: { state: ReadStatus; onRefresh?: () => void }) {
  if (state.phase === 'loading') return <div className="c-notice" role="status">Chargement des données de votre établissement…</div>
  if (state.phase === 'refreshing') return <div className="c-notice" role="status">Vérification des dernières données NOVIA… Vos données affichées sont conservées.</div>
  if (state.phase !== 'error') return null
  return <section className="c-notice c-notice--error" role="alert"><strong>Actualisation impossible</strong><p>{state.error} Les dernières données reçues sont conservées. Vérifiez-les avant toute décision.</p>{onRefresh && <button className="btn btn--ghost btn--sm" onClick={onRefresh}>Réessayer l’actualisation</button>}</section>
}

export function RecordEvidence({ appointment }: { appointment?: Appointment }) {
  const e = appointmentEvidence(appointment, novia.execution === 'simulated')
  return <details className="c-evidence"><summary>Origine et fiabilité des données</summary><p><strong>{e.origin}.</strong> {e.detail}</p><p>{e.changedAt ? `Dernier changement enregistré : ${fmt.dayShort(e.changedAt)} à ${fmt.time(e.changedAt)}.` : 'Date de dernière vérification de la source : non renseignée.'}</p></details>
}

export function AgendaContext({ checkedAt }: { checkedAt?: string }) {
  const e = agendaEvidence(novia.profile, novia.execution === 'simulated')
  return <section className="c-agenda" aria-labelledby="c-agenda-title">
    <div><span className="eyebrow">Une seule référence</span><h2 id="c-agenda-title">Agenda de référence : {e.name}</h2><p>{e.freshness}.</p></div>
    <p>{e.observed ? 'NOVIA affiche une copie observée. Une saisie, notification ou un export Planity ne prouve jamais une disponibilité en temps réel.' : !e.known ? 'L’agenda faisant foi doit être confirmé. Aucune synchronisation externe n’est annoncée.' : 'Les rendez-vous NOVIA restent soumis à vos déclarations et à leurs preuves.'}</p>
    {checkedAt && <p>Vérification NOVIA : {fmt.dayShort(checkedAt)} à {fmt.time(checkedAt)}. Cette date ne certifie pas la fraîcheur de Planity.</p>}
    <details><summary>Qui communique avec vos clientes ?</summary><p>Préparation des responsabilités, sans nouvelle activation. Chaque établissement doit éviter les doubles messages.</p>
      <dl className="c-facts"><dt>Rappels</dt><dd>{e.reminders}</dd><dt>Confirmations</dt><dd>Responsable à confirmer séparément</dd><dt>Reports et annulations</dt><dd>Responsable à confirmer séparément</dd><dt>Satisfaction et campagnes</dt><dd>Parcours futurs ; non activés</dd></dl>
      <p>La désactivation détaillée par communication reste à construire dans la configuration de l’établissement et les parcours dédiés.</p><Link className="link-arrow" to="/pro/reglages">Consulter les réglages NOVIA</Link>
    </details>
  </section>
}
