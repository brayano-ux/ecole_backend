import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { messageErreur } from '../../../../core/utils/erreur';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RecetteService } from '../../services/recette';

@Component({
  selector: 'app-nouvelle-recette',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './nouvelle-recette.html',
  styleUrl: './nouvelle-recette.css'
})
export class NouvelleRecette implements OnInit {
  private route = inject(ActivatedRoute);
  id: number | null = null;
  private fb = inject(FormBuilder);
  private recetteService = inject(RecetteService);
  private router = inject(Router);

  saving = false;
  errorMessage = '';

  recetteForm = this.fb.nonNullable.group({
    libelle: ['', Validators.required],
    montant: [0, [Validators.required, Validators.min(1)]],
    source: ['Subvention', Validators.required],
    dateRecette: ['', Validators.required]
  });

  ngOnInit() {
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;
    if (this.id) {
      this.recetteService.getById(this.id).subscribe({
        next: (x) => this.recetteForm.patchValue(x),
        error: (err) => this.errorMessage = messageErreur(err, 'Élément introuvable.')
      });
    }
  }

  onSubmit() {
    if (this.recetteForm.invalid) return;

    this.saving = true;
    this.errorMessage = '';
    const valeur = this.recetteForm.getRawValue();
    const requete = this.id ? this.recetteService.update(this.id, valeur) : this.recetteService.create(valeur);
    requete.subscribe({
      next: () => this.router.navigate(['/dashboard/recettes']),
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de l'enregistrement.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/recettes']);
  }
}
