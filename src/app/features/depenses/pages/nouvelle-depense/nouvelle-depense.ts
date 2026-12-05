import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { messageErreur } from '../../../../core/utils/erreur';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DepenseService } from '../../services/depense';

@Component({
  selector: 'app-nouvelle-depense',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './nouvelle-depense.html',
  styleUrl: './nouvelle-depense.css'
})
export class NouvelleDepense implements OnInit {
  private route = inject(ActivatedRoute);
  id: number | null = null;
  private fb = inject(FormBuilder);
  private depenseService = inject(DepenseService);
  private router = inject(Router);

  saving = false;
  errorMessage = '';

  depenseForm = this.fb.nonNullable.group({
    libelle: ['', Validators.required],
    montant: [0, [Validators.required, Validators.min(1)]],
    categorie: ['Fournitures', Validators.required],
    dateDepense: ['', Validators.required]
  });

  ngOnInit() {
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;
    if (this.id) {
      this.depenseService.getById(this.id).subscribe({
        next: (x) => this.depenseForm.patchValue(x),
        error: (err) => this.errorMessage = messageErreur(err, 'Élément introuvable.')
      });
    }
  }

  onSubmit() {
    if (this.depenseForm.invalid) return;

    this.saving = true;
    this.errorMessage = '';
    const valeur = this.depenseForm.getRawValue();
    const requete = this.id ? this.depenseService.update(this.id, valeur) : this.depenseService.create(valeur);
    requete.subscribe({
      next: () => this.router.navigate(['/dashboard/depenses']),
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de l'enregistrement.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/depenses']);
  }
}
