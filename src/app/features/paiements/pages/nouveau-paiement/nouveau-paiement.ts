import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { PaiementService } from '../../services/paiement';
import { EleveService } from '../../../eleves/services/eleve';
import { AnneeService } from '../../../../core/services/annee';
import { Eleve } from '../../../../core/models/eleve';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { messageErreur } from '../../../../core/utils/erreur';

/** Création et modification d'un paiement (route nouveau ou modifier/:id). */
@Component({
  selector: 'app-nouveau-paiement',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './nouveau-paiement.html',
  styleUrl: './nouveau-paiement.css'
})
export class NouveauPaiement implements OnInit {
  private fb = inject(FormBuilder);
  private paiementService = inject(PaiementService);
  private eleveService = inject(EleveService);
  private anneeService = inject(AnneeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  eleves = signal<Eleve[]>([]);
  annees = signal<AnneeScolaire[]>([]);
  loading = signal(true);
  saving = false;
  errorMessage = '';
  loadError = '';

  paiementForm = this.fb.nonNullable.group({
    eleveId: [0, [Validators.required, Validators.min(1)]],
    montant: [0, [Validators.required, Validators.min(1)]],
    motif: ['', Validators.required],
    modePaiement: ['Espèces', Validators.required],
    datePaiement: [new Date().toISOString().slice(0, 10), Validators.required],
    anneeScolaire: ['']
  });

  ngOnInit() {
    this.loadError = '';
    const param = this.route.snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;

    this.anneeService.liste().subscribe(a => this.annees.set(a));
    if (!this.id) {
      this.anneeService.courante().subscribe(a => {
        if (!this.paiementForm.controls.anneeScolaire.value) this.paiementForm.patchValue({ anneeScolaire: a.libelle });
      });
    }
    this.eleveService.getAll().subscribe({
      next: (data) => {
        this.eleves.set(data);
        if (!this.id) { this.loading.set(false); return; }
        this.paiementService.getById(this.id).subscribe({
          next: (p) => {
            this.paiementForm.patchValue({ ...p, anneeScolaire: p.anneeScolaire ?? '' });
            this.loading.set(false);
          },
          error: (err) => { this.loadError = messageErreur(err, 'Paiement introuvable.'); this.loading.set(false); }
        });
      },
      error: (err) => { this.loadError = messageErreur(err, 'Impossible de charger les élèves.'); this.loading.set(false); }
    });
  }

  onSubmit() {
    if (this.paiementForm.invalid) return;
    this.saving = true;
    this.errorMessage = '';
    const valeur = { ...this.paiementForm.getRawValue() };
    const requete = this.id
      ? this.paiementService.update(this.id, valeur)
      : this.paiementService.create(valeur);
    requete.subscribe({
      next: () => this.router.navigate(['/dashboard/paiements']),
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de l'enregistrement.");
      }
    });
  }

  annuler() {
    this.router.navigate(['/dashboard/paiements']);
  }
}
