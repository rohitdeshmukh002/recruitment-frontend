import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Job } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow hero-eyebrow">RECRUITMENT API WORKSPACE</span>
        <h1>Build your team, one great hire at a time.</h1>
        <p>Manage your hiring data or use the API console to send requests and inspect real backend responses.</p>
        <div class="hero-actions">
          <a class="button button-light" routerLink="/api-console">Open API console <span aria-hidden="true">→</span></a>
          <a class="hero-note" routerLink="/register">Create a test account</a>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
        <div class="hero-card"><span class="hero-card-icon">API</span><span class="hero-card-label">BACKEND CONNECTION</span>
          <strong>{{ apiStatus() }}</strong><span class="hero-card-foot"><i></i> {{ apiMessage() }}</span>
        </div>
      </div>
    </section>

    @if (error()) { <div class="inline-error dashboard-error" role="alert">{{ error() }}</div> }

    <section class="stats-grid" aria-label="Recruitment summary">
      <article class="stat-card"><span class="stat-label">Open roles</span><strong>{{ jobs().length }}</strong><span class="stat-foot"><i class="stat-dot dot-indigo"></i> From GET /jobs/</span></article>
      <article class="stat-card"><span class="stat-label">API status</span><strong class="status-text" [class.status-good]="apiStatus() === 'Connected'">{{ apiStatus() }}</strong><span class="stat-foot"><i class="stat-dot dot-teal"></i> API gateway</span></article>
      <article class="stat-card"><span class="stat-label">Authentication</span><strong class="status-text">JWT</strong><span class="stat-foot"><i class="stat-dot dot-orange"></i> Bearer token</span></article>
      <article class="stat-card"><span class="stat-label">Microservices</span><strong class="status-text">7 APIs</strong><span class="stat-foot"><i class="stat-dot dot-purple"></i> Ready to explore</span></article>
    </section>

    <section class="workspace">
      <div class="workspace-heading"><div><span class="eyebrow">GET STARTED</span><h2>Choose an API workflow</h2><p>Each page calls the matching backend endpoint directly.</p></div></div>
      <div class="api-cards">
        @for (card of cards; track card.route) {
          <a class="api-card panel" [routerLink]="card.route">
            <span class="api-card-icon">{{ card.icon }}</span>
            <span class="api-card-title">{{ card.title }}</span>
            <span class="api-card-description">{{ card.description }}</span>
            <code>{{ card.endpoint }}</code>
            <span class="api-card-arrow">→</span>
          </a>
        }
      </div>
    </section>

    <section class="panel dashboard-jobs">
      <div class="panel-heading"><div><h3>Public job listings</h3><p>Live response from GET /api/jobs/</p></div><a class="text-button" routerLink="/jobs">Open jobs page →</a></div>
      @if (loading()) { <div class="empty-state"><span class="loader"></span> Loading jobs from the backend...</div> }
      @else if (jobs().length === 0) { <div class="empty-state"><strong>No jobs returned</strong><span>Create a job after signing in, or test the endpoint in the API console.</span></div> }
      @else {
        <div class="record-list">
          @for (job of jobs().slice(0, 4); track job.id) {
            <article class="record-row"><span class="record-icon role-icon">{{ job.id }}</span><div class="record-main"><strong>{{ job.title }}</strong><span>{{ job.location || 'Location not set' }}</span></div><span class="status-pill">{{ job.status }}</span></article>
          }
        </div>
      }
    </section>
  `,
})
export class DashboardPageComponent implements OnInit {
  readonly jobs = signal<Job[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly apiStatus = signal('Checking...');
  readonly apiMessage = signal('Connecting to your services');

  readonly cards = [
    { icon: '01', title: 'Jobs', endpoint: 'GET /api/jobs/', route: '/jobs', description: 'List public roles or create a new opening.' },
    { icon: '02', title: 'Candidates', endpoint: 'GET /api/candidates/', route: '/candidates', description: 'Add candidate profiles and upload resumes.' },
    { icon: '03', title: 'Applications', endpoint: 'POST /api/applications/', route: '/applications', description: 'Connect candidates with open roles.' },
    { icon: '04', title: 'Interviews', endpoint: 'POST /api/interviews/', route: '/interviews', description: 'Schedule the next conversation.' },
    { icon: '05', title: 'Profile', endpoint: 'GET /api/users/me', route: '/profile', description: 'Inspect the authenticated user response.' },
    { icon: '06', title: 'API console', endpoint: 'GET /api/...  ·  POST /api/...', route: '/api-console', description: 'Send requests and view response codes and bodies.' },
  ];

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.api.getJobs().subscribe({
      next: (jobs) => {
        this.jobs.set(jobs);
        this.apiStatus.set('Connected');
        this.apiMessage.set('Job service responded');
        this.loading.set(false);
      },
      error: () => {
        this.apiStatus.set('Offline');
        this.apiMessage.set('Check Compose services');
        this.error.set('Could not load jobs. Verify the backend containers are running.');
        this.loading.set(false);
      },
    });
  }
}
