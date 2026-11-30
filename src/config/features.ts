/**
 * Drapeaux fonctionnels centralisés de Socialeg.
 * Permet d’activer ou désactiver proprement un module sans supprimer le code ni la base de données.
 */
export const FEATURES = {
  /**
   * Annuaire d’experts et prise de rendez-vous.
   * Désactivé temporairement — passer à `true` pour réactiver le menu, la page /experts,
   * les rendez-vous dans l’espace personnel et les vues back-office associées.
   */
  EXPERTS_ENABLED: false,
} as const;
