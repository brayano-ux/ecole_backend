import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Utilisateur } from '../../services/utilisateur';
import { TokenService } from '../../../../core/services/token';
import { ROLES, Role, User } from '../../../../core/models/user';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-liste-utilisateurs',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './liste-utilisateurs.html',
  styleUrl: './liste-utilisateurs.css',
})
export class ListeUtilisateurs implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(Utilisateur);
  private tokenService = inject(TokenService);

  roles = ROLES;
  moi = this.tokenService.getUser();
  comptes = signal<User[]>([]);
  loading = signal(true);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  /** null : création ; sinon id du compte modifié */
  enEdition = signal<number | null>(null);
  /** id du compte dont on réinitialise le mot de passe */
  reinitialisation = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['SECRETAIRE' as Role, Validators.required],
    motDePasse: ['', [Validators.minLength(8)]]
  });

  mdpForm = this.fb.nonNullable.group({
    motDePasse: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit() {
    this.charger();
  }

  charger() {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (data) => { this.comptes.set(data); this.loading.set(false); },
      error: (err) => { this.errorMessage.set(messageErreur(err, 'Impossible de charger les comptes.')); this.loading.set(false); }
    });
  }

  libelleRole(role: string) {
    return ROLES.find(r => r.value === role)?.label ?? role;
  }

  modifier(c: User) {
    this.enEdition.set(c.id);
    this.reinitialisation.set(null);
    this.form.reset({ nom: c.nom, email: c.email ?? '', role: c.role, motDePasse: '' });
    this.messages();
  }

  annuler() {
    this.enEdition.set(null);
    this.form.reset({ nom: '', email: '', role: 'SECRETAIRE', motDePasse: '' });
  }

  enregistrer() {
    if (this.form.invalid) return;
    const { nom, email, role, motDePasse } = this.form.getRawValue();
    const id = this.enEdition();
    if (id === null && motDePasse.length < 8) {
      this.errorMessage.set('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    this.saving.set(true);
    this.messages();
    const requete = id === null
      ? this.service.create({ nom, email, role, motDePasse })
      : this.service.update(id, { nom, email, role });
    requete.subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set(id === null ? 'Compte créé.' : 'Compte modifié.');
        this.annuler();
        this.charger();
      },
      error: (err) => { this.saving.set(false); this.errorMessage.set(messageErreur(err, "Échec de l'enregistrement.")); }
    });
  }

  ouvrirReinitialisation(c: User) {
    this.reinitialisation.set(c.id);
    this.mdpForm.reset({ motDePasse: '' });
    this.messages();
  }

  reinitialiser() {
    const id = this.reinitialisation();
    if (id === null || this.mdpForm.invalid) return;
    this.service.reinitialiserMotDePasse(id, this.mdpForm.getRawValue().motDePasse).subscribe({
      next: () => {
        this.reinitialisation.set(null);
        this.successMessage.set("Mot de passe réinitialisé. Communiquez-le à l'utilisateur, qui pourra le changer dans Mon profil.");
      },
      error: (err) => this.errorMessage.set(messageErreur(err, 'Échec de la réinitialisation.'))
    });
  }

  supprimer(c: User) {
    if (!confirm(`Supprimer le compte de ${c.nom} ? Cette personne ne pourra plus se connecter.`)) return;
    this.messages();
    this.service.delete(c.id).subscribe({
      next: () => { this.comptes.update(l => l.filter(x => x.id !== c.id)); this.successMessage.set('Compte supprimé.'); },
      error: (err) => this.errorMessage.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }

  private messages() {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
