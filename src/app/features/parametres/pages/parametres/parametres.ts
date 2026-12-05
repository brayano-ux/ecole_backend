import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Auth } from '../../../auth/services/auth';
import { TokenService } from '../../../../core/services/token';
import { ROLES, User } from '../../../../core/models/user';
import { messageErreur } from '../../../../core/utils/erreur';

function confirmationIdentique(group: AbstractControl): ValidationErrors | null {
  const a = group.get('nouveauMotDePasse')?.value;
  const b = group.get('confirmation')?.value;
  return a && b && a !== b ? { differents: true } : null;
}

/** Mon profil : informations du compte connecté et changement de mot de passe. */
@Component({
  selector: 'app-parametres',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './parametres.html',
  styleUrl: './parametres.css',
})
export class Parametres implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private tokenService = inject(TokenService);

  compte = signal<User | null>(this.tokenService.getUser());
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  form = this.fb.nonNullable.group({
    ancienMotDePasse: ['', Validators.required],
    nouveauMotDePasse: ['', [Validators.required, Validators.minLength(8)]],
    confirmation: ['', Validators.required]
  }, { validators: confirmationIdentique });

  ngOnInit() {
    this.auth.moi().subscribe({ next: (u) => this.compte.set(u), error: () => {} });
  }

  libelleRole(role?: string) {
    return ROLES.find(r => r.value === role)?.label ?? role ?? '';
  }

  changer() {
    if (this.form.invalid) return;
    const { ancienMotDePasse, nouveauMotDePasse } = this.form.getRawValue();
    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.auth.changerMotDePasse(ancienMotDePasse, nouveauMotDePasse).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.successMessage.set('Mot de passe modifié.');
      },
      error: (err) => { this.saving.set(false); this.errorMessage.set(messageErreur(err, 'Échec du changement de mot de passe.')); }
    });
  }
}
