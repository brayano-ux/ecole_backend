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
    this.classeService.getAll().subscribe(data => this.classes.set(data));
    this.matiereService.getAll().subscribe({
      next: (data) => {
        this.matieres.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onClasseChange() {
    const classeId = this.noteForm.get('classeId')!.value;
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
