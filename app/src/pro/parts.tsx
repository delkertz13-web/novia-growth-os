import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { novia, serviceById } from '../domain'
import { appointmentEnd, attendanceState, outcomeLabels } from '../core/appointmentStatus'
import type { Appointment, Customer, ValidationOutcome, WorkflowRun } from '../core/types'
import { Icon } from '../ui/Icon'
import { capitalize, fmt, salon, Sheet, StatusPill } from '../ui/common'
import { recoveryPresentation } from './cockpitModel'
import { RecordEvidence } from './CockpitPanels'

export const customerName = (c?: Customer) => (c ? `${c.firstName} ${c.lastName}` : '—')

/* ---------------- Ligne de rendez-vous ---------------- */

/** origine visible dans l'agenda quand NOVIA a obtenu le rendez-vous */
const originTag: Partial<Record<Appointment['bookingOrigin'], string>> = { voice: 'Voice', smartfill: 'Créneau rempli', recovery: 'Récupérée' }

export function AppointmentRow({ a, customer, now, highlight }: { a: Appointment; customer?: Customer; now: Date; highlight?: boolean }) {
  const s = serviceById(a.serviceId)
  const past = appointmentEnd(a).getTime() < now.getTime() && attendanceState(a, now) !== 'unknown'
  return (
    <Link to={`/pro/rdv/${a.id}`} className={`appt ${past ? 'is-past' : ''} ${highlight ? 'is-highlight' : ''}`}>
      <div className="appt__time">
        {fmt.time(a.start)}
        <small>{fmt.duration(a.durationMin)}</small>
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="appt__who">{customerName(customer)}</div>
        <div className="appt__what">
          {s?.name}
          {originTag[a.bookingOrigin] && <span className={`origin-tag origin-tag--${a.bookingOrigin}`}>{originTag[a.bookingOrigin]}</span>}
        </div>
      </div>
      <div className="appt__right">
        <span className="appt__price">{fmt.eur(a.price)}</span>
        <StatusPill appointment={a} now={now} compact />
      </div>
    </Link>
  )
}

/* ---------------- Boutons Présente / Absente / Annulée / Reportée ---------------- */

const order: ValidationOutcome[] = ['present', 'absent', 'cancelled', 'rescheduled']
const statusOf: Record<ValidationOutcome, Appointment['status']> = {
  present: 'showed',
  absent: 'no_show',
  cancelled: 'cancelled',
  rescheduled: 'rescheduled',
}

