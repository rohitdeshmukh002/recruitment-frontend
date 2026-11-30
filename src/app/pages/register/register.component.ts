import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="auth-page panel">
      <div class="auth-page-intro">
        <span class="eyebrow">START HIRING</span>
        <h1>Create your account</h1>
        <p>Register through the backend, receive a token, then try the protected API routes.</p>
        <div class="auth-api-hint"><strong>API being tested</strong><code>POST /api/auth/register</code></div>
      </div>
      <form class="stacked-form" (ngSubmit)="submit()">
        @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
        <label class="field"><span>Full name</span><input name="fullName" [(ngModel)]="fullName" required autocomplete="name" placeholder="Alex Morgan"></label>
        <label class="field"><span>Email address</span><input name="email" type="email" [(ngModel)]="email" required autocomplete="email" placeholder="you@company.com"></label>
        <label class="field"><span>Password</span><input name="password" type="password" [(ngModel)]="password" required autocomplete="new-password" placeholder="Choose a password"></label>
        <label class="field"><span>Account role</span>
          <select name="role" [(ngModel)]="role"><option value="recruiter">Recruiter</option><option value="candidate">Candidate</option></select>
        </label>
        <button class="button button-primary button-full" type="submit" [disabled]="busy()">
          {{ busy() ? 'Creating account...' : 'Create account' }}
        </button>
        <p class="form-switch">Already registered? <a routerLink="/login">Sign in</a></p>
      </form>
    </section>
  `,
})
export class RegisterPageComponent {
  fullName = '';
  email = '';
  password = '';
  role = 'recruiter';
  readonly busy = signal(false);
  readonly error = signal('');

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  submit(): void {
    if (this.busy() || !this.fullName.trim() || !this.email.trim() || !this.password) return;
    this.error.set('');
    this.busy.set(true);
    this.auth.register({
      full_name: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role,
    }).subscribe({
      next: () => void this.router.navigateByUrl('/overview'),
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error));
        this.busy.set(false);
      },
      complete: () => this.busy.set(false),
    });
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { detail?: unknown } | null;
      if (typeof body?.detail === 'string') return body.detail;
      if (error.status === 0) return 'Cannot reach the API. Check that Docker services are running.';
    }
    return 'Registration failed. Check the form and try again.';
  }
}
