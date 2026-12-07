import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormControl, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BulletinService } from '../../services/bulletin';
import { EleveService } from '../../../eleves/services/eleve';
import { ClasseService } from '../../../classes/services/classe';
import { AnneeService } from '../../../../core/services/annee';
import { TokenService } from '../../../../core/services/token';
import { Eleve } from '../../../../core/models/eleve';
import { Classe } from '../../../../core/models/classe';
import { AnneeScolaire, TRIMESTRES, SEQUENCES_PAR_TRIMESTRE } from '../../../../core/models/annee-scolaire';
import { Bulletin, BulletinInfos, DECISIONS_FIN_ANNEE, LigneDecision, MODELES_BULLETIN, ModeleBulletin } from '../../../../core/models/bulletin';
import { messageErreur, messageErreurBlob, telechargerBlob } from '../../../../core/utils/erreur';

@Component({
  selector: 'app-liste-bulletins',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './liste-bulletins.html',
  styleUrl: './liste-bulletins.css'
})
export default class ListeBulletins implements OnInit {
  private fb = inject(FormBuilder);
  private bulletinService = inject(BulletinService);
  private eleveService = inject(EleveService);
  private classeService = inject(ClasseService);
  private anneeService = inject(AnneeService);
  private tokenService = inject(TokenService);

  trimestres = TRIMESTRES;
  /** Périodes de bulletin : chaque trimestre, ou chacune de ses deux séquences */
  sequencesParTrimestre = SEQUENCES_PAR_TRIMESTRE;
  decisionsPossibles = [...DECISIONS_FIN_ANNEE, 'Travail satisfaisant', 'Doit fournir plus d\'efforts', 'Avertissement travail', 'Blâme'];
  /** Seule la direction enregistre les décisions (règle aussi appliquée par le serveur). */
  peutDecider = this.tokenService.hasRole('ADMIN', 'DIRECTEUR');

  eleves = signal<Eleve[]>([]);
  classes = signal<Classe[]>([]);
  annees = signal<AnneeScolaire[]>([]);
  bulletin = signal<Bulletin | null>(null);
  infos = signal<BulletinInfos | null>(null);
  loading = false;
  generatingPdf = false;
  generatingZip = false;
  errorMessage = '';
  infoMessage = '';

  rechercheForm = this.fb.nonNullable.group({
    eleveId: [0, [Validators.required, Validators.min(1)]],
    trimestre: ['Trimestre 1', Validators.required],
    anneeScolaire: ['', Validators.required]
  });

  complementForm = this.fb.group({
    absencesJustifiees: [null as number | null, Validators.min(0)],
    absencesNonJustifiees: [null as number | null, Validators.min(0)],
    retards: [0, Validators.min(0)],
    discipline: ['Aucune sanction.'],
    appreciationGenerale: [''],
    decision: [''],
    exclusionJours: [0, Validators.min(0)],
    consignesHeures: [0, Validators.min(0)],
    avertissementConduite: [false],
    blameConduite: [false],
    exclusionDefinitive: [false]
  });

  /** Modèle du PDF (général ou technique), commun au bulletin individuel et à la classe ; mémorisé sur ce poste. */
  modeles = MODELES_BULLETIN;
  modele = new FormControl<ModeleBulletin>(
    localStorage.getItem('modeleBulletin') === 'TECHNIQUE' ? 'TECHNIQUE' : 'GENERAL', { nonNullable: true });
  private memoModele = this.modele.valueChanges.subscribe(v => localStorage.setItem('modeleBulletin', v));

  /** « 1er », « 1re », « 15e » */
  rangTexte(rang: number | null | undefined, sexe?: string): string {
    if (rang == null) return '—';
    if (rang === 1) return sexe === 'F' ? '1re' : '1er';
    return rang + 'e';
  }

  lignesDuGroupe(b: Bulletin, groupe: string) {
    return b.matieres.filter(m => m.groupe === groupe);
  }

  classeForm = this.fb.nonNullable.group({
    classeId: [0, [Validators.required, Validators.min(1)]],
    trimestre: ['Trimestre 1', Validators.required],
    anneeScolaire: ['', Validators.required]
  });

