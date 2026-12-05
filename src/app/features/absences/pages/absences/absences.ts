import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AbsenceService } from '../../services/absence';
import { ClasseService } from '../../../classes/services/classe';
import { MesAffectations } from '../../../../core/services/mes-affectations';
import { AnneeService } from '../../../../core/services/annee';
import { Classe } from '../../../../core/models/classe';
import { Absence } from '../../../../core/models/absence';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { messageErreur } from '../../../../core/utils/erreur';

interface LigneSaisie {
  eleveId: number;
  nom: string;
  absent: boolean;
  heures: number;
  justifiee: boolean;
  motif: string;
}

/** Appel quotidien par classe et suivi des absences (justification, correction, suppression). */
@Component({
  selector: 'app-absences',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './absences.html'
})
export class Absences implements OnInit {
  private fb = inject(FormBuilder);
  private absenceService = inject(AbsenceService);
  private classeService = inject(ClasseService);
  private mesAffectations = inject(MesAffectations);
  private anneeService = inject(AnneeService);

  onglet = signal<'appel' | 'liste'>('appel');
  classes = signal<Classe[]>([]);
  annees = signal<AnneeScolaire[]>([]);
  aujourdhui = new Date().toISOString().slice(0, 10);

  // ---- Appel ----
  appelForm = this.fb.nonNullable.group({
    classeId: [0, [Validators.required, Validators.min(1)]],
    date: [this.aujourdhui, Validators.required]
  });
  lignes = signal<LigneSaisie[]>([]);
  appelCharge = false;
  appelError = signal('');
  appelSucces = signal('');
  enregistrement = false;

  // ---- Liste ----
  filtreForm = this.fb.nonNullable.group({
    anneeScolaire: [''],
    classeId: [0],
    du: [''],
    au: ['']
  });
  absences = signal<Absence[]>([]);
  listeError = signal('');
  chargementListe = false;
  enEdition = signal<number | null>(null);
  edit = { heures: 1, justifiee: false, motif: '' };

  ngOnInit() {
    this.classeService.getAll().subscribe(c => this.mesAffectations.filtrerClasses(c).subscribe(f => this.classes.set(f)));
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe(a => this.filtreForm.patchValue({ anneeScolaire: a.libelle }));
  }

  // ======== Appel ========
  chargerAppel() {
    if (this.appelForm.invalid) return;
    const { classeId, date } = this.appelForm.getRawValue();
    this.appelError.set('');
    this.appelSucces.set('');
    this.absenceService.feuilleAppel(Number(classeId), date).subscribe({
      next: (feuille) => {
        this.appelCharge = true;
        this.lignes.set(feuille.map(l => ({
          eleveId: l.eleveId, nom: l.eleveNomComplet, absent: l.absent,
          heures: l.heures ?? 7, justifiee: !!l.justifiee, motif: l.motif ?? ''
        })));
        if (feuille.length === 0) this.appelError.set("Aucun élève inscrit dans cette classe pour l'année de cette date.");
      },
      error: (err) => { this.appelCharge = false; this.lignes.set([]); this.appelError.set(messageErreur(err, "Impossible de charger la feuille d'appel.")); }
    });
  }

  maj(l: LigneSaisie, champ: keyof LigneSaisie, valeur: unknown) {
    (l as unknown as Record<string, unknown>)[champ] = valeur;
    this.lignes.set([...this.lignes()]);
  }

  nombreAbsents() {
    return this.lignes().filter(l => l.absent).length;
  }

  enregistrerAppel() {
    const { classeId, date } = this.appelForm.getRawValue();
    const absents = this.lignes().filter(l => l.absent);
    const invalide = absents.find(l => !l.heures || l.heures < 1 || l.heures > 12);
    if (invalide) { this.appelError.set(`Nombre d'heures invalide pour ${invalide.nom} (entre 1 et 12).`); return; }
    this.enregistrement = true;
    this.appelError.set('');
    this.appelSucces.set('');
    this.absenceService.enregistrerAppel({
      classeId: Number(classeId), date,
      absents: absents.map(l => ({ eleveId: l.eleveId, heures: Number(l.heures), justifiee: l.justifiee, motif: l.motif }))
    }).subscribe({
      next: () => {
        this.enregistrement = false;
        this.appelSucces.set(absents.length === 0 ? 'Appel enregistré : aucun absent.' : `Appel enregistré : ${absents.length} absent(s).`);
      },
      error: (err) => { this.enregistrement = false; this.appelError.set(messageErreur(err, "Échec de l'enregistrement de l'appel.")); }
    });
  }

  // ======== Liste ========
  ouvrirListe() {
    this.onglet.set('liste');
    this.chargerListe();
  }

  chargerListe() {
    const f = this.filtreForm.getRawValue();
    this.chargementListe = true;
    this.listeError.set('');
    this.absenceService.getAll({
      anneeScolaire: f.anneeScolaire || undefined, classeId: Number(f.classeId) || undefined,
      du: f.du || undefined, au: f.au || undefined
    }).subscribe({
      next: (a) => { this.absences.set(a); this.chargementListe = false; },
      error: (err) => { this.chargementListe = false; this.listeError.set(messageErreur(err, 'Impossible de charger les absences.')); }
    });
  }

  totalHeures(justifiees: boolean) {
    return this.absences().filter(a => a.justifiee === justifiees).reduce((s, a) => s + a.heures, 0);
  }

  modifier(a: Absence) {
    this.edit = { heures: a.heures, justifiee: a.justifiee, motif: a.motif ?? '' };
    this.enEdition.set(a.id);
  }

  enregistrer(a: Absence) {
    this.listeError.set('');
    this.absenceService.update(a.id, { ...this.edit, heures: Number(this.edit.heures) }).subscribe({
      next: (maj) => { this.absences.update(l => l.map(x => x.id === maj.id ? maj : x)); this.enEdition.set(null); },
      error: (err) => this.listeError.set(messageErreur(err, 'Échec de la modification.'))
    });
  }

  justifier(a: Absence) {
    const motif = prompt(`Motif de la justification pour ${a.eleveNomComplet} (${a.date}) :`, a.motif ?? '');
    if (motif === null) return;
    this.absenceService.update(a.id, { heures: a.heures, justifiee: true, motif }).subscribe({
      next: (maj) => this.absences.update(l => l.map(x => x.id === maj.id ? maj : x)),
      error: (err) => this.listeError.set(messageErreur(err, 'Échec de la justification.'))
    });
  }

  supprimer(a: Absence) {
    if (!confirm(`Supprimer l'absence de ${a.eleveNomComplet} du ${a.date} ?`)) return;
    this.absenceService.delete(a.id).subscribe({
      next: () => this.absences.update(l => l.filter(x => x.id !== a.id)),
      error: (err) => this.listeError.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }
}
