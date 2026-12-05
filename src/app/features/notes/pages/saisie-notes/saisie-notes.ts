import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NoteService } from '../../services/note';
import { ClasseService } from '../../../classes/services/classe';
import { MatiereService } from '../../../matieres/services/matiere';
import { Classe } from '../../../../core/models/classe';
import { Eleve } from '../../../../core/models/eleve';
import { Matiere } from '../../../../core/models/matiere';
import { SEQUENCES } from '../../../../core/models/note';
import { AnneeService } from '../../../../core/services/annee';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { messageErreur } from '../../../../core/utils/erreur';
import { MesAffectations } from '../../../../core/services/mes-affectations';
import { AffectationMatiere } from '../../../../core/models/affectation';

@Component({
  selector: 'app-saisie-notes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './saisie-notes.html',
  styleUrl: './saisie-notes.css'
})
export class SaisieNotes implements OnInit {
  private fb = inject(FormBuilder);
  private noteService = inject(NoteService);
  private classeService = inject(ClasseService);
  private matiereService = inject(MatiereService);
  private router = inject(Router);
  private anneeService = inject(AnneeService);
  private mesAffectations = inject(MesAffectations);
  /** null : toutes les matières ; sinon attributions de l'enseignant connecté */
  restrictions = signal<AffectationMatiere[] | null>(null);
  classeChoisie = signal(0);
  matieresProposees = computed(() => {
    const r = this.restrictions();
    const classeId = this.classeChoisie();
    if (r !== null) return this.matieres().filter(m => r.some(a => a.classeId === classeId && a.matiereId === m.id));
    if (!classeId) return this.matieres();
    // Matières enseignées dans la classe choisie (celles qui y ont un coefficient),
    // plus les anciennes matières encore rattachées à aucune classe
    return this.matieres().filter(m => !m.classes?.length || m.classes.some(a => a.classeId === classeId));
  });

  /** Coefficient de la matière dans la classe choisie. */
  coefficientDans(m: Matiere) {
    return m.classes?.find(a => a.classeId === this.classeChoisie())?.coefficient ?? m.coefficient;
  }
  annees = signal<AnneeScolaire[]>([]);
  successMessage = '';

  sequences = SEQUENCES;
  classes = signal<Classe[]>([]);
  matieres = signal<Matiere[]>([]);
  elevesDeLaClasse = signal<Eleve[]>([]);
  loading = signal(true);
  saving = false;
  errorMessage = '';

  // Filtre de recherche sur le nom, appliqué à elevesDeLaClasse
  rechercheEleve = signal('');
  elevesFiltres = computed(() => {
    const recherche = this.rechercheEleve().toLowerCase();
    if (!recherche) return this.elevesDeLaClasse();
    return this.elevesDeLaClasse().filter(e =>
      `${e.prenom} ${e.nom}`.toLowerCase().includes(recherche)
    );
  });

  noteForm = this.fb.nonNullable.group({
    classeId: [0, Validators.required],
    eleveId: [0, [Validators.required, Validators.min(1)]],
    matiereId: [0, [Validators.required, Validators.min(1)]],
    valeur: [0, [Validators.required, Validators.min(0), Validators.max(20)]],    sequence: ['Séquence 1', Validators.required],
    anneeScolaire: ['', Validators.required]
  });

  ngOnInit() {
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe(a => this.noteForm.patchValue({ anneeScolaire: a.libelle }));
    this.mesAffectations.restrictions().subscribe(r => {
      this.restrictions.set(r);
      if (r !== null && r.length === 0) {
        this.errorMessage = "Aucune classe ne vous est attribuée. Demandez à la direction de vous affecter vos matières (Matières > Affecter).";
      }
    });
    this.classeService.getAll().subscribe(c => this.mesAffectations.filtrerClasses(c).subscribe(f => this.classes.set(f)));
    this.matiereService.getAll().subscribe({
      next: (data) => {
        this.matieres.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onClasseChange() {
    const classeId = Number(this.noteForm.get('classeId')!.value);
    this.classeChoisie.set(classeId);
    this.noteForm.patchValue({ matiereId: 0 });
    const anneeScolaire = this.noteForm.get('anneeScolaire')!.value;

    if (!classeId || !anneeScolaire) {
      this.elevesDeLaClasse.set([]);
      return;
    }

    // Réinitialise l'élève sélectionné à chaque changement de classe
    this.noteForm.patchValue({ eleveId: 0 });
    this.rechercheEleve.set('');

    this.classeService.getEleves(classeId, anneeScolaire).subscribe({
      next: (data) => this.elevesDeLaClasse.set(data),
      error: (err) => this.errorMessage = messageErreur(err, "Impossible de charger les élèves de cette classe.")
    });
  }

  onSubmit() {
    if (this.noteForm.invalid) return;

    const { eleveId, matiereId, valeur, sequence, anneeScolaire } = this.noteForm.getRawValue();

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.noteService.create({ eleveId, matiereId, valeur, sequence, anneeScolaire }).subscribe({
      next: (n) => {
        this.saving = false;
        this.successMessage = `Note enregistrée : ${n.eleveNomComplet} — ${n.matiereNom} — ${n.valeur}/20 (${n.sequence}).`;
        // Reste sur la page pour enchaîner la saisie d'un autre élève de la même classe
        this.noteForm.patchValue({ eleveId: 0, valeur: 0 });
        this.rechercheEleve.set('');
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = messageErreur(err, "Échec de l'enregistrement.");
      }
    });
  }

  terminer() {
    this.router.navigate(['/dashboard/notes']);
  }
}
