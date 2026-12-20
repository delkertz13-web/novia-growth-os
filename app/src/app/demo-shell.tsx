/**
 * Habillage NOVIA_MODE=demo : bandeau DÉMO, mode présentation, et remontage complet des
 * écrans après une réinitialisation. Absent du build pilote.
 */
import { Outlet, useLocation } from 'react-router-dom'
import { DemoBanner, useResetEpoch } from '../demo/ui/DemoBanner'

export function Shell() {
  const epoch = useResetEpoch()
  const sales = useLocation().pathname === '/presenter'
  return (
    <>
      {!sales && <DemoBanner />}
      {/* Après une réinitialisation de la démo, les écrans repartent de zéro (aucun état résiduel). */}
      <Outlet key={epoch} />
    </>
  )
}

/** Écran d'accès : inutile en démonstration (aucune connexion). */
export function Gate(_: { boot: unknown }) {
  return null
}
