import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { InstallationService } from '../../services/installation';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {
  errorMessage = '';
  loading = false;

  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private installation = inject(InstallationService);

  /** Premier lancement (aucun compte) : écran de configuration. */
  ngOnInit() {
    this.installation.etat().subscribe({
      next: e => { if (e.aInstaller) this.router.navigate(['/installation']); },
      error: () => {}
    });
  }

  /** Page demandée avant la redirection vers la connexion. */
  private retour = this.route.snapshot.queryParamMap.get('retour');
  infoMessage = this.route.snapshot.queryParamMap.has('expire')
    ? 'Votre session a expiré. Veuillez vous reconnecter.'
    : this.route.snapshot.queryParamMap.has('restauree')
      ? 'Les données ont été restaurées. Reconnectez-vous.'
      : '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';
    this.infoMessage = '';
    const { email, motDePasse } = this.loginForm.value;

    this.authService.login(email!.trim(), motDePasse!, this.retour).subscribe({
      next: () => this.loading = false,
      error: (err) => {
        this.loading = false;
        this.errorMessage = messageErreur(err, 'Email ou mot de passe incorrect.');
      }
    });
  }
}
