import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { business, customerName, kpiDefinitions, novia, paymentWording, serviceById, readStatus, refreshData, type FeedItem, type Reaction, type TodayItem, type TodayState } from '../domain'
import { appointmentEnd } from '../core/appointmentStatus'
import { formatEUR } from '../core/revenue'
import type { Appointment } from '../core/types'
import { Icon } from '../ui/Icon'
import { useReducedMotion } from '../ui/motion'
import { capitalize, fmt, sameDay, Sheet, useDemoState, useNow } from '../ui/common'
import { OutcomeButtons } from './parts'
import { ReactionLinks, ReactionSteps } from './Reaction'
import { useValidation } from './Validation'
import './cockpit.css'
import { dataChecks, freeSlotReason, recoveryPresentation } from './cockpitModel'
import { AgendaContext, ReadState, RecordEvidence } from './CockpitPanels'

/**
 * Cockpit NOVIA Pro. Lit une vue construite par le domaine (novia.pro.cockpit) et
 * n'agit que par des intentions métier. Quand la professionnelle déclare un statut,
 * la carte reste en place et montre NOVIA réagir, étape par étape, pendant que les
 * compteurs du haut se mettent à jour.
 */
export function Dashboard() {
  const st = useDemoState()
  const now = useNow()
  const view = useMemo(() => novia.pro.cockpit(now), [st, now])
  const data = useSyncExternalStore(readStatus.subscribe, readStatus.get)
  const simulated = novia.execution === 'simulated'
  const checks = dataChecks(novia.profile, st, simulated)
  const reduce = useReducedMotion()
  const [held, setHeld] = useState<{ before: Appointment; reaction: Reaction; leaving?: boolean }[]>([])
  const onReaction = useCallback((reaction: Reaction, before: Appointment) => setHeld(h => [...h.filter(x => x.before.id !== before.id), { before, reaction }]), [])
  const { pick, ui, busy: validating } = useValidation(onReaction)
  const [task, setTask] = useState('')
  const [error, setError] = useState('')
  const lock = useRef(false)
  const [how, setHow] = useState(false)
  const helpRef = useRef<HTMLButtonElement>(null)
  const unavailable = !!task || validating || data.phase !== 'ready'
  const act = async (label: string, work: () => Promise<{ ok: boolean; error?: string }>) => {
    if (lock.current) return
    lock.current = true
    setTask(label)
    setError('')
    try { const r = await work(); if (!r.ok) throw new Error(r.error || 'Action non enregistrée.') }
    catch (e) { setError(e instanceof Error ? e.message : 'Action impossible.') }
    finally { lock.current = false; setTask('') }
  }
  const dismiss = (id: string) => {
    if (reduce) return setHeld(h => h.filter(x => x.before.id !== id))
    setHeld(h => h.map(x => x.before.id === id ? { ...x, leaving: true } : x))
    window.setTimeout(() => setHeld(h => h.filter(x => x.before.id !== id)), 420)
  }
  const actions = [
    ...view.toConfirm.filter(a => !held.some(h => h.before.id === a.id)).map(a => ({ a, h: undefined })),
    ...held.map(h => ({ a: h.before, h })),
  ].sort((x, y) => y.a.start.localeCompare(x.a.start))
  const rev = view.revenue
  const byId = (id: string) => st.customers.find(c => c.id === id)
  const refreshing = () => { void refreshData().catch(() => undefined) }

  return (
    <main className="wrap page ck">
      <header className="ck-head">
        <div><div className="ck-head__date">{capitalize(fmt.dayLong(now))}{simulated && <span> · {fmt.time(now)} (démo)</span>}</div><h1 className="display">Bonjour {business.artistFirstName.value || 'à vous'}</h1></div>
        <Link to="/pro/reglages" className="avatar" aria-label="Réglages">{business.artistFirstName.value?.charAt(0) || 'N'}</Link>
      </header>
      <p className="c-intro">Voici ce qui mérite votre attention. Vous gardez la main sur chaque décision.</p>
      <ReadState state={data} onRefresh={simulated ? undefined : refreshing} />
      {!simulated&&<section className="c-notice" aria-label="Demandes à traiter"><strong>{novia.pro.prospects().filter(p=>p.stage!=='converted'&&p.stage!=='closed').length} demande(s) à traiter</strong><p>Clarifications, propositions et décisions humaines.</p><Link className="btn btn--ghost" to="/pro/demandes">Ouvrir les demandes et prospects</Link></section>}
      {!simulated&&<section className="c-notice" aria-label="Récupérations et créneaux"><strong>Récupérations et créneaux à examiner</strong><p>Valider ou refuser les propositions locales, vérifier l’agenda et suivre les échéances.</p><Link className="btn btn--ghost" to="/pro/recuperations">Ouvrir les récupérations et créneaux</Link></section>}
      {!simulated && <button className="btn btn--ghost btn--sm" disabled={data.phase === 'loading' || data.phase === 'refreshing'} onClick={refreshing}>Actualiser les données NOVIA</button>}
      {checks.length > 0 && <section className="c-notice" aria-label="Données à vérifier"><strong>Données à vérifier</strong><ul>{checks.map(c => <li key={c}>{c}</li>)}</ul><p>Une estimation n’autorise pas une automatisation. <Link to="/pro/reglages">Consulter les réglages</Link></p></section>}
      <nav className="c-priorities" aria-label="Priorités de votre journée">
        <a href="#c-presences"><strong>{view.toConfirm.length}</strong><span>Présences à confirmer</span></a>
        <a href="#c-messages"><strong>{view.needsReply.length}</strong><span>Messages humains</span></a>
        <a href="#c-suivis"><strong>{view.recoveries.active.length}</strong><span>Annulations et absences</span></a>
        <a href="#c-creneaux"><strong>{view.freedSlots.length}</strong><span>Créneaux à examiner</span></a>
      </nav>

      <section className="p-section" aria-labelledby="c-presences">
        <h2 className="p-section__title c-section-title" id="c-presences" tabIndex={-1}>Présences à confirmer <span className="count">{view.toConfirm.length}</span></h2>
        <p className="c-explain">Le rendez-vous est terminé selon l’horaire, mais sa présence reste inconnue. Seule votre déclaration fait foi.</p>
        {actions.length ? <div className="ck-actions">{actions.map(({ a, h }) => <ActionCard key={a.id} a={a} customerName={customerName(byId(a.customerId))} now={now} reaction={h?.reaction} leaving={h?.leaving} disabled={unavailable} onPick={o => pick(a, o)} onDone={() => dismiss(a.id)} />)}</div>
          : <div className="ck-calm"><Icon name="check" size={16} /> Aucune présence à confirmer. Le passage de l’heure ne déclare jamais une absence.</div>}
      </section>

      <section className="p-section" aria-labelledby="c-messages">
        <h2 className="p-section__title c-section-title" id="c-messages" tabIndex={-1}>Messages nécessitant votre réponse <span className="count">{view.needsReply.length}</span></h2>
        {view.needsReply.length ? <div className="ck-replies">{view.needsReply.map(i => <article className="c-decision" key={i.conversation.id}>
          <div className="c-decision-head"><h3>{customerName(i.customer)}</h3><span className="c-status">Réponse humaine nécessaire</span></div>
          <p><strong>Pourquoi :</strong> {i.conversation.needsHumanReason || 'Aucune réponse approuvée ne couvre cette demande.'}</p>
          <blockquote>« {i.last?.body} »</blockquote><p className="c-explain">Origine : message reçu dans la conversation{simulated ? ' fictive' : ''}. Ouvrir la conversation ne vaut pas autorisation marketing ; reprendre la main met les suivis en pause.</p>
          <Link className="btn btn--ghost btn--sm" to={`/pro/messages/${i.conversation.id}`}>Ouvrir la conversation de {i.customer?.firstName || 'la cliente'}</Link>
        </article>)}</div> : <div className="ck-calm">Aucun message en attente d’une réponse humaine.</div>}
      </section>

      <section className="p-section" aria-labelledby="c-suivis">
        <h2 className="p-section__title c-section-title" id="c-suivis" tabIndex={-1}>Annulations et absences à suivre</h2>
        <p className="c-explain">Opportunités de récupération, pas de revenu acquis. Les règles et consentements sont revérifiés avant toute relance.</p>
        <div className="c-decision-grid">{view.recoveries.active.map(run => {
          const c = byId(run.customerId)
          const a = st.appointments.find(a => a.id === run.appointmentId)
          const p = recoveryPresentation(run, c, novia.profile, simulated)
          return <article className="c-decision" key={run.id}><div className="c-decision-head"><h3>{customerName(c)}</h3><span className={`c-status ${p.blocked ? 'c-status--warning' : ''}`}>{p.status}</span></div>
            <p><strong>Proposition :</strong> suivre la possibilité d’un nouveau rendez-vous.</p><p><strong>Pourquoi :</strong> {p.reason}</p><p><strong>Votre accord :</strong> {p.agreement}</p>
            <RecordEvidence appointment={a} />
            <p className="c-explain">Reprendre la main suspend les relances. Rendre la main impose une nouvelle vérification et ne lève jamais STOP.</p>
            <div className="c-action-row"><Link className="btn btn--ghost btn--sm" to={simulated?'/pro/novia':'/pro/recuperations'}>Examiner le suivi de {c?.firstName || 'la cliente'}</Link>
              <button className="btn btn--ghost btn--sm" disabled={unavailable} onClick={() => act('Mise à jour du contrôle humain', () => c?.humanTakeover ? novia.pro.letNoviaHandle(run.customerId) : novia.pro.takeOverConversation(run.customerId))}>{c?.humanTakeover ? 'Rendre la main à NOVIA' : 'Reprendre ce suivi'}</button>
            </div>
          </article>
        })}</div>
        {!view.recoveries.active.length && <div className="ck-calm">Aucune annulation ou absence avec un suivi en cours.</div>}
      </section>

      <section className="p-section" aria-labelledby="c-creneaux">
        <h2 className="p-section__title c-section-title" id="c-creneaux" tabIndex={-1}>Créneaux à examiner pour SmartFill</h2>
        <p className="c-explain">Une possibilité à vérifier avant de la proposer. Sa valeur n’est pas à ajouter une seconde fois au potentiel.</p>
        <div className="c-decision-grid">{view.freedSlots.map(o => <article className="c-decision" key={o.id}><div className="c-decision-head"><h3>{capitalize(fmt.dayShort(o.slotStart!))} · {fmt.time(o.slotStart!)}</h3><span className="c-status">Proposition à examiner</span></div>
          <p>{o.slotDurationMin} min · {formatEUR(o.amount)} potentiels, ni réservés ni encaissés.</p><p><strong>Pourquoi :</strong> {freeSlotReason(st.appointments.find(a => a.id === o.sourceAppointmentId))}</p>
          <p><strong>Votre accord :</strong> vérifiez d’abord l’agenda de référence. Refuser laisse le créneau libre et ne contacte personne.</p>
          <RecordEvidence appointment={st.appointments.find(a => a.id === o.sourceAppointmentId)} />
          <div className="c-action-row"><Link className="btn btn--ghost btn--sm" to={simulated?`/pro/novia?smartfill=${o.id}`:'/pro/recuperations'}>Examiner ce créneau</Link>
            <button className="btn btn--ghost btn--sm" disabled={unavailable} onClick={() => act('Enregistrement de votre choix', () => novia.pro.keepSlotFree(o.id))}>Garder ce créneau libre</button></div>
        </article>)}</div>
        {!view.freedSlots.length && <div className="ck-calm">Aucun créneau à examiner dans les données reçues.</div>}
      </section>
      {task && <p className="c-notice" role="status">{task}…</p>}
      {error && <div className="c-notice c-notice--error" role="alert"><strong>Action non enregistrée</strong><p>{error}</p><button className="btn btn--ghost btn--sm" onClick={() => setError('')}>Fermer le message</button></div>}

      <section className="p-section" aria-labelledby="c-results">
        <div className="p-section__head"><h2 className="p-section__title" id="c-results">Vos résultats, avec leurs preuves</h2><Link to="/pro/revenue" className="link-arrow">Voir les montants</Link></div>
        <section className="ck-panel" aria-label="Montants de la journée"><span className="ck-label">Aujourd’hui uniquement</span>
          <div className="ck-split c-today-values"><span><strong>{formatEUR(rev.todayBooked)}</strong> réservé</span><span><strong>{formatEUR(rev.todayConfirmed)}</strong> confirmé</span></div>
          <p className="c-explain">Réservé : rendez-vous enregistré, pas encaissé. Confirmé : prestation attestée et {simulated ? 'preuve de paiement fictive' : 'paiement déclaré ou preuve enregistrée'}.</p>
          <p className="c-explain">Valeur des rendez-vous du jour : {formatEUR(rev.todayBooked + rev.todayConfirmed)} ; ce total n’est pas un encaissement NOVIA.</p>
          <button ref={helpRef} type="button" className="ck-how" onClick={() => setHow(true)}><Icon name="info" size={15} /> Comment sont calculés ces chiffres ?</button>
        </section>
        <div className="c-period-results"><div><span className="c-period">Tout l’historique des opportunités</span><strong>{formatEUR(rev.toRecover)} potentiels</strong><p>Sans réservation ni preuve de revenu ; chaque rendez-vous perdu est compté une seule fois.</p></div><div><span className="c-period">{fmt.date(now, { month: 'long', year: 'numeric' })}</span><strong>{formatEUR(rev.noviaWonThisMonth)} attribués à NOVIA</strong><p>Réservé + confirmé, dont {formatEUR(rev.noviaConfirmedThisMonth)} confirmé. Une attribution ne prouve pas une causalité.</p></div></div>
        <p className="c-explain">Ces périodes ne sont pas comparées entre elles. {paymentWording.kpiFootnote}</p>
      </section>
      <AgendaContext checkedAt={data.lastCheckedAt} />
      <section className="p-section" aria-labelledby="ck-today"><div className="p-section__head"><h2 className="p-section__title" id="ck-today">Aujourd’hui</h2><Link to="/pro/agenda" className="link-arrow">Ouvrir l’agenda</Link></div><TodayRail items={view.today} now={now} /></section>
      <section className="p-section" aria-label="Activité observée"><Feed items={view.feed} now={now} />{!view.feed.length && <div className="ck-calm">Aucune activité enregistrée pour le moment.</div>}</section>
      <Sheet open={how} onClose={() => setHow(false)} label="Calcul des indicateurs" returnFocusRef={helpRef}><KpiHelp onClose={() => setHow(false)} /></Sheet>
      {ui}
    </main>
  )
}

