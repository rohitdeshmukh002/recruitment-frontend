import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Application, Candidate, Interview, Job } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">INTERVIEW SERVICE</span><h1>Interview schedule</h1><p>Schedule interviews against real applications and see the API response.</p></div>
      <span class="endpoint-badge">GET · POST &nbsp; /api/interviews/</span>
    </section>
    @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
    @if (success()) { <div class="inline-success" role="status">{{ success() }}</div> }

    <div class="content-grid page-content-grid">
      <section class="panel list-panel">
        <div class="panel-heading"><div><h3>Upcoming conversations</h3><p>{{ interviews().length }} interviews returned by the backend</p></div><button class="button button-quiet" type="button" (click)="load()" [disabled]="loading()">↻ Refresh</button></div>
        @if (loading()) { <div class="empty-state"><span class="loader"></span> Loading interview data...</div> }
        @else if (interviews().length === 0) { <div class="empty-state"><span class="empty-icon">+</span><strong>No interviews scheduled</strong><span>Create an application, then schedule an interview.</span></div> }
        @else {
          <div class="record-list">
            @for (interview of interviews(); track interview.id) {
              <article class="record-row"><span class="record-icon interview-icon">{{ interview.scheduled_at | date:'d' }}</span>
                <div class="record-main"><strong>{{ interview.scheduled_at | date:'MMM d, y · h:mm a' }}</strong><span>{{ applicationLabel(interview.application_id) }} · {{ interview.mode }}</span></div>
                <span class="status-pill">{{ interview.status }}</span>
              </article>
            }
          </div>
        }
      </section>
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Schedule an interview</h3><p>POST JSON to the interview service.</p></div></div>
        <form class="stacked-form" (ngSubmit)="create()">
          <label class="field"><span>Application</span><select name="application" [(ngModel)]="applicationId" required><option [ngValue]="null" disabled>Select application</option>@for (application of applications(); track application.id) { <option [ngValue]="application.id">{{ applicationLabel(application.id) }}</option> }</select></label>
          <label class="field"><span>Date and time</span><input name="scheduledAt" type="datetime-local" [(ngModel)]="scheduledAt" required></label>
          <label class="field"><span>Format</span><select name="mode" [(ngModel)]="mode"><option value="online">Online</option><option value="onsite">On-site</option><option value="phone">Phone</option></select></label>
          @if (!loading() && applications().length === 0) { <p class="form-hint">Create an application first to enable interview scheduling.</p> }
          <button type="submit" class="button button-primary button-full" [disabled]="loading() || saving() || applicationId === null || !scheduledAt">{{ saving() ? 'Sending POST...' : 'Schedule interview' }}</button>
        </form>
      </section>
    </div>
  `,
})
export class InterviewsPageComponent implements OnInit {
  readonly interviews = signal<Interview[]>([]);
  readonly applications = signal<Application[]>([]);
  readonly jobs = signal<Job[]>([]);
  readonly candidates = signal<Candidate[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  applicationId: number | null = null;
  scheduledAt = '';
  mode = 'online';

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      interviews: this.api.getInterviews(),
      applications: this.api.getApplications(),
      jobs: this.api.getJobs(),
      candidates: this.api.getCandidates(),
    }).subscribe({
      next: (result) => {
        this.interviews.set(result.interviews);
        this.applications.set(result.applications);
        this.jobs.set(result.jobs);
        this.candidates.set(result.candidates);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load interview data.'));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    if (this.loading() || this.saving() || this.applicationId === null || !this.scheduledAt) return;
    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    this.api.createInterview(this.applicationId, new Date(this.scheduledAt).toISOString(), this.mode).subscribe({
      next: (interview) => {
        this.interviews.update((items) => [interview, ...items]);
        this.success.set(`POST succeeded. Interview #${interview.id} was scheduled.`);
        this.applicationId = null;
        this.scheduledAt = '';
        this.mode = 'online';
        this.saving.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not schedule interview.'));
        this.saving.set(false);
      },
    });
  }

  applicationLabel(id: number): string {
    const application = this.applications().find((item) => item.id === id);
    if (!application) return `Application #${id}`;
    const candidate = this.candidates().find((item) => item.id === application.candidate_id);
    const job = this.jobs().find((item) => item.id === application.job_id);
    return `${candidate?.full_name ?? `Candidate #${application.candidate_id}`} · ${job?.title ?? `Job #${application.job_id}`}`;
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
