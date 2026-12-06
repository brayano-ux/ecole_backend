import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SauvegardeService } from '../../services/sauvegarde';
import { TokenService } from '../../../../core/services/token';
import { Router } from '@angular/router';
import { Sauvegarde } from '../../../../core/models/sauvegarde';
import { messageErreur, messageErreurBlob, telechargerBlob } from '../../../../core/utils/erreur';

/** Sauvegardes de la base : liste, sauvegarde immédiate, téléchargement (administrateurs). */
@Component({
  selector: 'app-sauvegardes',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './sauvegardes.html'
})
export class Sauvegardes implements OnInit {
  private service = inject(SauvegardeService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  restaurationPossible = signal(false);

  dossier = signal('');
  sauvegardes = signal<Sauvegarde[]>([]);
  loading = signal(true);
  enCours = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  ngOnInit() {
    this.charger();
  }

  charger() {
    this.loading.set(true);
    this.service.liste().subscribe({
      next: (r) => {
        this.dossier.set(r.dossier); this.sauvegardes.set(r.sauvegardes);
        this.restaurationPossible.set(!!r.restaurationPossible); this.loading.set(false);
      },
      error: (err) => { this.errorMessage.set(messageErreur(err, 'Impossible de lister les sauvegardes.')); this.loading.set(false); }
    });
  }

  sauvegarder() {
    this.enCours.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.service.sauvegarder().subscribe({
      next: (s) => { this.enCours.set(false); this.successMessage.set(`Sauvegarde créée : ${s.nom}`); this.charger(); },
      error: (err) => { this.enCours.set(false); this.errorMessage.set(messageErreur(err, 'La sauvegarde a échoué.')); }
    });
  }

  telecharger(s: Sauvegarde) {
    this.service.telecharger(s.nom).subscribe({
      next: (blob) => telechargerBlob(blob, s.nom),
      error: async (err) => this.errorMessage.set(await messageErreurBlob(err, 'Téléchargement impossible.'))
    });
  }

  /** Toutes les données actuelles sont remplacées ; elles sont d'abord sauvegardées automatiquement. */
  restaurer(s: Sauvegarde) {
    if (!confirm(`Remplacer TOUTES les données actuelles par celles de la sauvegarde « ${s.nom} » ?\n\n`
      + `Les données actuelles seront d'abord sauvegardées (fichier « avant-restauration »). Vous devrez vous reconnecter.`)) return;
    this.enCours.set(true);
    this.errorMessage.set('');
    this.service.restaurer(s.nom).subscribe({
      next: () => this.apresRestauration(),
      error: (err) => { this.enCours.set(false); this.errorMessage.set(messageErreur(err, 'La restauration a échoué.')); }
    });
  }

  importer(event: Event) {
    const input = event.target as HTMLInputElement;
    const fichier = input.files?.[0];
    input.value = '';
    if (!fichier) return;
    if (!fichier.name.endsWith('.sql.gz')) {
      this.errorMessage.set('Choisissez un fichier de sauvegarde (.sql.gz) de la version installable.');
      return;
    }
    if (!confirm(`Remplacer TOUTES les données actuelles par celles du fichier « ${fichier.name} » ?\n\n`
      + `Les données actuelles seront d'abord sauvegardées. Vous devrez vous reconnecter.`)) return;
    this.enCours.set(true);
    this.errorMessage.set('');
    this.service.importer(fichier).subscribe({
      next: () => this.apresRestauration(),
      error: (err) => { this.enCours.set(false); this.errorMessage.set(messageErreur(err, "L'import a échoué.")); }
    });
  }

  /** Les comptes ont pu changer : reconnexion obligatoire. */
  private apresRestauration() {
    this.tokenService.clear();
    this.router.navigate(['/login'], { queryParams: { restauree: 1 } });
  }

  taille(octets: number) {
    if (octets < 1024) return `${octets} o`;
    if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
    return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
  }
}
