import { messageErreur } from '../../../../core/utils/erreur';
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { EleveService } from '../../services/eleve';
import { PhotoEleve } from '../../components/photo-eleve/photo-eleve';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-modifier-eleve',
  standalone: true,
  imports: [ReactiveFormsModule, PhotoEleve],
  templateUrl: './modifier-eleve.html',
  styleUrl: './modifier-eleve.css',
})
export class ModifierEleve implements OnInit {
  private fb = inject(FormBuilder);
  private eleveService = inject(EleveService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  eleveId!: number;
  loading = signal(true);
  saving = false;
  errorMessage = '';
  photo = signal<string | null>(null);
  private photoInitiale: string | null = null;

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

  ngOnInit() {
    this.eleveId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.route.snapshot.queryParamMap.get('photo') === 'echec') {
      this.errorMessage = "L'élève a été créé mais sa photo n'a pas pu être envoyée. Choisissez-la à nouveau puis enregistrez.";
    }
    this.eleveService.getPhoto(this.eleveId).subscribe({
      next: (p) => { this.photoInitiale = p.image; this.photo.set(p.image); },
      error: () => {}
    });

    this.eleveService.getById(this.eleveId).subscribe({
      next: (eleve) => {
        this.eleveForm.patchValue(eleve);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage = messageErreur(err, "Impossible de charger cet élève.");
        this.loading.set(false);
      }
    });
  }

  onSubmit() {
    if (this.eleveForm.invalid) return;

    this.saving = true;
    this.errorMessage = '';
    this.eleveService.update(this.eleveId, this.eleveForm.getRawValue()).pipe(
      switchMap(() => this.enregistrerPhoto())
    ).subscribe({
      next: () => this.router.navigate(['/dashboard/eleves']),
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de la mise à jour.");
      }
    });
  }

  /** Envoie la photo seulement si elle a changé. */
  private enregistrerPhoto(): Observable<unknown> {
    const photo = this.photo();
    if (photo === this.photoInitiale) return of(null);
    return photo ? this.eleveService.enregistrerPhoto(this.eleveId, photo) : this.eleveService.supprimerPhoto(this.eleveId);
  }

  annuler() {
    this.router.navigate(['/dashboard/eleves']);
  }
}
