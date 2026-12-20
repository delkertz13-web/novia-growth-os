/**
 * Définitions des indicateurs du cockpit, affichées telles quelles à la professionnelle
 * (« Comment sont calculés ces chiffres ? ») et documentées dans KPI.md.
 */
export interface KpiDefinition {
  id: 'today' | 'toRecover' | 'noviaWon' | 'freedSlots'
  label: string
  level: 'réservé + confirmé' | 'potentiel' | 'aucun montant'
  rule: string
}

export const kpiDefinitions: KpiDefinition[] = [
  {
    id: 'today',
    label: 'Valeur des rendez-vous du jour',
    level: 'réservé + confirmé',
    rule: 'Les rendez-vous d’aujourd’hui qui comptent : à venir, en cours, ou présence attestée. Le détail sépare le réservé (sans preuve de paiement) du confirmé (présence attestée et preuve de paiement). Absences et annulations n’y figurent pas. Le total n’est pas un encaissement NOVIA.',
  },
  {
    id: 'toRecover',
    label: 'À récupérer',
    level: 'potentiel',
    rule: 'Rendez-vous perdus (absence, annulation) que NOVIA peut encore regagner. Chaque rendez-vous perdu compte une seule fois, même s’il ouvre à la fois une relance et un créneau à remplir. Il sort du total dès qu’il est regagné. Ce n’est ni réservé, ni encaissé.',
  },
  {
    id: 'noviaWon',
    label: 'Attribué à NOVIA ce mois',
    level: 'réservé + confirmé',
    rule: 'Rendez-vous du mois (selon leur date) dont la source enregistrée est un créneau rempli, une récupération après annulation ou absence, ou une réservation téléphonique NOVIA. Réservé ne signifie pas payé. La part « confirmée » exige une prestation attestée et une preuve de paiement. Une attribution n’est pas une preuve de causalité.',
  },
  {
    id: 'freedSlots',
    label: 'Créneaux à examiner',
    level: 'aucun montant',
    rule: 'Créneaux à venir indiqués comme libérés dans les données reçues. Vérifiez l’agenda de référence avant toute proposition : une copie Planity ne garantit jamais une disponibilité réelle. Leur valeur est déjà incluse dans « À récupérer ».',
  },
]
