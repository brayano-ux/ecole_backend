import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InscriptionService } from '../../services/inscription';
import { ClasseService } from '../../../classes/services/classe';
import { AnneeService } from '../../../../core/services/annee';
import { Inscription } from '../../../../core/models/inscription';
import { Classe } from '../../../../core/models/classe';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { messageErreur } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-liste-inscriptions',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './liste-inscriptions.html',
  styleUrl: './liste-inscriptions.css'
})
export class ListeInscriptions implements OnInit {
  private inscriptionService = inject(InscriptionService);
  private classeService = inject(ClasseService);
  private anneeService = inject(AnneeService);

  inscriptions = signal<Inscription[]>([]);
  classes = signal<Classe[]>([]);
  annees = signal<AnneeScolaire[]>([]);
  annee = signal('');
  loading = signal(true);
  errorMessage = signal('');
  actionError = signal('');

  enEdition = signal<number | null>(null);
  editClasseId = 0;
  editRedoublant = false;

  ngOnInit() {
    this.classeService.getAll().subscribe(c => this.classes.set(c));
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe({
      next: (a) => { this.annee.set(a.libelle); this.chargerInscriptions(); },
      error: () => this.chargerInscriptions()
    });
  }

  changerAnnee(libelle: string) {
    this.annee.set(libelle);
    this.chargerInscriptions();
  }

  chargerInscriptions() {
    this.loading.set(true);
    this.errorMessage.set('');
    this.inscriptionService.getAll(this.annee() || undefined).subscribe({
      next: (data) => {
        this.inscriptions.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(messageErreur(err, 'Impossible de charger les inscriptions.'));
        this.loading.set(false);
      }
    });
  }

  modifier(i: Inscription) {
    this.editClasseId = i.classeId;
    this.editRedoublant = !!i.redoublant;
    this.enEdition.set(i.id);
  }

  enregistrer(i: Inscription) {
    this.actionError.set('');
    this.inscriptionService.update(i.id, {
      eleveId: i.eleveId, classeId: this.editClasseId, anneeScolaire: i.anneeScolaire,
      dateInscription: i.dateInscription, redoublant: this.editRedoublant
    }).subscribe({
      next: (maj) => { this.inscriptions.update(l => l.map(x => x.id === maj.id ? maj : x)); this.enEdition.set(null); },
      error: (err) => this.actionError.set(messageErreur(err, 'Échec de la modification.'))
    });
  }

  supprimer(id: number) {
    if (!confirm('Supprimer cette inscription ?')) return;
    this.actionError.set('');
    this.inscriptionService.delete(id).subscribe({
      next: () => this.inscriptions.update(liste => liste.filter(i => i.id !== id)),
      error: (err) => this.actionError.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }
}