  decisionForm = this.fb.nonNullable.group({
    classeId: [0, [Validators.required, Validators.min(1)]],
    trimestre: ['Trimestre 3', Validators.required],
    anneeScolaire: ['', Validators.required]
  });

  lignesDecision = signal<LigneDecision[]>([]);
  decisionsSaisies: Record<number, string> = {};
  chargementDecisions = false;
  decisionError = '';
  decisionSucces = '';

  ngOnInit() {
    this.eleveService.getAll().subscribe(data => this.eleves.set(data));
    this.classeService.getAll().subscribe(data => this.classes.set(data));
    this.anneeService.liste().subscribe(a => this.annees.set(a));
    this.anneeService.courante().subscribe(a => {
      const annee = { anneeScolaire: a.libelle };
      this.rechercheForm.patchValue(annee);
      this.classeForm.patchValue(annee);
      this.decisionForm.patchValue(annee);
      const t = this.trimestreCourant(a);
      this.rechercheForm.patchValue({ trimestre: t });
      this.classeForm.patchValue({ trimestre: t });
    });
  }

  /** Trimestre en cours d'après les dates de l'année. */
  private trimestreCourant(a: AnneeScolaire): string {
    const auj = new Date().toISOString().slice(0, 10);
    if (auj <= a.finTrimestre1) return 'Trimestre 1';
    if (auj <= a.finTrimestre2) return 'Trimestre 2';
    return 'Trimestre 3';
  }

