import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { ClasseService } from '../../services/classe';
import { NIVEAUX } from '../../../../core/models/classe';
import { EnseignantService } from '../../../enseignants/services/enseignant';
import { Enseignant } from '../../../../core/models/enseignant';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-modifier-classe',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './modifier-classe.html',
  styleUrl: './modifier-classe.css'
})
export class ModifierClasse implements OnInit {
  private fb = inject(FormBuilder);
  private classeService = inject(ClasseService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private enseignantService = inject(EnseignantService);
  enseignants = signal<Enseignant[]>([]);

  classeId!: number;
  loading = signal(true);
  saving = false;
  errorMessage = '';

  niveaux = NIVEAUX;

  classeForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    niveau: ['', Validators.required],
    professeurPrincipalId: [null as number | null]
  });

  ngOnInit() {
    this.enseignantService.getAll().subscribe(e => this.enseignants.set(e));
    this.classeId = Number(this.route.snapshot.paramMap.get('id'));

    this.classeService.getById(this.classeId).subscribe({
      next: (classe) => {
        this.classeForm.patchValue(classe);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage = messageErreur(err, "Impossible de charger cette classe.");
        this.loading.set(false);
      }
    });
  }

  onSubmit() {
    if (this.classeForm.invalid) return;

    this.saving = true;
    this.classeService.update(this.classeId, this.classeForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard/classes']),
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de la mise à jour.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/classes']);
  }
}
