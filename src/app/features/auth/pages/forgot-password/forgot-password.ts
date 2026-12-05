import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Pas d'envoi d'email dans cette version : le mot de passe est réinitialisé
 * par un administrateur depuis la page Comptes.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {}
