import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SauvegardeService } from '../../services/sauvegarde';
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
      next: (r) => { this.dossier.set(r.dossier); this.sauvegardes.set(r.sauvegardes); this.loading.set(false); },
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

  taille(octets: number) {
    if (octets < 1024) return `${octets} o`;
    if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
    return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
  }
}