export function OutcomeButtons({
  a,
  now,
  onPick,
  disabled: pending = false,
}: {
  a: Appointment
  now: Date
  onPick: (o: ValidationOutcome) => void
  disabled?: boolean
}) {
  const started = new Date(a.start).getTime() <= now.getTime()
  const closed = a.status === 'rescheduled'
  return (
    <div className="outcomes" role="group" aria-label="Statut réel du rendez-vous">
      {order.map((o) => {
        const current = a.status === statusOf[o]
        const disabled = pending || closed || current || ((o === 'present' || o === 'absent') && !started)
        return (
          <button key={o} className={`outcome outcome--${o} ${current ? 'is-current' : ''}`} disabled={disabled} onClick={() => onPick(o)}>
            <i />
            {outcomeLabels[o]}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------- Choix d'un nouveau créneau (report) ---------------- */

export function ReschedulePicker({
  a,
  open,
  onClose,
  onPick,
}: {
  a: Appointment
  open: boolean
  onClose: () => void
  onPick: (d: Date) => void
}) {
  const [dayIdx, setDayIdx] = useState(0)
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = salon.startOfDay(salon.addDays(novia.now(), i + 1))
    return { d, slots: novia.pro.availableSlots(d, a.serviceId) }
  }).filter((x) => x.slots.length)
  const current = days[Math.min(dayIdx, days.length - 1)]
  return (
    <Sheet open={open} onClose={onClose} label="Choisir un nouveau créneau">
      <h2 className="display" style={{ fontSize: 30, margin: '0 0 4px' }}>
        Reporter
      </h2>
      <p className="muted" style={{ margin: '0 0 16px' }}>
        {serviceById(a.serviceId)?.name} · {fmt.duration(a.durationMin)}
      </p>
      <div className="chips" style={{ marginBottom: 16 }}>
        {days.map((x, i) => (
          <button key={x.d.toISOString()} className={`chip chip--sm ${i === dayIdx ? 'is-active' : ''}`} onClick={() => setDayIdx(i)}>
            {capitalize(fmt.dayShort(x.d))}
          </button>
        ))}
      </div>
      {!current && <ManualReschedule a={a} onPick={onPick} />}
      {current && (
        <div className="slots">
          {current.slots.map((s) => (
            <button key={s.toISOString()} className="slot" onClick={() => onPick(s)}>
              {fmt.time(s)}
            </button>
          ))}
        </div>
      )}
    </Sheet>
  )
}

/**
 * Sans créneau calculé par NOVIA (ex. Planity fait foi pour l'agenda), la pro saisit la
 * nouvelle date telle qu'elle figure dans son agenda : NOVIA ne prétend rien savoir des
 * disponibilités.
 */
function ManualReschedule({ a, onPick }: { a: Appointment; onPick: (d: Date) => void }) {
  const [value, setValue] = useState('')
  const picked = value ? salon.parseLocal(value) : null
  return (
    <div className="field" style={{ display: 'grid', gap: 10 }}>
      <label htmlFor={`resched-${a.id}`}>Nouvelle date et heure (telle que dans votre agenda)</label>
      <input id={`resched-${a.id}`} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>
        NOVIA ne calcule pas de créneau libre ici : votre agenda fait foi.
      </p>
      <button className="btn btn--primary btn--block" disabled={!picked} onClick={() => picked && onPick(picked)}>
        Enregistrer le report
      </button>
    </div>
  )
}

/* ---------------- Séquence W03 / W04 ---------------- */

const wfTitles: Record<string, string> = {
  W03: 'Suivi après une annulation',
  W04: 'Suivi après une absence',
}

const outcomeText: Record<string, string> = {
  recovered: 'Récupérée : elle a repris rendez-vous.',
  no_response: 'Pas de réponse : NOVIA s’est arrêtée.',
  declined: 'Elle ne souhaite pas reprendre rendez-vous : NOVIA s’est arrêtée.',
  obsolete: 'Statut corrigé : plus rien à récupérer.',
  stopped: 'NOVIA s’est arrêtée après vérification.',
}

export function RunCard({ run, customer, compact = false }: { run: WorkflowRun; customer?: Customer; compact?: boolean }) {
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const control = async (release: boolean) => {
    if (!customer || lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      const r = await (release ? novia.pro.letNoviaHandle(customer.id) : novia.pro.takeOverConversation(customer.id))
      if (!r.ok) throw new Error(r.error)
    } catch (e) { setError(e instanceof Error ? e.message : 'Choix non enregistré.') }
    finally { lock.current = false; setBusy(false) }
  }
  const decision = recoveryPresentation(run, customer, novia.profile, novia.execution === 'simulated')
  const actions = compact ? run.actions.slice(-3) : run.actions
  const flash = (t: string) => {
    setToast(t)
    setTimeout(() => setToast(''), 2400)
  }
  return (
    <article className="card run">
      <div className="run__head">
        <div>
          <div className={`run__wf run__wf--${run.state}`}>{run.state === 'active' ? 'En cours' : run.state === 'paused' ? 'En pause' : run.outcome === 'recovered' ? 'Réussie' : 'Terminée'}</div>
          <div className="run__title">
            {wfTitles[run.workflow] ?? run.workflow} · {customerName(customer)}
          </div>
        </div>
      </div>
      {(run.state === 'active' || run.state === 'paused') && <div className="c-explain">
        <p><strong>Proposition :</strong> suivre la possibilité d’un nouveau rendez-vous. {decision.reason}</p>
        <p><strong>{decision.status}.</strong> {decision.agreement}</p>
        <RecordEvidence appointment={novia.snapshot().appointments.find(a => a.id === run.appointmentId)} />
        <p>Reprendre la main suspend les relances ; la rendre entraîne une nouvelle vérification et ne lève jamais STOP.</p>
      </div>}
      <ol className="steps">
        {actions.map((x, i) => (
          <li key={i + x.at} className={i === actions.length - 1 ? 'is-new' : ''}>
            <span className={`steps__dot steps__dot--${x.kind}`} />
            {x.label}
            <span className="steps__time">
              {capitalize(fmt.dayShort(x.at))} · {fmt.time(x.at)}
            </span>
          </li>
        ))}
      </ol>
      {run.state === 'active' ? (
        <>
          {novia.demo && (
            <div className="run__actions" role="group" aria-label="Simuler la suite (démo)">
              <span className="run__sim">Simuler</span>
              <button className="btn btn--ghost btn--sm" onClick={() => novia.demo?.advanceRecovery(run.id)}>
                <Icon name="play" size={14} /> Le temps passe
              </button>
              <button
                className="btn btn--ghost btn--sm"
                onClick={async () => {
                  const a = await novia.demo?.clientRebooks(run.id)
                  if (a) flash(`${customer?.firstName} a réservé ${fmt.dayShort(a.start)} à ${fmt.time(a.start)} (simulé)`)
                }}
              >
                Elle réserve
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => novia.demo?.clientDeclines(run.id)}>
                Elle refuse
              </button>
            </div>
          )}
          {customer && (
            <button className="btn btn--ghost btn--sm run__takeover" disabled={busy} onClick={() => control(false)}>
              <Icon name="message" size={14} /> Reprendre la conversation
            </button>
          )}
        </>
      ) : run.state === 'paused' ? (
        <div className="run__paused">
          <span>
            <Icon name="pause" size={14} /> En pause : vous avez repris la conversation. Aucun message n’est envoyé.
          </span>
          {customer && (
            <button className="btn btn--primary btn--sm" disabled={busy} onClick={() => control(true)}>
              <Icon name="sparkle" size={14} /> Rendre à NOVIA
            </button>
          )}
        </div>
      ) : (
        <div className={`run__result ${run.outcome === 'recovered' ? '' : 'run__result--neutral'}`}>
          {outcomeText[run.outcome ?? 'stopped']}
        </div>
      )}
      {busy && <p role="status">Enregistrement de votre choix…</p>}
      {error && <p role="alert" className="c-notice c-notice--error">Choix non enregistré : {error}</p>}
      {toast && <div className="toast">{toast}</div>}
    </article>
  )
}

export function StatTile({
  label,
  value,
  hint,
  variant,
  to,
}: {
  label: string
  value: string | number
  hint?: string
  variant?: 'dark' | 'alert'
  to?: string
}) {
  const body = (
    <>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {hint && <span className="stat__hint">{hint}</span>}
    </>
  )
  const cls = `stat ${variant ? `stat--${variant}` : ''}`
  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
