import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AnneeService } from '../../../../core/services/annee';
import { ClasseService } from '../../../classes/services/classe';
import { BulletinService } from '../../../bulletins/services/bulletin';
import { InscriptionService } from '../../../inscriptions/services/inscription';
import { AnneeScolaire } from '../../../../core/models/annee-scolaire';
import { Classe } from '../../../../core/models/classe';
import { DECISIONS_FIN_ANNEE } from '../../../../core/models/bulletin';
import { messageErreur } from '../../../../core/utils/erreur';

interface LigneReinscription {
  eleveId: number;
  nom: string;
  moyenne: number | null;
  decision: string;
  inclure: boolean;
  redoublant: boolean;
}

/**
 * Années scolaires : création, dates des trimestres, année courante, passage à l'année suivante
 * et réinscription des élèves d'une classe à partir des décisions de fin d'année.
 */
@Component({
  selector: 'app-liste-annees',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './liste-annees.html'
})
export class ListeAnnees implements OnInit {
  private fb = inject(FormBuilder);
  private anneeService = inject(AnneeService);
  private classeService = inject(ClasseService);
  private bulletinService = inject(BulletinService);
  private inscriptionService = inject(InscriptionService);

  annees = signal<AnneeScolaire[]>([]);
  classes = signal<Classe[]>([]);
  loading = signal(true);
  errorMessage = signal('');
  successMessage = signal('');
  enEdition = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    libelle: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{4}$/)]],
    dateDebut: ['', Validators.required],
    finTrimestre1: ['', Validators.required],
    finTrimestre2: ['', Validators.required],
    dateFin: ['', Validators.required]
  });

  // Réinscription
  reinscriptionForm = this.fb.nonNullable.group({
    anneeSource: ['', Validators.required],
    classeSource: [0, [Validators.required, Validators.min(1)]],
    anneeCible: ['', Validators.required],
    classeCible: [0, [Validators.required, Validators.min(1)]]
  });
  lignes = signal<LigneReinscription[]>([]);
  reinscriptionError = signal('');
  reinscriptionSucces = signal('');

  ngOnInit() {
    this.charger();
    this.classeService.getAll().subscribe(c => this.classes.set(c));
  }

  charger() {
    this.anneeService.recharger();
    this.loading.set(true);
    this.anneeService.liste().subscribe({
      next: (a) => {
        this.annees.set(a);
        this.loading.set(false);
        const courante = a.find(x => x.courante);
        const precedente = courante ? a.find(x => x.libelle < courante.libelle) : undefined;
        if (!this.reinscriptionForm.controls.anneeCible.value && courante) {
          this.reinscriptionForm.patchValue({ anneeCible: courante.libelle, anneeSource: precedente?.libelle ?? courante.libelle });
        }
      },
      error: (err) => { this.errorMessage.set(messageErreur(err, 'Impossible de charger les années.')); this.loading.set(false); }
    });
  }

  /** Dates par défaut (1er sept. → 30 juin, trimestres au 20 déc. et 31 mars) dès que le libellé est valide. */
  proposerDates() {
    const lib = this.form.controls.libelle.value;
    const m = /^(\d{4})-(\d{4})$/.exec(lib);
    if (!m || this.enEdition() !== null) return;
    const a = m[1], b = m[2];
    this.form.patchValue({
      dateDebut: `${a}-09-01`, finTrimestre1: `${a}-12-20`,
      finTrimestre2: `${b}-03-31`, dateFin: `${b}-06-30`
    });
  }

  modifier(a: AnneeScolaire) {
    this.enEdition.set(a.id);
    this.form.reset({ libelle: a.libelle, dateDebut: a.dateDebut, finTrimestre1: a.finTrimestre1, finTrimestre2: a.finTrimestre2, dateFin: a.dateFin });
    this.form.controls.libelle.disable();
    this.messages();
  }

  annuler() {
    this.enEdition.set(null);
    this.form.controls.libelle.enable();
    this.form.reset({ libelle: '', dateDebut: '', finTrimestre1: '', finTrimestre2: '', dateFin: '' });
  }

  enregistrer() {
    if (this.form.invalid) return;
    this.messages();
    const v = this.form.getRawValue();
    const id = this.enEdition();
    const requete = id === null ? this.anneeService.create(v) : this.anneeService.update(id, v);
    requete.subscribe({
      next: () => { this.successMessage.set(id === null ? `Année ${v.libelle} créée.` : 'Dates enregistrées.'); this.annuler(); this.charger(); },
      error: (err) => this.errorMessage.set(messageErreur(err, "Échec de l'enregistrement."))
    });
  }

  activer(a: AnneeScolaire) {
    if (!confirm(`Faire de ${a.libelle} l'année courante ? Les saisies (notes, absences, inscriptions) se feront par défaut sur cette année.`)) return;
    this.messages();
    this.anneeService.activer(a.id).subscribe({
      next: () => { this.successMessage.set(`${a.libelle} est maintenant l'année courante.`); this.charger(); },
      error: (err) => this.errorMessage.set(messageErreur(err, "Échec de l'activation."))
    });
  }

  passage() {
    if (!confirm("Passer à l'année scolaire suivante ? Elle sera créée si besoin et deviendra l'année courante. Les données de l'année actuelle sont conservées.")) return;
    this.messages();
    this.anneeService.passage().subscribe({
      next: (a) => {
        this.successMessage.set(`Passage effectué : ${a.libelle} est l'année courante. Réinscrivez maintenant les élèves ci-dessous.`);
        this.reinscriptionForm.patchValue({ anneeCible: a.libelle });
        this.charger();
      },
      error: (err) => this.errorMessage.set(messageErreur(err, 'Échec du passage.'))
    });
  }

  supprimer(a: AnneeScolaire) {
    if (!confirm(`Supprimer l'année ${a.libelle} ?`)) return;
    this.messages();
    this.anneeService.delete(a.id).subscribe({
      next: () => { this.successMessage.set('Année supprimée.'); this.charger(); },
      error: (err) => this.errorMessage.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }

  /** Charge les élèves de la classe d'origine avec leur décision de fin d'année (trimestre 3). */
  chargerReinscription() {
    const { anneeSource, classeSource, classeCible } = this.reinscriptionForm.getRawValue();
    this.reinscriptionError.set('');
    this.reinscriptionSucces.set('');
    this.bulletinService.getDecisions(Number(classeSource), 'Trimestre 3', anneeSource).subscribe({
      next: (lignes) => {
        if (lignes.length === 0) { this.reinscriptionError.set('Aucun élève inscrit dans cette classe pour ' + anneeSource + '.'); }
        const memeClasse = Number(classeSource) === Number(classeCible);
        this.lignes.set(lignes.map(l => {
          const d = (l.decision ?? '').toUpperCase();
          const redouble = d.startsWith('REDOUBL');
          const exclu = d.startsWith('EXCLU');
          const admis = d.startsWith('ADMIS');
          return {
            eleveId: l.eleveId, nom: l.eleveNomComplet, moyenne: l.moyenneGenerale, decision: l.decision ?? '',
            // dans la classe supérieure : les admis ; dans la même classe : les redoublants
            inclure: !exclu && (memeClasse ? redouble : admis || (!d && !memeClasse)),
            redoublant: redouble
          };
        }));
      },
      error: (err) => this.reinscriptionError.set(messageErreur(err, 'Impossible de charger les élèves.'))
    });
  }

  basculer(l: LigneReinscription, champ: 'inclure' | 'redoublant', valeur: boolean) {
    l[champ] = valeur;
    this.lignes.set([...this.lignes()]);
  }

  nombreSelectionnes() {
    return this.lignes().filter(l => l.inclure).length;
  }

  reinscrire() {
    const { anneeCible, classeCible } = this.reinscriptionForm.getRawValue();
    const eleves = this.lignes().filter(l => l.inclure).map(l => ({ eleveId: l.eleveId, redoublant: l.redoublant }));
    if (eleves.length === 0) { this.reinscriptionError.set('Sélectionnez au moins un élève.'); return; }
    const classe = this.classes().find(c => c.id === Number(classeCible))?.nom;
    if (!confirm(`Inscrire ${eleves.length} élève(s) en ${classe} pour ${anneeCible} ?`)) return;
    this.reinscriptionError.set('');
    this.inscriptionService.inscrireLot({ classeId: Number(classeCible), anneeScolaire: anneeCible, eleves }).subscribe({
      next: (crees) => {
        const ignores = eleves.length - crees.length;
        this.reinscriptionSucces.set(`${crees.length} élève(s) inscrit(s) en ${classe} pour ${anneeCible}.` + (ignores > 0 ? ` ${ignores} déjà inscrit(s) cette année ont été ignorés.` : ''));
        this.lignes.set([]);
      },
      error: (err) => this.reinscriptionError.set(messageErreur(err, 'Échec de la réinscription.'))
    });
  }

  decisionsFin = DECISIONS_FIN_ANNEE;

  private messages() {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