/* ---------------- Carte d'action ---------------- */

function ActionCard({
  a,
  customerName: who,
  now,
  reaction,
  leaving,
  disabled,
  onPick,
  onDone,
}: {
  a: Appointment
  customerName: string
  now: Date
  reaction?: Reaction
  leaving?: boolean
  disabled?: boolean
  onPick: Parameters<typeof OutcomeButtons>[0]['onPick']
  onDone: () => void
}) {
  const s = serviceById(a.serviceId)
  const [played, setPlayed] = useState(false)
  const doneRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (played) doneRef.current?.focus()
  }, [played])

  return (
    <div className={`ck-collapse ${leaving ? 'is-leaving' : ''}`}>
      <article className={`ck-card ${reaction ? `is-reacting is-${reaction.outcome}` : ''}`}>
        <Link to={`/pro/rdv/${a.id}`} className="ck-card__top">
          <span className="ck-card__time">{fmt.time(a.start)}</span>
          <span className="ck-card__who">
            <strong>{who}</strong>
            <span>
              {s?.name} · {fmt.eur(a.price)}
            </span>
          </span>
          {reaction ? (
            <span className={`ck-state ck-state--${reaction.outcome}`} key={reaction.outcome}>
              {reaction.stateLabel}
            </span>
          ) : (
            <span className="ck-state ck-state--unknown">À confirmer</span>
          )}
        </Link>

        {reaction ? (
          <div className="ck-card__rx">
            <ReactionSteps reaction={reaction} onPlayed={() => setPlayed(true)} />
            <div className={`ck-card__after ${played ? 'is-on' : ''}`}>
              <ReactionLinks reaction={reaction} />
              <button ref={doneRef} type="button" className="btn btn--ghost btn--sm" onClick={onDone}>
                OK
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="ck-card__q">
              Terminé à {fmt.time(appointmentEnd(a))}
              {!sameDay(new Date(a.start), now) ? ` le ${fmt.dayShort(a.start)}` : ''}. Était-elle là ?
            </p>
            <p className="c-explain">À valider par vous : une déclaration peut ouvrir un suivi d’absence ou d’annulation. Sans déclaration, aucun statut de présence n’est inventé.</p>
            <RecordEvidence appointment={a} />
            <OutcomeButtons a={a} now={now} onPick={onPick} disabled={disabled} />
          </>
        )}
      </article>
    </div>
  )
}

