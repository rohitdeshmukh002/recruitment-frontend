import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { User } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">USER SERVICE</span><h1>My profile</h1><p>View the authenticated user returned by the backend.</p></div>
      <span class="endpoint-badge">GET &nbsp; /api/users/me</span>
    </section>
    @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
    <section class="panel profile-card">
      @if (loading()) { <div class="empty-state"><span class="loader"></span> Calling GET /api/users/me...</div> }
      @else {
        @if (user(); as profile) {
          <span class="profile-avatar">{{ initials(profile.full_name || profile.email) }}</span>
          <div class="profile-detail"><span>Full name</span><strong>{{ profile.full_name || 'Not set' }}</strong></div>
          <div class="profile-detail"><span>Email</span><strong>{{ profile.email }}</strong></div>
          <div class="profile-detail"><span>Role</span><strong class="status-pill">{{ profile.role }}</strong></div>
          <div class="profile-detail"><span>User ID</span><strong>#{{ profile.id }}</strong></div>
          <div class="profile-response"><span class="eyebrow">RESPONSE MODEL</span><pre>{{ profile | json }}</pre></div>
        }
      }
    </section>
  `,
})
export class ProfilePageComponent implements OnInit {
  readonly user = signal<User | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor(private readonly auth: AuthService) {}

  ngOnInit(): void {
    this.auth.currentUser().subscribe({
      next: (user) => {
        this.user.set(user);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  initials(value: string): string {
    return value.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { detail?: unknown } | null;
      if (typeof body?.detail === 'string') return body.detail;
      if (error.status === 0) return 'Cannot reach the API. Check the Docker services.';
    }
    return 'Could not load your profile.';
  }
}
