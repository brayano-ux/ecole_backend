import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { InstallationService } from '../../services/installation';
import { TokenService } from '../../../../core/services/token';
import { messageErreur } from '../../../../core/utils/erreur';

function memesMotsDePasse(groupe: AbstractControl): ValidationErrors | null {
  const mdp = groupe.get('motDePasse')?.value;
  const conf = groupe.get('confirmation')?.value;
  return mdp && conf && mdp !== conf ? { differents: true } : null;
}

/** Premier lancement : nom de l'établissement et compte administrateur. */
@Component({
  selector: 'app-installation',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './installation.html'
})
export class Installation implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(InstallationService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  enCours = signal(false);
  errorMessage = signal('');
  /** Poste du réseau : la première configuration se fait sur le PC serveur */
  surAutrePoste = signal(false);

  form = this.fb.nonNullable.group({
    nomEtablissement: ['', Validators.required],
    nomEtablissementEn: [''],
    ville: [''],
    telephone: [''],
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    confirmation: ['', Validators.required]
  }, { validators: memesMotsDePasse });

  ngOnInit() {
    // Déjà configurée : retour à la connexion
    this.service.etat().subscribe({
      next: e => {
        if (!e.aInstaller) this.router.navigate(['/login']);
        else this.surAutrePoste.set(!e.installationIci);
      },
      error: () => {}
    });
  }

  installer() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(this.form.hasError('differents')
        ? 'Les deux mots de passe ne sont pas identiques.'
        : 'Complétez les champs obligatoires (mot de passe : 8 caractères minimum).');
      return;
    }
    this.enCours.set(true);
    this.errorMessage.set('');
    const { confirmation, ...donnees } = this.form.getRawValue();
    this.service.installer({ ...donnees, email: donnees.email.trim() }).subscribe({
      next: r => {
        this.tokenService.setSession(r.token, r.user);
        this.router.navigateByUrl('/dashboard/etablissement');
      },
      error: err => {
        this.enCours.set(false);
        this.errorMessage.set(messageErreur(err, "La configuration a échoué."));
      }
    });
  }
}