/* ---------------- Journée ---------------- */

const stateText: Record<TodayState, string> = {
  done: 'Présente',
  absent: 'Absente',
  cancelled: 'Annulée',
  to_confirm: 'À confirmer',
  in_progress: 'En cours',
  next: 'Prochaine',
  upcoming: '',
}

function TodayRail({ items, now }: { items: TodayItem[]; now: Date }) {
  if (!items.length) return <div className="ck-calm">Aucun rendez-vous aujourd’hui.</div>
  const nowIdx = items.findIndex((i) => new Date(i.appointment.start).getTime() > now.getTime())
  return (
    <ol className="ck-rail">
      {items.map((i, idx) => (
        <li key={i.appointment.id} className={`ck-rail__item is-${i.state}`}>
          {idx === nowIdx && (
            <div className="ck-now" aria-label={`Maintenant, ${fmt.time(now)}`}>
              <span>{fmt.time(now)}</span>
            </div>
          )}
          <Link to={`/pro/rdv/${i.appointment.id}`} className="ck-rail__row">
            <span className="ck-rail__time">{fmt.time(i.appointment.start)}</span>
            <span className="ck-rail__dot" aria-hidden="true" />
            <span className="ck-rail__who">
              <strong>{customerName(i.customer)}</strong>
              <span>
                {serviceById(i.appointment.serviceId)?.name} · {fmt.eur(i.appointment.price)}
              </span>
            </span>
            {stateText[i.state] && (
              <span className={`ck-state ck-state--${i.state}`} key={i.state}>
                {stateText[i.state]}
              </span>
            )}
          </Link>
        </li>
      ))}
      {nowIdx === -1 && (
        <li className="ck-rail__item">
          <div className="ck-now" aria-label={`Maintenant, ${fmt.time(now)}`}>
            <span>{fmt.time(now)}</span>
          </div>
        </li>
      )}
    </ol>
  )
}

