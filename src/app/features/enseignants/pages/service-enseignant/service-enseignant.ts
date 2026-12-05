import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EnseignantService } from '../../services/enseignant';
import { ClasseService } from '../../../classes/services/classe';
import { Enseignant } from '../../../../core/models/enseignant';
import { AffectationMatiere } from '../../../../core/models/affectation';
import { Classe } from '../../../../core/models/classe';
import { messageErreur } from '../../../../core/utils/erreur';

/** Service d'un enseignant : matières enseignées par classe et classes dont il est professeur principal. */
@Component({
  selector: 'app-service-enseignant',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './service-enseignant.html'
})
export class ServiceEnseignant implements OnInit {
  private route = inject(ActivatedRoute);
  private enseignantService = inject(EnseignantService);
  private classeService = inject(ClasseService);

  enseignant = signal<Enseignant | null>(null);
  affectations = signal<AffectationMatiere[]>([]);
  classes = signal<Classe[]>([]);
  errorMessage = signal('');

  classesPrincipales = computed(() => this.classes().filter(c => c.professeurPrincipalId === this.enseignant()?.id));
  totalCoefficients = computed(() => this.affectations().reduce((t, a) => t + a.coefficient, 0));

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.enseignantService.getById(id).subscribe({
      next: e => this.enseignant.set(e),
      error: (err) => this.errorMessage.set(messageErreur(err, 'Enseignant introuvable.'))
    });
    this.enseignantService.getAffectations(id).subscribe({
      next: a => this.affectations.set(a),
      error: (err) => this.errorMessage.set(messageErreur(err, 'Impossible de charger les affectations.'))
    });
    this.classeService.getAll().subscribe(c => this.classes.set(c));
  }
}
