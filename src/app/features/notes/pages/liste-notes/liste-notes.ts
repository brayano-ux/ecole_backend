import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { NoteService } from '../../services/note';
import { ClasseService } from '../../../classes/services/classe';
import { MesAffectations } from '../../../../core/services/mes-affectations';
import { Note, SEQUENCES } from '../../../../core/models/note';
import { Classe } from '../../../../core/models/classe';
import { AnneeService } from '../../../../core/services/annee';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-liste-notes',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './liste-notes.html',
  styleUrl: './liste-notes.css'
})
export class ListeNotes implements OnInit {
  private fb = inject(FormBuilder);
  private noteService = inject(NoteService);
  private classeService = inject(ClasseService);
  private mesAffectations = inject(MesAffectations);

  private anneeService = inject(AnneeService);
  sequences = SEQUENCES;
  annees = signal<AnneeScolaire[]>([]);
  enEdition = signal<number | null>(null);
  actionError = signal('');
  classes = signal<Classe[]>([]);
  notes = signal<Note[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  filtreForm = this.fb.nonNullable.group({
    anneeScolaire: [''],
    classeId: [0],
    sequence: [''],
    nom: ['']
  });

  ngOnInit() {
    this.classeService.getAll().subscribe(c => this.mesAffectations.filtrerClasses(c).subscribe(f => this.classes.set(f)));
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe({
      next: (a) => { this.filtreForm.patchValue({ anneeScolaire: a.libelle }); this.chargerNotes(); },
      error: () => this.chargerNotes()
    });
  }

  chargerNotes() {
    this.loading.set(true);
    this.errorMessage.set('');

    const { classeId, sequence, nom, anneeScolaire } = this.filtreForm.getRawValue();

    this.noteService.getAll({
      classeId: classeId || undefined,
      sequence: sequence || undefined,
      nom: nom || undefined,
      anneeScolaire: anneeScolaire || undefined
    }).subscribe({
      next: (data) => {
        this.notes.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(messageErreur(err, 'Impossible de charger les notes.'));
        this.loading.set(false);
      }
    });
  }

  valeurSaisie = '';

  commencerEdition(note: Note) {
    this.valeurSaisie = String(note.valeur);
    this.enEdition.set(note.id);
  }

  enregistrerNote(note: Note) {
    const saisie = String(this.valeurSaisie).trim();
    const valeur = Number(saisie.replace(',', '.'));
    if (saisie === '' || isNaN(valeur) || valeur < 0 || valeur > 20) {
      this.actionError.set('La note doit être comprise entre 0 et 20.');
      return;
    }
    this.actionError.set('');
    this.noteService.update(note.id, {
      eleveId: note.eleveId, matiereId: note.matiereId, valeur,
      sequence: note.sequence, anneeScolaire: note.anneeScolaire
    }).subscribe({
      next: (n) => { this.notes.update(l => l.map(x => x.id === n.id ? n : x)); this.enEdition.set(null); },
      error: (err) => this.actionError.set(messageErreur(err, 'Échec de la modification.'))
    });
  }

  supprimer(id: number) {
    if (!confirm('Supprimer cette note ?')) return;
    this.noteService.delete(id).subscribe({
      next: () => this.notes.update(liste => liste.filter(n => n.id !== id)),
      error: (err) => this.actionError.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }
}
