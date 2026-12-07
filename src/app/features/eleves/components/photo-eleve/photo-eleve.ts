import { Component, input, output, signal } from '@angular/core';

/** Largeur et hauteur de la photo enregistrée (format identité 4:5). */
const LARGEUR = 300;
const HAUTEUR = 375;

/**
 * Choix de la photo d'identité d'un élève : aperçu, recadrage au format identité
 * et réduction dans le navigateur (JPEG d'environ 30 Ko) avant l'envoi.
 */
@Component({
  selector: 'app-photo-eleve',
  standalone: true,
  template: `
    <div class="flex items-center gap-4">
      <div class="w-24 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0"
           style="height: 7.5rem">
        @if (photo()) {
          <img [src]="photo()" alt="Photo de l'élève" class="w-full h-full object-cover" />
        } @else {
          <i class="fa-solid fa-user text-3xl text-slate-300"></i>
        }
      </div>
      <div class="space-y-2">
        <div class="flex flex-wrap gap-2">
          <label class="btn-secondaire cursor-pointer">
            <i class="fa-solid fa-camera"></i> {{ photo() ? 'Changer la photo' : 'Choisir une photo' }}
            <input type="file" accept="image/png,image/jpeg" class="hidden" (change)="choisir($event)" />
          </label>
          @if (photo()) {
            <button type="button" class="lien-danger text-sm" (click)="retirer()">Retirer</button>
          }
        </div>
        <p class="text-xs text-slate-500">JPEG ou PNG. La photo est recadrée au format identité ; elle apparaît sur le bulletin.</p>
        @if (erreur()) { <p class="text-xs text-red-600">{{ erreur() }}</p> }
      </div>
    </div>
  `
})
export class PhotoEleve {
  /** Photo actuelle (data URL) ou null */
  photo = input<string | null>(null);
  photoChange = output<string | null>();
  erreur = signal('');

  choisir(evenement: Event) {
    const champ = evenement.target as HTMLInputElement;
    const fichier = champ.files?.[0];
    champ.value = '';
    if (!fichier) return;
    this.erreur.set('');
    if (!['image/jpeg', 'image/png'].includes(fichier.type)) {
      this.erreur.set('Choisissez une image JPEG ou PNG.');
      return;
    }
    if (fichier.size > 15 * 1024 * 1024) {
      this.erreur.set('Image trop lourde (15 Mo au maximum).');
      return;
    }
    const url = URL.createObjectURL(fichier);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      this.photoChange.emit(PhotoEleve.reduire(image));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      this.erreur.set("Impossible de lire cette image.");
    };
    image.src = url;
  }

  retirer() {
    this.erreur.set('');
    this.photoChange.emit(null);
  }

  /** Recadre au centre au format 4:5 et réduit à 300 × 375 en JPEG. */
  private static reduire(image: HTMLImageElement): string {
    const ratio = LARGEUR / HAUTEUR;
    let sw = image.naturalWidth, sh = image.naturalHeight, sx = 0, sy = 0;
    if (sw / sh > ratio) {
      const w = sh * ratio;
      sx = (sw - w) / 2;
      sw = w;
    } else {
      const h = sw / ratio;
      sy = (sh - h) / 4; // garde plutôt le haut (le visage)
      sh = h;
    }
    const canvas = document.createElement('canvas');
    canvas.width = LARGEUR;
    canvas.height = HAUTEUR;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, LARGEUR, HAUTEUR);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, LARGEUR, HAUTEUR);
    return canvas.toDataURL('image/jpeg', 0.85);
  }
}
