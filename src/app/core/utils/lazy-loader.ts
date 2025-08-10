/**
 * Utilitaire pour le chargement différé des ressources
 * Permet de différer le chargement de CSS et JS pour améliorer les performances initiales
 */

/**
 * Charge une feuille de style CSS de manière différée
 * @param path Chemin vers la feuille de style
 * @param id Identifiant unique pour l'élément (optionnel)
 */
export function loadStylesheet(path: string, id?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (id && document.getElementById(id)) {
      resolve(); // Déjà chargé
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = path;
    if (id) {
      link.id = id;
    }

    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Impossible de charger la feuille de style: ${path}`));

    document.head.appendChild(link);
  });
}

/**
 * Charge un script JavaScript de manière différée
 * @param path Chemin vers le script
 * @param id Identifiant unique pour l'élément (optionnel)
 */
export function loadScript(path: string, id?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (id && document.getElementById(id)) {
      resolve(); // Déjà chargé
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = path;
    if (id) {
      script.id = id;
    }

    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Impossible de charger le script: ${path}`));

    document.body.appendChild(script);
  });
}
