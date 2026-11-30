import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Application, Candidate, Job } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">APPLICATION SERVICE</span><h1>Applications</h1><p>Connect an existing candidate to a job and inspect the pipeline response.</p></div>
      <span class="endpoint-badge">GET · POST &nbsp; /api/applications/</span>
    </section>
    @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
    @if (success()) { <div class="inline-success" role="status">{{ success() }}</div> }

    <div class="content-grid page-content-grid">
      <section class="panel list-panel">
        <div class="panel-heading"><div><h3>Application pipeline</h3><p>{{ applications().length }} applications returned by the backend</p></div><button class="button button-quiet" type="button" (click)="load()" [disabled]="loading()">↻ Refresh</button></div>
        @if (loading()) { <div class="empty-state"><span class="loader"></span> Loading application data...</div> }
        @else if (applications().length === 0) { <div class="empty-state"><span class="empty-icon">+</span><strong>No applications yet</strong><span>Create one after adding a job and a candidate.</span></div> }
        @else {
          <div class="record-list">
            @for (application of applications(); track application.id) {
              <article class="record-row"><span class="record-icon application-icon">A{{ application.id }}</span>
                <div class="record-main"><strong>{{ candidateName(application.candidate_id) }}</strong><span>{{ jobTitle(application.job_id) }} · ID {{ application.id }}</span></div>
                <span class="status-pill">{{ application.status }}</span>
              </article>
            }
          </div>
        }
      </section>
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Create application</h3><p>POST JSON to the applications service.</p></div></div>
        @if (jobs().length === 0 || candidates().length === 0) {
          <div class="empty-state setup-hint"><strong>Prepare test data first</strong><span>Add a job and a candidate before submitting.</span></div>
        }
        <form class="stacked-form" (ngSubmit)="create()">
          <label class="field"><span>Job</span><select name="job" [(ngModel)]="jobId" required><option [ngValue]="null" disabled>Select job</option>@for (job of jobs(); track job.id) { <option [ngValue]="job.id">{{ job.title }} (#{{ job.id }})</option> }</select></label>
          <label class="field"><span>Candidate</span><select name="candidate" [(ngModel)]="candidateId" required><option [ngValue]="null" disabled>Select candidate</option>@for (candidate of candidates(); track candidate.id) { <option [ngValue]="candidate.id">{{ candidate.full_name }} (#{{ candidate.id }})</option> }</select></label>
          <button type="submit" class="button button-primary button-full" [disabled]="loading() || saving() || jobId === null || candidateId === null">{{ saving() ? 'Sending POST...' : 'Create application' }}</button>
        </form>
      </section>
    </div>
  `,
})
export class ApplicationsPageComponent implements OnInit {
  readonly applications = signal<Application[]>([]);
  readonly jobs = signal<Job[]>([]);
  readonly candidates = signal<Candidate[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  jobId: number | null = null;
  candidateId: number | null = null;

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      applications: this.api.getApplications(),
      jobs: this.api.getJobs(),
      candidates: this.api.getCandidates(),
    }).subscribe({
      next: (result) => {
        this.applications.set(result.applications);
        this.jobs.set(result.jobs);
        this.candidates.set(result.candidates);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load application data.'));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    if (this.loading() || this.saving() || this.jobId === null || this.candidateId === null) return;
    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    this.api.createApplication(this.jobId, this.candidateId).subscribe({
      next: (application) => {
        this.applications.update((items) => [application, ...items]);
        this.success.set(`POST succeeded. Application #${application.id} was created.`);
        this.jobId = null;
        this.candidateId = null;
        this.saving.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not create application.'));
        this.saving.set(false);
      },
    });
  }

  candidateName(id: number): string {
    return this.candidates().find((candidate) => candidate.id === id)?.full_name ?? `Candidate #${id}`;
  }

  jobTitle(id: number): string {
    return this.jobs().find((job) => job.id === id)?.title ?? `Job #${id}`;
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
