import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { ClasseService } from '../../services/classe';
import { NIVEAUX } from '../../../../core/models/classe';
import { EnseignantService } from '../../../enseignants/services/enseignant';
import { Enseignant } from '../../../../core/models/enseignant';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-nouvelle-classe',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './nouvelle-classe.html',
  styleUrl: './nouvelle-classe.css'
})
export class NouvelleClasse implements OnInit {
  private fb = inject(FormBuilder);
  private classeService = inject(ClasseService);
  private router = inject(Router);
  private enseignantService = inject(EnseignantService);
  enseignants = signal<Enseignant[]>([]);

  loading = false;
  errorMessage = '';

  niveaux = NIVEAUX;

  classeForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    niveau: ['', Validators.required],
    professeurPrincipalId: [null as number | null]
  });

  ngOnInit() {
    this.enseignantService.getAll().subscribe(e => this.enseignants.set(e));
  }

  onSubmit() {
    if (this.classeForm.invalid) return;

    this.loading = true;
    this.classeService.create(this.classeForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard/classes']),
      error: (err) => {
        this.loading = false;
        this.errorMessage = messageErreur(err, "Échec de la création de la classe.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/classes']);
  }
}
