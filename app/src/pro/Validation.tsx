import { useCallback, useRef, useState } from 'react'
import type { Appointment, ValidationOutcome } from '../core/types'
import { customerName, novia, paymentWording, type Reaction } from '../domain'
import { Sheet, SimBadge, useDemoState } from '../ui/common'
import { ReschedulePicker } from './parts'
import { ReactionLinks, ReactionSteps } from './Reaction'

/**
 * Statut réel d'un rendez-vous (Présente / Absente / Annulée / Reportée), déclaré par
 * la professionnelle via les intentions du domaine NOVIA. Le report passe d'abord par
 * le choix d'un nouveau créneau.
 *
 * `onReaction` permet à l'appelant d'afficher la réaction sur place (tableau de bord) ;
 * sans lui, la réaction s'affiche dans une feuille (fiche rendez-vous).
 */
export function useValidation(onReaction?: (r: Reaction, before: Appointment) => void) {
  const [reschedule, setReschedule] = useState<Appointment | null>(null)
  const [result, setResult] = useState<Reaction | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)

  const run = useCallback(
    async (a: Appointment, outcome: ValidationOutcome, newStart?: Date) => {
      if (lock.current) return
      lock.current = true
      setBusy(true)
      setError('')
      try {
        const res = await novia.pro.recordOutcome(a.id, outcome, newStart)
        if (!res.ok) { setError(res.error); return }
        if (onReaction) onReaction(res.value, a)
        else setResult(res.value)
      } catch (e) { setError(e instanceof Error ? e.message : 'La décision n’a pas pu être enregistrée.') }
      finally { lock.current = false; setBusy(false) }
    },
    [onReaction],
  )

  const pick = useCallback(
    (a: Appointment, outcome: ValidationOutcome) => {
      if (outcome === 'rescheduled') setReschedule(a)
      else run(a, outcome)
    },
    [run],
  )

  const ui = (
    <>
      {reschedule && (
        <ReschedulePicker
          a={reschedule}
          open
          onClose={() => setReschedule(null)}
          onPick={(d) => {
            const a = reschedule
            setReschedule(null)
            run(a, 'rescheduled', d)
          }}
        />
      )}
      <Sheet open={!!result} onClose={() => setResult(null)} label="Réaction NOVIA">
        {result && <ReactionSheet r={result} onClose={() => setResult(null)} />}
      </Sheet>
      {busy && <div className="c-notice" role="status">Enregistrement de votre déclaration…</div>}
      {error && (
        <div className="c-notice c-notice--error" role="alert">
          <strong>Déclaration non enregistrée</strong><p>{error}</p><button className="btn btn--ghost btn--sm" onClick={() => setError('')}>Fermer le message</button>
        </div>
      )}
    </>
  )
  return { pick, ui, busy }
}

function ReactionSheet({ r, onClose }: { r: Reaction; onClose: () => void }) {
  const st = useDemoState()
  const c = st.customers.find((x) => x.id === r.customerId)
  const a = st.appointments.find((x) => x.id === r.resultAppointmentId)
  const [paid, setPaid] = useState(false)
  return (
    <div className="rx-sheet">
      <div className="rx-sheet__head">
        <span className="eyebrow">
          {customerName(c)} · {r.stateLabel}
        </span>
        <SimBadge label={novia.demo ? 'Simulation' : 'Observation · aucun envoi'} />
      </div>
      <h2 className="display rx-sheet__title">NOVIA réagit</h2>
      <ReactionSteps reaction={r} />
      <ReactionLinks reaction={r} onNavigate={onClose} />
      {r.outcome === 'present' && a && !a.paymentProof && (
        <button
          className="btn btn--ghost"
          disabled={paid}
          onClick={async () => {
            if ((await novia.pro.recordPaymentProof(a.id)).ok) setPaid(true)
          }}
        >
          {paymentWording.actionShort}
        </button>
      )}
      {r.outcome === 'present' && a && !a.paymentProof && !paid && paymentWording.note && <div className="muted" style={{ fontSize: 13 }}>{paymentWording.note}</div>}
      {paid && <div className="run__result">{paymentWording.done}</div>}
      <button className="btn btn--ghost" onClick={onClose}>
        Fermer
      </button>
    </div>
  )
}
