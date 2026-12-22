import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { formatEUR } from '../../core/revenue'
import { formatIn } from '../../core/time'
import { createSalesSession, type SalesAction } from './session'
import './sales.css'

const steps = ['Votre croissance', 'Une annulation, avant / après', 'Absence et créneau libéré', 'Une cliente dit STOP', 'Comprendre les montants', 'Le téléphone, en option', 'La vision complète']
const domains = [
  ['Acquire', 'Attirer et convertir', 'Réservation et réponses simples dans cette démo ; parcours prospect développé dans l’espace pilote local, sans collecte ni envoi réel.'],
  ['Recovery', 'Récupérer les rendez-vous perdus', 'Moteur local testé pour annulations et absences ; messages réels non connectés.'],
  ['SmartFill', 'Remplir les créneaux', 'Sélection contrôlée et réservation simulée ; automatisation réelle à développer.'],
  ['Retention', 'Satisfaire et fidéliser', 'Retour conseillé présent ; satisfaction, fidélisation et réactivation complètes à développer.'],
  ['Reputation', 'Développer une réputation authentique', 'À développer : avis et témoignages autorisés, avec ou sans fiche Google.'],
  ['Referral', 'Encourager les recommandations', 'À développer : parrainage, récompenses et attribution après prestation.'],
  ['Campaigns', 'Animer les temps forts', 'À développer : jeux-concours, anniversaires et campagnes, consentement distinct.'],
  ['Voice', 'Répondre au téléphone', 'Option transversale simulée : aucun appel réel ni téléphonie connectée.'],
]

