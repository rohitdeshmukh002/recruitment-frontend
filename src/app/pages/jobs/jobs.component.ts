import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Job } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">JOBS SERVICE</span><h1>Job openings</h1><p>Browse public roles or create one using the authenticated API.</p></div>
      <span class="endpoint-badge">GET · POST &nbsp; /api/jobs/</span>
    </section>
    @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
    @if (success()) { <div class="inline-success" role="status">{{ success() }}</div> }

    <div class="content-grid page-content-grid">
      <section class="panel list-panel">
        <div class="panel-heading"><div><h3>All openings</h3><p>{{ jobs().length }} jobs returned by the backend</p></div><button class="button button-quiet" type="button" (click)="load()" [disabled]="loading()">↻ Refresh</button></div>
        @if (loading()) { <div class="empty-state"><span class="loader"></span> Calling GET /api/jobs/...</div> }
        @else if (jobs().length === 0) { <div class="empty-state"><span class="empty-icon">+</span><strong>No jobs found</strong><span>Publish a role using the form.</span></div> }
        @else {
          <div class="record-list">
            @for (job of jobs(); track job.id) {
              <article class="record-row">
                <span class="record-icon role-icon">{{ job.id }}</span>
                <div class="record-main"><strong>{{ job.title }}</strong><span>{{ job.location || 'Location not set' }} · {{ job.description || 'No description' }}</span></div>
                <span class="status-pill">{{ job.status }}</span>
              </article>
            }
          </div>
        }
      </section>
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Create a job</h3><p>POST a new role to the jobs service.</p></div></div>
        @if (auth.isAuthenticated()) {
          <form class="stacked-form" (ngSubmit)="create()">
            <label class="field"><span>Job title</span><input name="title" [(ngModel)]="form.title" required placeholder="Backend Engineer"></label>
            <label class="field"><span>Location</span><input name="location" [(ngModel)]="form.location" placeholder="Remote"></label>
            <label class="field"><span>Description</span><textarea name="description" [(ngModel)]="form.description" rows="4" placeholder="Role details"></textarea></label>
            <button type="submit" class="button button-primary button-full" [disabled]="saving() || !form.title.trim()">{{ saving() ? 'Sending POST...' : 'Create job' }}</button>
          </form>
        } @else {
          <div class="sign-in-prompt"><span class="prompt-icon">↗</span><strong>Sign in to create jobs</strong><p>Job listing is public, but creating a role requires a bearer token.</p><a class="button button-primary" routerLink="/login">Sign in</a></div>
        }
      </section>
    </div>
  `,
})
export class JobsPageComponent implements OnInit {
  readonly jobs = signal<Job[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  form = { title: '', description: '', location: 'Remote' };

  constructor(readonly auth: AuthService, private readonly api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.api.getJobs().subscribe({
      next: (jobs) => {
        this.jobs.set(jobs);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load jobs.'));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    if (this.saving() || !this.auth.isAuthenticated() || !this.form.title.trim()) return;
    this.error.set('');
    this.success.set('');
    this.saving.set(true);
    this.api.createJob({
      title: this.form.title.trim(),
      description: this.form.description.trim(),
      location: this.form.location.trim(),
    }).subscribe({
      next: (job) => {
        this.jobs.update((jobs) => [job, ...jobs]);
        this.form = { title: '', description: '', location: 'Remote' };
        this.success.set(`POST succeeded. Job #${job.id} was created.`);
        this.saving.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not create job.'));
        this.saving.set(false);
      },
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { detail?: unknown } | null;
      if (typeof body?.detail === 'string') return body.detail;
      if (error.status === 0) return 'Cannot reach the API. Check the Docker services.';
    }
    return fallback;
  }
}
