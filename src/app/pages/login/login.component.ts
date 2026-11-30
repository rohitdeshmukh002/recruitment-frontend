import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-page panel">
      <div class="auth-page-intro">
        <span class="eyebrow">WELCOME BACK</span>
        <h1>Sign in to your workspace</h1>
        <p>Use your account to test protected recruitment APIs and manage your hiring data.</p>
        <div class="auth-api-hint"><strong>API being tested</strong><code>POST /api/auth/login</code></div>
      </div>
      <form class="stacked-form" (ngSubmit)="submit()">
        @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
        <label class="field"><span>Email address</span><input name="email" type="email" [(ngModel)]="email" required autocomplete="email" placeholder="you@company.com"></label>
        <label class="field"><span>Password</span><input name="password" type="password" [(ngModel)]="password" required autocomplete="current-password" placeholder="Your password"></label>
        <button class="button button-primary button-full" type="submit" [disabled]="busy()">
          {{ busy() ? 'Signing in...' : 'Sign in' }}
        </button>
        <p class="form-switch">New to Hireflow? <a routerLink="/register">Create an account</a></p>
      </form>
    </section>
  `,
})
export class LoginPageComponent {
  email = '';
  password = '';
  readonly busy = signal(false);
  readonly error = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  submit(): void {
    if (this.busy() || !this.email.trim() || !this.password) return;
    this.error.set('');
    this.busy.set(true);
    this.auth.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const target = returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/overview';
        void this.router.navigateByUrl(target);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Sign-in failed. Check your email and password.'));
        this.busy.set(false);
      },
      complete: () => this.busy.set(false),
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { detail?: unknown } | null;
      if (typeof body?.detail === 'string') return body.detail;
      if (error.status === 0) return 'Cannot reach the API. Check that Docker services are running.';
    }
    return fallback;
  }
}
