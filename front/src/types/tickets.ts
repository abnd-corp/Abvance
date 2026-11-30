/**
 * Vocabulaire des tickets — §5 des spécifications.
 *
 * Ces types seront à terme générés depuis la spécification OpenAPI du back.
 * En attendant, ils tiennent la cohérence du front.
 */

/** Les deux natures cohabitent dans le même projet et les mêmes tableaux (§5.1). */
export const NATURES_TICKET = ['developpement', 'maintenance'] as const;
export type NatureTicket = (typeof NATURES_TICKET)[number];

export const PRIORITES = ['basse', 'normale', 'haute', 'critique'] as const;
export type Priorite = (typeof PRIORITES)[number];

/**
 * Les colonnes sont libres, mais chacune se rattache à un type pour que les
 * statistiques et les filtres restent calculables (§5.3).
 */
export const TYPES_COLONNE = ['ouverte', 'en_cours', 'terminee'] as const;
export type TypeColonne = (typeof TYPES_COLONNE)[number];
