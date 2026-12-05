import { HttpErrorResponse } from '@angular/common/http';

/**
 * Message lisible pour une erreur HTTP : le message renvoyé par le serveur ({ message }) s'il existe,
 * sinon un texte selon le code, sinon le texte par défaut fourni.
 */
export function messageErreur(err: unknown, parDefaut = 'Une erreur est survenue.'): string {
  if (err instanceof HttpErrorResponse) {
    const corps = err.error;
    if (corps && typeof corps === 'object' && typeof corps.message === 'string' && corps.message.trim()) {
      return corps.message;
    }
    if (typeof corps === 'string' && corps.trim() && !corps.trim().startsWith('<')) {
      try {
        const json = JSON.parse(corps);
        if (json?.message) return json.message;
      } catch { /* texte brut */ }
    }
    switch (err.status) {
      case 0: return 'Serveur injoignable. Vérifiez que le serveur est démarré.';
      case 401: return 'Session expirée. Veuillez vous reconnecter.';
      case 403: return "Vous n'avez pas les droits pour cette action.";
      case 404: return 'Élément introuvable.';
    }
  }
  return parDefaut;
}

/**
 * Pour les téléchargements (responseType blob), le message d'erreur JSON arrive sous forme de Blob.
 * Cette fonction le lit avant d'appeler messageErreur.
 */
export async function messageErreurBlob(err: unknown, parDefaut = 'Une erreur est survenue.'): Promise<string> {
  if (err instanceof HttpErrorResponse && err.error instanceof Blob) {
    try {
      const texte = await err.error.text();
      const json = JSON.parse(texte);
      if (json?.message) return json.message;
    } catch { /* ignoré */ }
  }
  return messageErreur(err, parDefaut);
}

/** Déclenche le téléchargement d'un Blob dans le navigateur. */
export function telechargerBlob(blob: Blob, nomFichier: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  a.click();
  window.URL.revokeObjectURL(url);
}