  genererApercu() {
    if (this.rechercheForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    this.infoMessage = '';
    this.bulletin.set(null);
    this.infos.set(null);
    const { eleveId, trimestre, anneeScolaire } = this.rechercheForm.getRawValue();
    this.bulletinService.getBulletin(eleveId, trimestre, anneeScolaire).subscribe({
      next: (data) => {
        this.bulletin.set(data);
        this.loading = false;
        this.chargerInfos();
      },
      error: (err) => {
        this.errorMessage = messageErreur(err, "Impossible de générer ce bulletin (vérifiez que l'élève est inscrit et a des notes pour cette période).");
        this.loading = false;
      }
    });
  }

  /** Préremplit le conseil de classe avec ce qui est enregistré, sinon avec les absences relevées. */
  private chargerInfos() {
    const { eleveId, trimestre, anneeScolaire } = this.rechercheForm.getRawValue();
    this.bulletinService.getInfos(eleveId, trimestre, anneeScolaire).subscribe({
      next: (inf) => {
        this.infos.set(inf);
        this.complementForm.reset({
          absencesJustifiees: inf.absencesJustifiees ?? inf.heuresJustifieesRelevees,
          absencesNonJustifiees: inf.absencesNonJustifiees ?? inf.heuresNonJustifieesRelevees,
          retards: inf.retards ?? 0,
          discipline: inf.discipline || 'Aucune sanction.',
          appreciationGenerale: inf.appreciationGenerale ?? '',
          decision: inf.decision ?? '',
          exclusionJours: inf.exclusionJours ?? 0,
          consignesHeures: inf.consignesHeures ?? 0,
          avertissementConduite: !!inf.avertissementConduite,
          blameConduite: !!inf.blameConduite,
          exclusionDefinitive: !!inf.exclusionDefinitive
        });
      },
      error: () => {}
    });
  }

  private requeteComplete() {
    const { eleveId, trimestre, anneeScolaire } = this.rechercheForm.getRawValue();
    const c = this.complementForm.getRawValue();
    return {
      eleveId, trimestre, anneeScolaire,
      absencesJustifiees: c.absencesJustifiees,
      absencesNonJustifiees: c.absencesNonJustifiees,
      retards: c.retards ?? 0,
      discipline: c.discipline ?? '',
      appreciationGenerale: c.appreciationGenerale ?? '',
      decision: c.decision ?? '',
      exclusionJours: c.exclusionJours ?? 0,
      consignesHeures: c.consignesHeures ?? 0,
      avertissementConduite: !!c.avertissementConduite,
      blameConduite: !!c.blameConduite,
      exclusionDefinitive: !!c.exclusionDefinitive,
      modele: this.modele.value
    };
  }

  enregistrerInfos() {
    this.errorMessage = '';
    this.infoMessage = '';
    this.bulletinService.enregistrerInfos(this.requeteComplete()).subscribe({
      next: (inf) => { this.infos.set(inf); this.infoMessage = 'Informations du conseil enregistrées.'; },
      error: (err) => this.errorMessage = messageErreur(err, "Échec de l'enregistrement.")
    });
  }

  telechargerPdf() {
    this.generatingPdf = true;
    this.errorMessage = '';
    this.infoMessage = '';
    this.bulletinService.genererPdf(this.requeteComplete()).subscribe({
      next: (blob) => {
        telechargerBlob(blob, `bulletin-${this.bulletin()?.eleveNomComplet ?? 'eleve'}.pdf`);
        this.generatingPdf = false;
        this.chargerInfos();
      },
      error: async (err) => {
        this.errorMessage = await messageErreurBlob(err, 'Échec de la génération du PDF.');
        this.generatingPdf = false;
      }
    });
  }

  genererBulletinsClasse() {
    if (this.classeForm.invalid) return;
    const { classeId, trimestre, anneeScolaire } = this.classeForm.getRawValue();
    this.generatingZip = true;
    this.errorMessage = '';
    this.bulletinService.genererPdfClasse(Number(classeId), trimestre, anneeScolaire, this.modele.value).subscribe({
      next: (blob) => {
        const classe = this.classes().find(c => c.id === Number(classeId))?.nom ?? 'classe';
        telechargerBlob(blob, `bulletins-${classe}-${trimestre}.zip`.replace(/\s+/g, '-'));
        this.generatingZip = false;
      },
      error: async (err) => {
        this.errorMessage = await messageErreurBlob(err, 'Échec de la génération des bulletins de la classe.');
        this.generatingZip = false;
      }
    });
  }

  chargerDecisions() {
    if (this.decisionForm.invalid) return;
    const { classeId, trimestre, anneeScolaire } = this.decisionForm.getRawValue();
    this.chargementDecisions = true;
    this.decisionError = '';
    this.decisionSucces = '';
    this.bulletinService.getDecisions(Number(classeId), trimestre, anneeScolaire).subscribe({
      next: (lignes) => this.afficherDecisions(lignes),
      error: (err) => {
        this.chargementDecisions = false;
        this.lignesDecision.set([]);
        this.decisionError = messageErreur(err, 'Impossible de charger les décisions.');
      }
    });
  }

  private afficherDecisions(lignes: LigneDecision[]) {
    this.chargementDecisions = false;
    this.lignesDecision.set(lignes);
    this.decisionsSaisies = {};
    lignes.forEach(l => this.decisionsSaisies[l.eleveId] = l.decision ?? '');
    if (lignes.length === 0) this.decisionError = 'Aucun élève inscrit dans cette classe pour cette année.';
  }

  /** Préremplit les décisions vides : moyenne ≥ 10 → admis, sinon redouble. */
  proposerDecisions() {
    for (const l of this.lignesDecision()) {
      if (this.decisionsSaisies[l.eleveId]) continue;
      if (l.moyenneGenerale === null) continue;
      this.decisionsSaisies[l.eleveId] = l.moyenneGenerale >= 10 ? DECISIONS_FIN_ANNEE[0] : DECISIONS_FIN_ANNEE[1];
    }
    this.lignesDecision.set([...this.lignesDecision()]);
  }

  enregistrerDecisions() {
    const { classeId, trimestre, anneeScolaire } = this.decisionForm.getRawValue();
    this.decisionError = '';
    this.decisionSucces = '';
    this.bulletinService.enregistrerDecisions({
      classeId: Number(classeId), trimestre, anneeScolaire,
      decisions: this.lignesDecision().map(l => ({ eleveId: l.eleveId, decision: this.decisionsSaisies[l.eleveId] ?? '' }))
    }).subscribe({
      next: (lignes) => { this.afficherDecisions(lignes); this.decisionSucces = 'Décisions enregistrées.'; },
      error: (err) => this.decisionError = messageErreur(err, "Échec de l'enregistrement des décisions.")
    });
  }
}
