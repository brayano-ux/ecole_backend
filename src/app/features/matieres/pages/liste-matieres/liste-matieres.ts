import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatiereService } from '../../services/matiere';
import { ClasseService } from '../../../classes/services/classe';
import { EnseignantService } from '../../../enseignants/services/enseignant';
import { Matiere, ClasseCoefficient, GroupeMatiere, GROUPES_MATIERE } from '../../../../core/models/matiere';
import { Classe } from '../../../../core/models/classe';
import { Enseignant } from '../../../../core/models/enseignant';
import { messageErreur } from '../../../../core/utils/erreur';

/** Une ligne du tableau « coefficient par classe » du formulaire. */
interface LigneClasse {
  classe: Classe;
  enseignee: boolean;
  coefficient: number;
  enseignantId: number | null;
  competence: string;
}

@Component({
  selector: 'app-liste-matieres',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './liste-matieres.html',
  styleUrl: './liste-matieres.css'
})
export class ListeMatieres implements OnInit {
  private fb = inject(FormBuilder);
  private matiereService = inject(MatiereService);
  private classeService = inject(ClasseService);
  private enseignantService = inject(EnseignantService);

  matieres = signal<Matiere[]>([]);
  classes = signal<Classe[]>([]);
  enseignants = signal<Enseignant[]>([]);
  lignes = signal<LigneClasse[]>([]);
  loading = signal(true);
  saving = signal(false);
  errorMessage = '';
  successMessage = '';
  /** Coefficient à appliquer d'un coup à toutes les classes cochées */
  coefficientCommun = 1;

  /** id de la matière en cours de modification (null : ajout) */
  enEdition: number | null = null;

  matiereForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    groupe: ['' as GroupeMatiere | '', Validators.required]
  });

  groupes = GROUPES_MATIERE;

  libelleGroupe(g?: string | null) {
    return GROUPES_MATIERE.find(x => x.valeur === g)?.libelle ?? 'Matières complémentaires';
  }

  nbCochees = computed(() => this.lignes().filter(l => l.enseignee).length);

  ngOnInit() {
    this.charger();
    this.enseignantService.getAll().subscribe(e => this.enseignants.set(
      [...e].sort((a, b) => `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`))));
    this.classeService.getAll().subscribe(c => {
      this.classes.set([...c].sort((a, b) => a.nom.localeCompare(b.nom)));
      this.preparerLignes(null);
    });
  }

  charger() {
    this.matiereService.getAll().subscribe({
      next: (data) => {
        this.matieres.set(data);
        this.loading.set(false);
      },
      error: (err) => { this.errorMessage = messageErreur(err, 'Impossible de charger les matières.'); this.loading.set(false); }
    });
  }

  /** Une ligne par classe, préremplie avec les coefficients de la matière modifiée. */
  private preparerLignes(m: Matiere | null) {
    this.lignes.set(this.classes().map(classe => {
      const a = m?.classes?.find(x => x.classeId === classe.id);
      return { classe, enseignee: !!a, coefficient: a?.coefficient ?? 1, enseignantId: a?.enseignantId ?? null, competence: a?.competence ?? '' };
    }));
  }

  basculer(l: LigneClasse, coche: boolean) {
    l.enseignee = coche;
    if (coche && this.coefficientCommun > 0 && !l.coefficient) l.coefficient = this.coefficientCommun;
    this.lignes.set([...this.lignes()]);
  }

  toutCocher(coche: boolean) {
    this.lignes.set(this.lignes().map(l => ({ ...l, enseignee: coche })));
  }

  appliquerCoefficient() {
    const c = Number(this.coefficientCommun);
    if (!c || c < 1 || c > 20) return;
    this.lignes.set(this.lignes().map(l => l.enseignee ? { ...l, coefficient: c } : l));
  }

  modifier(m: Matiere) {
    this.enEdition = m.id;
    this.messages();
    this.matiereForm.reset({ nom: m.nom, groupe: m.groupe ?? '' });
    this.preparerLignes(m);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  annulerModification() {
    this.enEdition = null;
    this.matiereForm.reset({ nom: '', groupe: '' });
    this.preparerLignes(null);
  }

  enregistrer() {
    if (this.matiereForm.invalid) {
      this.successMessage = '';
      this.matiereForm.markAllAsTouched();
      this.errorMessage = this.matiereForm.controls.groupe.invalid
        ? 'Choisissez le groupe de la matière (il apparaît sur le bulletin).'
        : 'Indiquez le nom de la matière.';
      return;
    }
    this.messages();
    const choisies = this.lignes().filter(l => l.enseignee);
    if (this.classes().length > 0 && choisies.length === 0) {
      this.errorMessage = 'Cochez au moins une classe où cette matière est enseignée et indiquez son coefficient.';
      return;
    }
    const invalide = choisies.find(l => !(Number(l.coefficient) >= 1 && Number(l.coefficient) <= 20));
    if (invalide) {
      this.errorMessage = `Coefficient invalide pour ${invalide.classe.nom} : entre 1 et 20.`;
      return;
    }
    const classes: ClasseCoefficient[] = choisies.map(l => ({
      classeId: l.classe.id, coefficient: Number(l.coefficient), enseignantId: l.enseignantId,
      competence: l.competence?.trim() || null
    }));
    const { nom } = this.matiereForm.getRawValue();
    const groupe = this.matiereForm.getRawValue().groupe as GroupeMatiere;
    const id = this.enEdition;
    this.saving.set(true);
    const requete = id === null
      ? this.matiereService.create({ nom, groupe, classes })
      : this.matiereService.update(id, { nom, groupe, classes });
    requete.subscribe({
      next: (m) => {
        this.saving.set(false);
        this.matieres.update(liste => (id === null ? [...liste, m] : liste.map(x => x.id === id ? m : x))
          .sort((a, b) => a.nom.localeCompare(b.nom)));
        this.successMessage = id === null
          ? `« ${m.nom} » ajoutée avec ses coefficients dans ${m.classes?.length ?? 0} classe(s).`
          : `« ${m.nom} » modifiée.`;
        this.annulerModification();
      },
      error: (err) => { this.saving.set(false); this.errorMessage = messageErreur(err, "Échec de l'enregistrement."); }
    });
  }

  supprimer(m: Matiere) {
    if (!confirm(`Supprimer la matière « ${m.nom} » et ses coefficients dans toutes les classes ?`)) return;
    this.messages();
    this.matiereService.delete(m.id).subscribe({
      next: () => this.matieres.update(liste => liste.filter(x => x.id !== m.id)),
      error: (err) => this.errorMessage = messageErreur(err, 'Échec de la suppression.')
    });
  }

  private messages() {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
