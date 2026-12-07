import { messageErreur } from '../../../../core/utils/erreur';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { EleveService } from '../../services/eleve';
import { PhotoEleve } from '../../components/photo-eleve/photo-eleve';

@Component({
  selector: 'app-nouvel-eleve',
  standalone: true,
  imports: [ReactiveFormsModule, PhotoEleve],
  templateUrl: './nouvel-eleve.html',
  styleUrl: './nouvel-eleve.css',
})
export  class NouvelEleve {
  private fb = inject(FormBuilder);
  private eleveService = inject(EleveService);
  private router = inject(Router);
  loading = false;
  errorMessage = '';
  /** Photo choisie (envoyée juste après la création de l'élève) */
  photo = signal<string | null>(null);

  eleveForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNaissance: ['', Validators.required],
    sexe: this.fb.nonNullable.control<'M' | 'F'>('M', Validators.required),
    nomParent: ['', Validators.required],
    telephoneParent: ['', Validators.required],
    matricule: ['', Validators.required],
    lieuNaissance: ['', Validators.required]
  });

  onSubmit() {
    if (this.eleveForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';

    this.eleveService.create(this.eleveForm.getRawValue()).subscribe({
      next: (eleve) => {
        const photo = this.photo();
        if (!photo) {
          this.router.navigate(['/dashboard/eleves']);
          return;
        }
        this.eleveService.enregistrerPhoto(eleve.id, photo).subscribe({
          next: () => this.router.navigate(['/dashboard/eleves']),
          // L'élève est créé : on ouvre sa fiche pour réessayer la photo
          error: () => this.router.navigate(['/dashboard/eleves', eleve.id, 'modifier'], { queryParams: { photo: 'echec' } })
        });
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = messageErreur(err, "Échec de l'enregistrement. Vérifie les champs.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/eleves']);
  }
}
