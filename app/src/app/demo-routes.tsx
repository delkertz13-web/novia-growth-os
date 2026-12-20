/** Démonstration : aucun écran de préparation du pilote (pas de serveur, pas d'API). */
import type { RouteObject } from 'react-router-dom'
import { SalesPresentation } from '../demo/sales/SalesPresentation'

export const extraRootRoutes: RouteObject[] = [{ path: '/presenter', element: <SalesPresentation /> }]
export const extraProRoutes: RouteObject[] = []
export const ExtraHubTiles = () => null
export const AgendaNotice = () => null
