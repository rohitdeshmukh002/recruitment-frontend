import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Candidate } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">CANDIDATE SERVICE</span><h1>Candidate directory</h1><p>Protected endpoints use your saved bearer token. Resume uploads are sent as multipart form data.</p></div>
      <span class="endpoint-badge">GET · POST &nbsp; /api/candidates/</span>
    </section>
    @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
    @if (success()) { <div class="inline-success" role="status">{{ success() }}</div> }

    <div class="content-grid page-content-grid">
      <section class="panel list-panel">
        <div class="panel-heading"><div><h3>Talent pool</h3><p>{{ candidates().length }} profiles returned by GET /api/candidates/</p></div><button class="button button-quiet" type="button" (click)="load()" [disabled]="loading()">↻ Refresh</button></div>
        @if (loading()) { <div class="empty-state"><span class="loader"></span> Loading candidates...</div> }
        @else if (candidates().length === 0) { <div class="empty-state"><span class="empty-icon">+</span><strong>No candidates found</strong><span>Add a profile to test the candidate POST endpoint.</span></div> }
        @else {
          <div class="record-list">
            @for (candidate of candidates(); track candidate.id) {
              <article class="record-row"><span class="record-icon candidate-icon">{{ initials(candidate.full_name) }}</span>
                <div class="record-main"><strong>{{ candidate.full_name }}</strong><span>{{ candidate.email }} · {{ candidate.skills || 'Skills not listed' }}</span></div>
                @if (candidate.resume_path) { <span class="status-pill">Resume uploaded</span> }
              </article>
            }
          </div>
        }
      </section>
      <section class="panel form-panel">
        <div class="panel-heading"><div><h3>Add candidate</h3><p>POST multipart/form-data to the candidate service.</p></div></div>
        <form class="stacked-form" (ngSubmit)="create()">
          <label class="field"><span>Full name</span><input name="fullName" [(ngModel)]="form.fullName" required placeholder="Jordan Lee"></label>
          <label class="field"><span>Email</span><input name="email" type="email" [(ngModel)]="form.email" required placeholder="jordan@example.com"></label>
          <label class="field"><span>Skills</span><textarea name="skills" [(ngModel)]="form.skills" rows="3" placeholder="Python, SQL, recruiting"></textarea></label>
          <label class="field"><span>Resume <small class="field-hint">Optional</small></span><input name="resume" type="file" accept=".pdf,.doc,.docx" (change)="selectFile($event)"></label>
          <button type="submit" class="button button-primary button-full" [disabled]="saving() || !form.fullName.trim() || !form.email.trim()">{{ saving() ? 'Sending POST...' : 'Add candidate' }}</button>
        </form>
      </section>
    </div>
  `,
})
export class CandidatesPageComponent implements OnInit {
  readonly candidates = signal<Candidate[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  form = { fullName: '', email: '', skills: '' };
  private resume: File | null = null;

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.api.getCandidates().subscribe({
      next: (candidates) => {
        this.candidates.set(candidates);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not load candidates.'));
        this.loading.set(false);
      },
    });
  }

  selectFile(event: Event): void {
    this.resume = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  create(): void {
    if (this.saving() || !this.form.fullName.trim() || !this.form.email.trim()) return;
    const body = new FormData();
    body.append('full_name', this.form.fullName.trim());
    body.append('email', this.form.email.trim());
    body.append('skills', this.form.skills.trim());
    if (this.resume) body.append('resume', this.resume);

    this.error.set('');
    this.success.set('');
    this.saving.set(true);
    this.api.createCandidate(body).subscribe({
      next: (candidate) => {
        this.candidates.update((items) => [candidate, ...items]);
        this.form = { fullName: '', email: '', skills: '' };
        this.resume = null;
        this.success.set(`POST succeeded. Candidate #${candidate.id} was added.`);
        this.saving.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error, 'Could not add candidate.'));
        this.saving.set(false);
      },
    });
  }

  initials(name: string): string {
    return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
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
