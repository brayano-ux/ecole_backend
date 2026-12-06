import { Component, HostListener, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { TokenService } from '../../core/services/token';
import { Auth } from '../../features/auth/services/auth';
import { Role } from '../../core/models/user';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
})
export class DashboardLayout implements OnInit {
  private tokenService = inject(TokenService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private auth = inject(Auth);

  user = this.tokenService.getUser();

  private readonly tous: Role[] = ['ADMIN', 'DIRECTEUR', 'SECRETAIRE', 'ENSEIGNANT'];
  private readonly gestion: Role[] = ['ADMIN', 'DIRECTEUR', 'SECRETAIRE'];

  private readonly tousLesLiens: { label: string; path: string; icon: string; roles: Role[] }[] = [
    { label: 'Tableau de bord', path: '/dashboard', icon: 'fa-solid fa-chart-line', roles: this.tous },
    { label: 'Élèves', path: '/dashboard/eleves', icon: 'fa-solid fa-graduation-cap', roles: this.tous },
    { label: 'Inscriptions', path: '/dashboard/inscriptions', icon: 'fa-solid fa-file-signature', roles: this.tous },
    { label: 'Classes', path: '/dashboard/classes', icon: 'fa-solid fa-school', roles: this.tous },
    { label: 'Matières', path: '/dashboard/matieres', icon: 'fa-solid fa-book', roles: this.tous },
    { label: 'Enseignants', path: '/dashboard/enseignants', icon: 'fa-solid fa-chalkboard-user', roles: this.tous },
    { label: 'Notes', path: '/dashboard/notes', icon: 'fa-solid fa-pen-to-square', roles: this.tous },
    { label: 'Absences', path: '/dashboard/absences', icon: 'fa-solid fa-user-clock', roles: this.tous },
    { label: 'Bulletins', path: '/dashboard/bulletins', icon: 'fa-solid fa-file-lines', roles: this.tous },
    { label: 'Paiements', path: '/dashboard/paiements', icon: 'fa-solid fa-credit-card', roles: this.gestion },
    { label: 'Frais de scolarité', path: '/dashboard/frais', icon: 'fa-solid fa-scale-balanced', roles: this.gestion },
    { label: 'Dépenses', path: '/dashboard/depenses', icon: 'fa-solid fa-money-bill-wave', roles: this.gestion },
    { label: 'Recettes', path: '/dashboard/recettes', icon: 'fa-solid fa-wallet', roles: this.gestion },
    { label: 'Années scolaires', path: '/dashboard/annees', icon: 'fa-solid fa-calendar-days', roles: ['ADMIN', 'DIRECTEUR'] },
    { label: 'Établissement', path: '/dashboard/etablissement', icon: 'fa-solid fa-building-columns', roles: ['ADMIN', 'DIRECTEUR'] },
    { label: 'Comptes', path: '/dashboard/comptes', icon: 'fa-solid fa-users-gear', roles: ['ADMIN'] },
    { label: 'Sauvegardes', path: '/dashboard/sauvegardes', icon: 'fa-solid fa-database', roles: ['ADMIN'] }
  ];

  /** Menu filtré selon le rôle du compte connecté. */
  navItems = this.tousLesLiens.filter(l => !this.user || l.roles.includes(this.user.role));

  sidebarOpen = false;
  userMenuOpen = false;
  mobileView = false; // Valeur par défaut pour le SSR

  ngOnInit() {
    // La fenêtre n'existe que côté navigateur
    if (isPlatformBrowser(this.platformId)) {
      this.mobileView = window.innerWidth < 768;
    }
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar() {
    if (this.mobileView) {
      this.sidebarOpen = false;
    }
  }

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  @HostListener('window:resize')
  onResize() {
    if (isPlatformBrowser(this.platformId)) {
      this.mobileView = window.innerWidth < 768;
      if (!this.mobileView) {
        this.sidebarOpen = false;
      }
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.relative') && this.userMenuOpen) {
      this.userMenuOpen = false;
    }
  }

  logout() {
    this.userMenuOpen = false;
    this.auth.logout();
  }

  libelleRole(role: string): string {
    return ({ ADMIN: 'Administrateur', DIRECTEUR: 'Directeur', SECRETAIRE: 'Secrétaire', ENSEIGNANT: 'Enseignant' } as Record<string, string>)[role] ?? role;
  }
}
