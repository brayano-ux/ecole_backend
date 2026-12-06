import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { EtablissementService } from '../../../../core/services/etablissement';
import { Etablissement } from '../../../../core/models/etablissement';
import { messageErreur } from '../../../../core/utils/erreur';

/** En-tête bilingue, chef d'établissement, seuils des mérites, logo et cachet imprimés sur les bulletins. */
@Component({
  selector: 'app-infos-etablissement',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './infos-etablissement.html'
})
export class InfosEtablissement implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(EtablissementService);

  loading = signal(true);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  logo = signal<string | null>(null);
  cachet = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    nomFr: ['', Validators.required],
    nomEn: [''],
    delegationRegionaleFr: [''],
    delegationRegionaleEn: [''],
    delegationDepartementaleFr: [''],
    delegationDepartementaleEn: [''],
    ville: [''],
    telephone: [''],
    boitePostale: [''],
    chefNom: [''],
    chefTitre: [''],
    seuilTableauHonneur: [12, [Validators.required, Validators.min(0), Validators.max(20)]],
    seuilEncouragement: [14, [Validators.required, Validators.min(0), Validators.max(20)]],
    seuilFelicitations: [16, [Validators.required, Validators.min(0), Validators.max(20)]],
    seuilAvertissement: [8, [Validators.required, Validators.min(0), Validators.max(20)]],
    seuilBlame: [6, [Validators.required, Validators.min(0), Validators.max(20)]]
  });

  ngOnInit() {
    this.service.lire().subscribe({
      next: e => { this.remplir(e); this.loading.set(false); },
      error: err => { this.errorMessage.set(messageErreur(err, 'Impossible de charger les informations.')); this.loading.set(false); }
    });
  }

  private remplir(e: Etablissement) {
    const { logo, cachet, ...champs } = e;
    this.form.patchValue(champs as never);
    this.logo.set(logo);
    this.cachet.set(cachet);
  }

  enregistrer() {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set("Le nom de l'établissement est obligatoire et les seuils doivent être entre 0 et 20.");
      return;
    }
    this.saving.set(true);
    const corps: Etablissement = { ...this.form.getRawValue(), logo: this.logo(), cachet: this.cachet() };
    this.service.modifier(corps).subscribe({
      next: e => { this.remplir(e); this.saving.set(false); this.successMessage.set('Informations enregistrées. Elles apparaîtront sur les prochains bulletins.'); },
      error: err => { this.saving.set(false); this.errorMessage.set(messageErreur(err, "Échec de l'enregistrement.")); }
    });
  }

  choisirImage(type: 'logo' | 'cachet', event: Event) {
    const input = event.target as HTMLInputElement;
    const fichier = input.files?.[0];
    input.value = '';
    if (!fichier) return;
    this.errorMessage.set('');
    this.successMessage.set('');
    if (!['image/png', 'image/jpeg'].includes(fichier.type)) {
      this.errorMessage.set('Choisissez une image PNG ou JPEG.');
      return;
    }
    if (fichier.size > 3 * 1024 * 1024) {
      this.errorMessage.set('Image trop lourde (3 Mo maximum).');
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => this.envoyerImage(type, lecteur.result as string);
    lecteur.readAsDataURL(fichier);
  }

  reinitialiserImage(type: 'logo' | 'cachet') {
    this.envoyerImage(type, '');
  }

  private envoyerImage(type: 'logo' | 'cachet', image: string) {
    this.service.image(type, image).subscribe({
      next: e => {
        this.logo.set(e.logo);
        this.cachet.set(e.cachet);
        this.successMessage.set(image ? (type === 'logo' ? 'Logo enregistré.' : 'Cachet enregistré.') : 'Image par défaut rétablie.');
      },
      error: err => this.errorMessage.set(messageErreur(err, "Échec de l'envoi de l'image."))
    });
  }
}
