import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { messageErreur, messageErreurBlob } from '../../../../core/utils/erreur';
import { PaiementService } from '../../services/paiement';
import { Paiement } from '../../../../core/models/paiement';

@Component({
  selector: 'app-liste-paiements',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './liste-paiements.html',
  styleUrl: './liste-paiements.css'
})
export class ListePaiements implements OnInit {
  private paiementService = inject(PaiementService);

  paiements = signal<Paiement[]>([]);
  loading = signal(true);
  errorMessage = signal('');
  /** Erreur d'une action (suppression...) affichée au-dessus de la liste */
  actionError = signal('');

  totalMontant = () => this.paiements().reduce((sum, p) => sum + p.montant, 0);

  ngOnInit() {
    this.paiementService.getAll().subscribe({
      next: (data) => {
        this.paiements.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(messageErreur(err, 'Impossible de charger les paiements.'));
        this.loading.set(false);
      }
    });
  }
  telechargerRecu(id: number) {
    this.paiementService.telechargerRecu(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recu-${id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: async (err) => this.actionError.set(await messageErreurBlob(err, 'Échec de la génération du reçu.'))
    });
  }
  supprimer(id: number) {
    if (!confirm('Supprimer ce paiement ?')) return;
    this.paiementService.delete(id).subscribe({
      next: () => this.paiements.update(liste => liste.filter(p => p.id !== id)),
      error: (err) => this.actionError.set(messageErreur(err, 'Échec de la suppression.'))
    });
  }
}