export function SalesPresentation() {
  const [session] = useState(createSalesSession)
  const { state, completed, results } = useSyncExternalStore(session.subscribe, session.snapshot)
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const resetBox = useRef<HTMLDivElement>(null)
  const resetButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { title.current?.focus(); window.scrollTo({ top: 0 }) }, [step])
  useEffect(() => { if (confirmReset) resetBox.current?.focus() }, [confirmReset])
  const done = (a: SalesAction) => completed.includes(a)
  const action = async (id: SalesAction) => {
    setBusy(true)
    setError('')
    try { await session.execute(id) } catch (e) { setError(e instanceof Error ? e.message : 'Action impossible.') }
    finally { setBusy(false) }
  }
  const button = (id: SalesAction, text: string, ready = true) => (
    <button className="btn btn--primary" aria-label={text} disabled={busy || done(id) || !ready} onClick={() => action(id)}>
      {done(id) ? '✓ ' : ''}{text}
    </button>
  )
  const cancellation = state.runs.find(r => r.id === 'run-seed-w03-c11')!
  const stoppedRun = state.runs.find(r => r.id === 'run-seed-w04-c13')!
  const customer = state.customers.find(c => c.id === 'c13')!
  const thread = state.conversations.find(c => c.id === 'conv-c13')!
  const stop = customer.consents.find(c => c.source === 'inbound_stop')
  const totals = session.novia.pro.revenueAttribution().totals
  const reserved = state.appointments.find(a => a.id === results.recoveredId)
  const sf = state.opportunities.find(o => o.id === 'o-sf-slot')!
  const funnel = session.novia.pro.previewSmartFill('o-sf-slot')
  const when = (at: string) => formatIn(new Date(at), session.novia.timeZone, { hour: '2-digit', minute: '2-digit' })
  const restart = () => {
    session.reset()
    setConfirmReset(false)
    setError('')
    setStep(0)
    title.current?.focus()
  }
  const cancelReset = () => { setConfirmReset(false); resetButton.current?.focus() }

  return (
    <main className="sales" aria-label="Présentation commerciale NOVIA">
      <header className="sales-head">
        <div><span className="eyebrow">Présenter NOVIA</span><p>Parcours prévu pour 10 à 15 minutes · durée non mesurée avec une prospecte</p></div>
        <Link className="btn btn--ghost" to="/pro">Quitter la présentation</Link>
      </header>
      <p className="sales-notice">Établissement et données entièrement fictifs. Aucun message, appel ou paiement réel. Vos essais dans la démo historique sont conservés.</p>
      <div className="sales-progress" aria-label="Progression de la présentation">
        <progress value={step + 1} max={steps.length} aria-label={`Étape ${step + 1} sur ${steps.length}`} />
        <span>Étape {step + 1} sur {steps.length}</span>
      </div>
      <h1 className="display" ref={title} tabIndex={-1}>{steps[step]}</h1>

      {step === 0 && <section className="sales-card">
        <h2>Un système de croissance pour votre établissement</h2>
        <p>Attirer de nouvelles clientes, convertir les demandes, fidéliser et développer votre réputation, avec vos règles et votre contrôle.</p>
        <p>Pour cette présentation, nous visitons NOVIA Nails, l’établissement fictif de Léa. La date de référence reste le 19 novembre 2026 à 15h10.</p>
        <p>Vous allez jouer une annulation, une absence et une opposition STOP. Les résultats suivent les règles NOVIA actuellement testées. Les domaines futurs seront annoncés comme tels.</p>
        <p><strong>Agenda existant ou agenda NOVIA qualifié :</strong> une seule source doit faire foi. Planity n’est pas connecté dans cette démo ; sa disponibilité n’est jamais inventée.</p>
      </section>}

      {step === 1 && <>
        <div className="sales-grid">
          <section className="sales-card"><span className="eyebrow">Avant · situation fictive</span><h2>Une annulation, un créneau inexploité</h2>
            <p>Manon a annulé son remplissage. Le vendredi 20 novembre à 15h30 reste libre dans ce scénario. Sa prestation de 45 € n’est ni réservée ni payée.</p>
            <strong className="sales-amount">45 € potentiels</strong><p>Sans nouvelle action dans cette comparaison, aucun nouveau rendez-vous ne remplace sa demande.</p>
          </section>
          <section className="sales-card" aria-live="polite"><span className="eyebrow">Après · scénario simulé</span><h2>Proposer, contrôler, suivre</h2>
            <p>{!done('propose') ? 'NOVIA a identifié une opportunité de récupération. Jouez la proposition fictive.' : cancellation.state === 'paused' ? 'La professionnelle a la main : le suivi est en pause.' : reserved ? `Manon a repris rendez-vous : ${formatEUR(reserved.price)} réservés, aucun paiement confirmé.` : 'La proposition est consignée. La professionnelle peut reprendre le contrôle avant la réservation.'}</p>
            <ol className="sales-actions">
              <li>{button('propose', 'Simuler la proposition de récupération')}</li>
              <li>{button('takeover', 'Reprendre la main', done('propose'))}</li>
              <li>{button('release', 'Rendre la main à NOVIA', done('takeover'))}</li>
              <li>{button('recover', 'Simuler la nouvelle réservation de Manon', done('release'))}</li>
            </ol>
            <p data-testid="sales-cancellation-state">Suivi : {cancellation.state === 'completed' ? 'récupération réussie' : cancellation.state === 'paused' ? 'en pause humaine' : 'en cours'} · {cancellation.messagesSent} message(s) fictif(s) consigné(s).</p>
            {reserved && <p>Le nouveau rendez-vous est distinct du créneau libéré : récupérer Manon ne signifie pas avoir automatiquement rempli vendredi 15h30.</p>}
          </section>
        </div>
        <details className="sales-card"><summary>Voir les décisions réellement enregistrées</summary><ul>{cancellation.actions.map((a, i) => <li key={i}>{when(a.at)} · {a.label}</li>)}</ul></details>
      </>}

      {step === 2 && <div className="sales-grid">
        <section className="sales-card"><h2>Proposer le créneau libre</h2><p>La sélection tient compte du consentement, de l’opposition et du contrôle humain. L’acceptation d’une cliente est simulée ; ce service n’est pas autonome en production.</p>
          <p>Louise : opposition · Anaïs : sans consentement marketing · Mila : main humaine. Ces trois clientes sont écartées.</p>
          {button('smartfill', 'Simuler le remplissage du créneau')}
          <p data-testid="sales-smartfill-state">{sf.status === 'won' ? 'Emma a réservé le créneau (fictif), sans paiement confirmé.' : `${funnel?.contactable.length ?? 0} cliente(s) contactable(s) dans le scénario.`}</p>
        </section>
        <section className="sales-card"><h2>Une absence attestée par la professionnelle</h2><p>Julie n’est pas venue. La présence n’est jamais déduite automatiquement de l’heure. Ce bouton joue l’absence, son suivi et une nouvelle réservation fictive selon vos règles.</p>
          <p>Remplissez d’abord le créneau avec Emma, puis jouez cette scène. Les deux réservations partagent le même agenda et ne doivent pas se chevaucher.</p>
          {button('absence', 'Jouer l’absence puis sa récupération', done('smartfill'))}
          {results.absenceId && <p role="status">Julie a réservé à nouveau. Ce résultat reste réservé, pas confirmé financièrement.</p>}
        </section>
      </div>}

      {step === 3 && <>
        <section className="sales-card"><h2>Océane écrit « STOP »</h2><p>NOVIA traite ce message synthétique comme un message entrant. L’opposition est conservée dans son registre ; elle ne disparaît ni avec une réponse de service ni avec une nouvelle réservation.</p>
          <div className="sales-actions">
            {button('stop', 'Recevoir un STOP synthétique')}
            {button('checkStop', 'Vérifier le blocage et le retour de la main humaine', done('stop'))}
            {button('service', 'Simuler une question de service d’Océane', done('checkStop'))}
            {button('booking', 'Simuler une réservation demandée par Océane', done('service'))}
          </div>
          <dl className="sales-facts" data-testid="sales-stop-facts">
            <dt>Demande reçue</dt><dd>{stop ? 'STOP reçu et enregistré' : 'Aucun STOP reçu dans cette session'}</dd>
            <dt>Messages promotionnels</dt><dd>{session.canInitiate() ? 'Encore autorisés avant opposition' : 'Bloqués par opposition'}</dd>
            <dt>Consentement de service</dt><dd>{customer.consent.transactional ? 'Conservé pour les communications de service autorisées' : 'Non accordé'}</dd>
            <dt>Suivi automatique</dt><dd>{stoppedRun.state === 'stopped' ? 'Arrêté après opposition' : 'Pas encore vérifié après STOP'}</dd>
            <dt>Vérification des relances</dt><dd>{results.stopCheck ? `${results.stopCheck.after - results.stopCheck.before} nouveau message automatique après les deux tentatives` : 'À jouer'}</dd>
          </dl>
          {stop && <p>Le registre porte une opposition marketing issue du STOP entrant. L’accord historique n’est pas effacé : l’opposition bloque les sollicitations.</p>}
          {results.serviceKind && <p role="status">NOVIA a {results.serviceKind === 'faq' ? 'répondu à sa question avec un texte approuvé' : 'transmis sa demande à la professionnelle'}. L’opposition reste active.</p>}
          {results.requestedId && <p role="status">Sa réservation volontaire a reçu une confirmation de service fictive. Aucune réinscription marketing et aucune relance commerciale.</p>}
        </section>
        <details className="sales-card"><summary>Conversation, consentement et audit</summary>
          <h3>Messages réellement présents dans la conversation</h3><ul>{thread.messages.map(m => <li key={m.id}><strong>{m.from === 'client' ? 'Océane' : m.from === 'novia' ? 'NOVIA' : 'La professionnelle'}</strong> · {m.body}</li>)}</ul>
          <h3>Registre</h3><ul>{customer.consents.map(c => <li key={c.id}>{when(c.at)} · {c.purpose === 'marketing' ? 'Marketing' : 'Service'} · {c.state === 'opposed' ? 'Opposition' : c.state === 'granted' ? 'Accord historique' : 'Retrait'}{c.source === 'inbound_stop' && ' · message STOP entrant synthétique'}</li>)}</ul>
          <h3>Décisions du moteur</h3><ul>{state.journal.filter(j => j.customerId === 'c13').map((j, i) => <li key={i}>{when(j.at)} · {j.label}</li>)}</ul>
          <h3>Trace du suivi arrêté</h3><ul>{stoppedRun.actions.map((a, i) => <li key={i}>{when(a.at)} · {a.label}</li>)}</ul>
          <h3>Messages automatiques de service</h3><ul>{state.messages.filter(m => m.customerId === 'c13').map(m => <li key={m.id}>{m.body} · {m.status === 'simulated' ? 'Simulé, non envoyé' : m.status}</li>)}</ul>
        </details>
      </>}

      {step === 4 && <>
        <div className="sales-grid sales-grid--three">
          {(['potential', 'booked', 'confirmed'] as const).map((level, i) => <section className="sales-card" key={level}>
            <h2>{['Potentiel', 'Réservé', 'Confirmé'][i]}</h2><strong className="sales-amount" data-testid={`sales-${level}`}>{formatEUR(totals[level])}</strong>
            <p>{['Opportunités encore ouvertes, sans réservation ni paiement.', 'Rendez-vous réservés ou prestations sans preuve de paiement.', 'Prestation attestée et preuve de paiement fictive déjà enregistrée.'][i]}</p>
            <p>Au départ du scénario : {formatEUR(session.beforeRevenue[level])}.</p>
          </section>)}
        </div>
        <p className="sales-notice">Ces montants concernent tout le jeu fictif, pas seulement la journée. Ils ne s’additionnent pas. Une nouvelle réservation n’est jamais automatiquement du revenu confirmé. L’attribution n’est pas une preuve de causalité.</p>
      </>}

      {step === 5 && <section className="sales-card"><h2>Voice, option téléphonique future</h2><p>Le scénario local transforme un appel scripté en rendez-vous. Aucune téléphonie réelle n’est connectée.</p>
        {button('voice', 'Simuler un seul appel et sa réservation')}
        <p data-testid="sales-voice-state">{state.calls.length - session.initial.calls.length} appel(s) ajouté(s) par cette scène ; {state.appointments.filter(a => a.customerId === state.customers.find(c => c.firstName === 'Margaux')?.id).length} rendez-vous pour Margaux.</p>
        {done('voice') && <p>Margaux a réservé. Aucun appel ni SMS réel n’a été émis.</p>}
      </section>}

      {step === 6 && <>
        <p>Huit domaines autour des mêmes règles, données, consentements et indicateurs. Les noms anglais sont des noms de travail.</p>
        <div className="sales-grid">{domains.map(([name, label, detail]) => <section className="sales-card" key={name}><span className="eyebrow">{name}</span><h2>{label}</h2><p>{detail}</p></section>)}</div>
        <p className="sales-notice">Reputation, Referral et Campaigns ne sont pas opérationnels. Les modules futurs ne sont pas joués. Les avis devront être authentiques, sans récompense ni filtrage des demandes selon la satisfaction ; une fiche Google ne sera pas obligatoire.</p>
      </>}

      {error && <p className="sales-error" role="alert">{error}</p>}
      <p role="status" className="sales-status">{busy ? 'NOVIA traite votre action…' : 'Données fictives · aucun envoi réel'}</p>
      <footer className="sales-nav" aria-label="Navigation du parcours commercial">
        <button className="btn btn--ghost" disabled={busy || step === 0} onClick={() => setStep(s => s - 1)}>Étape précédente</button>
        <button className="btn btn--primary" disabled={busy || step === steps.length - 1} onClick={() => setStep(s => s + 1)}>Étape suivante</button>
        <button className="btn btn--ghost" ref={resetButton} disabled={busy} onClick={() => setConfirmReset(true)}>Recommencer le parcours</button>
      </footer>
      {confirmReset && <div className="sales-card sales-reset" role="region" aria-label="Confirmation de remise à zéro" ref={resetBox} tabIndex={-1} onKeyDown={e => { if (e.key === 'Escape') cancelReset() }}>
        <h2>Repartir du début ?</h2><p>Seules les données fictives de cette présentation sont remises à zéro. La démo historique est conservée.</p>
        <div className="sales-actions"><button className="btn btn--primary" onClick={restart}>Oui, recommencer</button><button className="btn btn--ghost" onClick={cancelReset}>Annuler</button></div>
      </div>}
    </main>
  )
}