/* ---------------- Activité ---------------- */

const ago = (iso: string, now: Date) => {
  const m = Math.round((now.getTime() - new Date(iso).getTime()) / 60_000)
  if (m < 1) return 'à l’instant'
  if (m < 60) return `il y a ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `il y a ${h} h`
  return capitalize(fmt.dayShort(iso))
}

function Feed({ items, now }: { items: FeedItem[]; now: Date }) {
  if (!items.length) return null
  return (
    <div className="ck-feed">
      <span className="ck-label">Dernières actions de NOVIA</span>
      <ol>
        {items.slice(0, 4).map((f) => (
          <li key={f.id} className={`ck-feed__item k-${f.kind}`}>
            <span className="ck-feed__dot" aria-hidden="true" />
            <span className="ck-feed__text">
              {f.who && <strong>{f.who} · </strong>}
              {f.label}
            </span>
            <span className="ck-feed__at">{ago(f.at, now)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---------------- Définitions des indicateurs ---------------- */

function KpiHelp({ onClose }: { onClose: () => void }) {
  return (
    <div className="kpi-help">
      <h2 className="display">Ces chiffres</h2>
      <p className="kpi-help__levels">
        <span>
          <i className="lv lv--potential" /> Potentiel : peut encore être regagné.
        </span>
        <span>
          <i className="lv lv--booked" /> Réservé : un rendez-vous existe, rien n’est encaissé.
        </span>
        <span>
          <i className="lv lv--confirmed" /> Confirmé : prestation attestée et preuve de paiement.
        </span>
      </p>
      <dl>
        {kpiDefinitions.map((k) => (
          <div key={k.id}>
            <dt>
              {k.label} <small>{k.level}</small>
            </dt>
            <dd>{k.rule}</dd>
          </div>
        ))}
      </dl>
      <p className="kpi-help__demo">{paymentWording.kpiFootnote}</p>
      <button className="btn btn--ghost btn--block" onClick={onClose}>
        Fermer
      </button>
    </div>
  )
}
