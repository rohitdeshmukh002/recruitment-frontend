import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/overview">
        <span class="brand-mark">h</span>
        <span class="brand-copy"><strong>hireflow</strong><small>RECRUITMENT WORKSPACE</small></span>
      </a>

      <nav class="main-nav" aria-label="Main navigation">
        <a class="nav-link" routerLink="/overview" routerLinkActive="active">Overview</a>
        <a class="nav-link" routerLink="/jobs" routerLinkActive="active">Jobs</a>
        @if (auth.isAuthenticated()) {
          <a class="nav-link" routerLink="/candidates" routerLinkActive="active">Candidates</a>
          <a class="nav-link" routerLink="/applications" routerLinkActive="active">Applications</a>
          <a class="nav-link" routerLink="/interviews" routerLinkActive="active">Interviews</a>
          <a class="nav-link" routerLink="/profile" routerLinkActive="active">Profile</a>
        }
        <a class="nav-link api-nav" routerLink="/api-console" routerLinkActive="active">API console</a>
      </nav>

      <div class="topbar-actions">
        @if (auth.isAuthenticated()) {
          <button type="button" class="user-chip" (click)="signOut()" title="Sign out">
            <span class="avatar">✓</span><span class="user-copy"><strong>Signed in</strong><small>Sign out</small></span>
          </button>
        } @else {
          <a class="button button-dark button-small" routerLink="/login">Sign in</a>
          <a class="button button-primary button-small" routerLink="/register">Create account</a>
        }
      </div>
    </header>

    <main class="page-shell">
      <router-outlet></router-outlet>
      <footer class="page-footer">
        <span><span class="footer-mark">h</span> hireflow</span>
        <span>Backend API playground · <a routerLink="/api-console">Open API console</a></span>
      </footer>
    </main>
  `,
})
export class AppComponent {
  constructor(readonly auth: AuthService, private readonly router: Router) {}

  signOut(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/overview');
  }
}
