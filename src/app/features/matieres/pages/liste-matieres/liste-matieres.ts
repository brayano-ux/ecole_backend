import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatiereService } from '../../services/matiere';
import { Matiere } from '../../../../core/models/matiere';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-liste-matieres',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './liste-matieres.html',
  styleUrl: './liste-matieres.css'
})
export class ListeMatieres implements OnInit {
  private fb = inject(FormBuilder);
  private matiereService = inject(MatiereService);

  matieres = signal<Matiere[]>([]);
  loading = signal(true);
  errorMessage = '';

  matiereForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    coefficient: [1, [Validators.required, Validators.min(1)]]
  });

  ngOnInit() {
    this.charger();
  }

  charger() {
    this.matiereService.getAll().subscribe({
      next: (data) => {
        this.matieres.set(data);
        this.loading.set(false);
      },
      error: (err) => { this.errorMessage = messageErreur(err, 'Impossible de charger les matières.'); this.loading.set(false); }
    });
  }

  /** id de la matière en cours de modification (null : ajout) */
  enEdition: number | null = null;

  modifier(m: Matiere) {
    this.enEdition = m.id;
    this.errorMessage = '';
    this.matiereForm.reset({ nom: m.nom, coefficient: m.coefficient });
  }

  annulerModification() {
    this.enEdition = null;
    this.matiereForm.reset({ nom: '', coefficient: 1 });
  }

  ajouter() {
    if (this.matiereForm.invalid) return;
    this.errorMessage = '';
    const id = this.enEdition;
    const requete = id === null
      ? this.matiereService.create(this.matiereForm.getRawValue())
      : this.matiereService.update(id, this.matiereForm.getRawValue());
    requete.subscribe({
      next: (m) => {
        this.matieres.update(liste => id === null ? [...liste, m] : liste.map(x => x.id === id ? m : x));
        this.annulerModification();
      },
      error: (err) => this.errorMessage = messageErreur(err, "Échec de l'enregistrement.")
    });
  }

  supprimer(id: number) {
    if (!confirm('Supprimer cette matière ?')) return;
    this.errorMessage = '';
    this.matiereService.delete(id).subscribe({
      next: () => this.matieres.update(liste => liste.filter(m => m.id !== id)),
      error: (err) => this.errorMessage = messageErreur(err, 'Échec de la suppression.')
    });
  }
}
