import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AffectationService } from '../../services/affectation';
import { ClasseService } from '../../../classes/services/classe';
import { MatiereService } from '../../services/matiere';
import { EnseignantService } from '../../../enseignants/services/enseignant';
import { Classe } from '../../../../core/models/classe';
import { Matiere } from '../../../../core/models/matiere';
import { Enseignant } from '../../../../core/models/enseignant';
import { AffectationMatiere } from '../../../../core/models/affectation';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-affecter-matiere',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './affecter-matiere.html',
  styleUrl: './affecter-matiere.css'
})
export class AffecterMatiere implements OnInit {
  private fb = inject(FormBuilder);
  private affectationService = inject(AffectationService);
  private classeService = inject(ClasseService);
  private matiereService = inject(MatiereService);
  private enseignantService = inject(EnseignantService);

  classes = signal<Classe[]>([]);
  matieres = signal<Matiere[]>([]);
  enseignants = signal<Enseignant[]>([]);
  affectations = signal<AffectationMatiere[]>([]);
  loading = signal(true);
  errorMessage = '';

  enEdition = signal<number | null>(null);
  editCoefficient = 1;
  editEnseignantId: number | null = null;

  form = this.fb.nonNullable.group({
    classeId: [0, [Validators.required, Validators.min(1)]],
    matiereId: [0, [Validators.required, Validators.min(1)]],
    coefficient: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    enseignantId: [null as number | null]
  });

  ngOnInit() {
    this.classeService.getAll().subscribe(data => this.classes.set(data));
    this.enseignantService.getAll().subscribe(data => this.enseignants.set(data));
    this.matiereService.getAll().subscribe({
      next: (data) => { this.matieres.set(data); this.loading.set(false); },
      error: (err) => { this.errorMessage = messageErreur(err, 'Impossible de charger les matières.'); this.loading.set(false); }
    });
  }

  onClasseChange() {
    const classeId = Number(this.form.controls.classeId.value);
    this.enEdition.set(null);
    if (!classeId) { this.affectations.set([]); return; }
    this.affectationService.getByClasse(classeId).subscribe({
      next: data => this.affectations.set(data),
      error: (err) => this.errorMessage = messageErreur(err, 'Impossible de charger les affectations.')
    });
  }

  /** Reprend le coefficient par défaut de la matière. */
  proposerCoefficient() {
    const m = this.matieres().find(x => x.id === Number(this.form.controls.matiereId.value));
    if (m?.coefficient) this.form.patchValue({ coefficient: m.coefficient });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.errorMessage = '';
    const v = this.form.getRawValue();
    this.affectationService.create({ ...v, classeId: Number(v.classeId), matiereId: Number(v.matiereId) }).subscribe({
      next: () => {
        this.onClasseChange();
        this.form.patchValue({ matiereId: 0, coefficient: 1, enseignantId: null });
      },
      error: (err) => this.errorMessage = messageErreur(err, "Échec de l'affectation.")
    });
  }

  modifier(a: AffectationMatiere) {
    this.editCoefficient = a.coefficient;
    this.editEnseignantId = a.enseignantId ?? null;
    this.enEdition.set(a.id);
  }

  enregistrer(a: AffectationMatiere) {
    this.errorMessage = '';
    this.affectationService.update(a.id, {
      classeId: a.classeId, matiereId: a.matiereId,
      coefficient: this.editCoefficient, enseignantId: this.editEnseignantId
    }).subscribe({
      next: (maj) => { this.affectations.update(l => l.map(x => x.id === maj.id ? maj : x)); this.enEdition.set(null); },
      error: (err) => this.errorMessage = messageErreur(err, 'Échec de la modification.')
    });
  }

  supprimer(id: number) {
    if (!confirm('Retirer cette matière de la classe ?')) return;
    this.errorMessage = '';
    this.affectationService.delete(id).subscribe({
      next: () => this.affectations.update(liste => liste.filter(a => a.id !== id)),
      error: (err) => this.errorMessage = messageErreur(err, 'Échec du retrait.')
    });
  }
}
