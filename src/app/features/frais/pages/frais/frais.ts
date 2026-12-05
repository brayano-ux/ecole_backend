import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FraisService } from '../../services/frais';
import { ClasseService } from '../../../classes/services/classe';
import { AnneeService } from '../../../../core/services/annee';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { Frais, SituationEleve, StatutPaiement } from '../../../../core/models/frais';
import { messageErreur } from '../../../../core/utils/erreur';

interface LigneTarif {
  niveau: string;
  frais: Frais | null;
  saisie: number | null;
}

/** Tarif de la scolarité par niveau et par année, et situation de paiement de chaque élève. */
@Component({
  selector: 'app-frais',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './frais.html'
})
export class FraisScolarite implements OnInit {
  private fraisService = inject(FraisService);
  private classeService = inject(ClasseService);
  private anneeService = inject(AnneeService);

  annees = signal<AnneeScolaire[]>([]);
  annee = signal('');
  tarifs = signal<LigneTarif[]>([]);
  situation = signal<SituationEleve[]>([]);
  filtreStatut = signal<'' | StatutPaiement>('');
  recherche = signal('');
  errorMessage = signal('');
  successMessage = signal('');

  situationFiltree = computed(() => {
    const st = this.filtreStatut();
    const r = this.recherche().toLowerCase();
    return this.situation().filter(s => (!st || s.statut === st) && (!r || s.eleveNomComplet.toLowerCase().includes(r)));
  });

  totaux = computed(() => {
    const avecTarif = this.situation().filter(s => s.statut !== 'SANS_TARIF');
    const attendu = avecTarif.reduce((t, s) => t + (s.attendu ?? 0), 0);
    const paye = avecTarif.reduce((t, s) => t + Math.min(s.paye, s.attendu ?? 0), 0);
    return {
      attendu, paye, reste: attendu - paye,
      taux: attendu > 0 ? Math.round(1000 * paye / attendu) / 10 : 0,
      enRetard: this.situation().filter(s => s.statut === 'EN_RETARD').length,
      sansTarif: this.situation().filter(s => s.statut === 'SANS_TARIF').length
    };
  });

  ngOnInit() {
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe({
      next: (a) => { this.annee.set(a.libelle); this.charger(); },
      error: (err) => this.errorMessage.set(messageErreur(err, "Impossible de déterminer l'année courante."))
    });
  }

  changerAnnee(libelle: string) {
    this.annee.set(libelle);
    this.charger();
  }

  charger() {
    const annee = this.annee();
    this.errorMessage.set('');
    // Un tarif par niveau existant dans les classes, plus ceux déjà définis
    this.classeService.getNiveaux().subscribe({
      next: (niveaux) => {
        this.fraisService.getAll(annee).subscribe({
          next: (frais) => {
            const tous = Array.from(new Set([...niveaux, ...frais.map(f => f.niveau)])).sort((a, b) => a.localeCompare(b, 'fr'));
            this.tarifs.set(tous.map(n => {
              const f = frais.find(x => x.niveau === n) ?? null;
              return { niveau: n, frais: f, saisie: f?.montant ?? null };
            }));
          },
          error: (err) => this.errorMessage.set(messageErreur(err, 'Impossible de charger les tarifs.'))
        });
      },
      error: (err) => this.errorMessage.set(messageErreur(err, 'Impossible de charger les niveaux.'))
    });
    this.fraisService.situation(annee).subscribe({
      next: (s) => this.situation.set(s),
      error: (err) => this.errorMessage.set(messageErreur(err, 'Impossible de charger la situation des élèves.'))
    });
  }

  saisir(t: LigneTarif, valeur: string) {
    t.saisie = valeur === '' ? null : Number(valeur);
  }

  enregistrerTarif(t: LigneTarif) {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (t.saisie === null || isNaN(t.saisie) || t.saisie < 0) {
      this.errorMessage.set(`Montant invalide pour ${t.niveau}.`);
      return;
    }
    this.fraisService.enregistrer({ anneeScolaire: this.annee(), niveau: t.niveau, montant: t.saisie }).subscribe({
      next: () => { this.successMessage.set(`Tarif ${t.niveau} enregistré.`); this.charger(); },
      error: (err) => this.errorMessage.set(messageErreur(err, "Échec de l'enregistrement du tarif."))
    });
  }

  supprimerTarif(t: LigneTarif) {
    if (!t.frais || !confirm(`Supprimer le tarif de ${t.niveau} pour ${this.annee()} ?`)) return;
    this.fraisService.delete(t.frais.id).subscribe({
      next: () => this.charger(),
      error: (err) => this.errorMessage.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }

  libelleStatut(s: StatutPaiement) {
    return s === 'A_JOUR' ? 'À jour' : s === 'EN_RETARD' ? 'Reste à payer' : 'Pas de tarif';
  }
}
