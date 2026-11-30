import { CommonModule } from '@angular/common';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

interface ApiExample {
  label: string;
  method: 'GET' | 'POST';
  path: string;
  body: string;
}

interface ApiResult {
  status: number;
  durationMs: number;
  body: unknown;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">BACKEND TEST TOOL</span><h1>API console</h1><p>Send a request to the API gateway and inspect the real status, duration, and response body.</p></div>
      <span class="endpoint-badge">BASE URL &nbsp; /api</span>
    </section>

    <div class="api-console-grid">
      <section class="panel api-request-panel">
        <div class="panel-heading"><div><h3>Request</h3><p>Bearer token is added automatically when signed in.</p></div></div>
        <label class="field"><span>Example endpoint</span>
          <select name="example" [ngModel]="selectedExample" (ngModelChange)="chooseExample($event)">
            @for (example of examples; track example.label) { <option [ngValue]="example">{{ example.label }}</option> }
          </select>
        </label>
        <div class="request-line">
          <label class="field method-field"><span>Method</span><select name="method" [(ngModel)]="method"><option value="GET">GET</option><option value="POST">POST</option></select></label>
          <label class="field path-field"><span>Path</span><div class="path-input"><span>/api</span><input name="path" [(ngModel)]="path" spellcheck="false" placeholder="/jobs/"></div></label>
        </div>
        @if (method === 'POST') {
          <label class="field"><span>JSON request body</span><textarea name="body" [(ngModel)]="body" rows="10" spellcheck="false"></textarea></label>
        }
        <div class="api-request-actions">
          <button class="button button-primary" type="button" (click)="send()" [disabled]="loading()">{{ loading() ? 'Sending request...' : 'Send request' }}</button>
          <span class="request-auth" [class.auth-on]="hasToken()">{{ hasToken() ? 'Bearer token attached' : 'No token · public endpoints only' }}</span>
        </div>
        @if (error()) { <div class="inline-error" role="alert">{{ error() }}</div> }
        <div class="console-hint">
          <strong>Protected endpoints</strong>
          <span>Register or sign in first. Candidate creation uses multipart file data, so use the Candidates page for that request.</span>
        </div>
      </section>

      <section class="panel api-response-panel">
        <div class="panel-heading"><div><h3>Response</h3><p>Backend response preview</p></div>
          @if (result(); as response) { <span class="response-status" [class.response-failed]="response.status >= 400">{{ response.status }} {{ response.status < 400 ? 'OK' : 'ERROR' }}</span> }
        </div>
        @if (result(); as response) {
          <div class="response-meta"><span>{{ method }} /api{{ path }}</span><span>{{ response.durationMs }} ms</span></div>
          <pre class="response-code">{{ response.body | json }}</pre>
        } @else {
          <div class="empty-state response-empty"><span class="empty-icon">↗</span><strong>No response yet</strong><span>Choose an endpoint and send a request to test your backend.</span></div>
        }
        <div class="endpoint-list">
          <span class="eyebrow">AVAILABLE SERVICES</span>
          <code>auth · users · jobs · candidates · applications · interviews · notifications</code>
        </div>
      </section>
    </div>
  `,
})
export class ApiExplorerComponent {
  readonly examples: ApiExample[] = [
    { label: 'List jobs · public', method: 'GET', path: '/jobs/', body: '' },
    { label: 'Create job · auth required', method: 'POST', path: '/jobs/', body: '{\n  "title": "Backend Engineer",\n  "description": "Build APIs",\n  "location": "Remote"\n}' },
    { label: 'Register account', method: 'POST', path: '/auth/register', body: '{\n  "email": "new.person@example.com",\n  "password": "password123",\n  "full_name": "New Person",\n  "role": "recruiter"\n}' },
    { label: 'Login', method: 'POST', path: '/auth/login', body: '{\n  "email": "new.person@example.com",\n  "password": "password123"\n}' },
    { label: 'Get current user · auth required', method: 'GET', path: '/users/me', body: '' },
    { label: 'List users · auth required', method: 'GET', path: '/users/', body: '' },
    { label: 'List candidates · auth required', method: 'GET', path: '/candidates/', body: '' },
    { label: 'List applications · auth required', method: 'GET', path: '/applications/', body: '' },
    { label: 'Create application · auth required', method: 'POST', path: '/applications/', body: '{\n  "job_id": 1,\n  "candidate_id": 1\n}' },
    { label: 'List interviews · auth required', method: 'GET', path: '/interviews/', body: '' },
    { label: 'Schedule interview · auth required', method: 'POST', path: '/interviews/', body: '{\n  "application_id": 1,\n  "scheduled_at": "2026-12-01T10:00:00",\n  "mode": "online"\n}' },
    { label: 'List notifications · auth required', method: 'GET', path: '/notifications/', body: '' },
    { label: 'Create notification · auth required', method: 'POST', path: '/notifications/', body: '{\n  "message": "Test notification"\n}' },
  ];

  method: 'GET' | 'POST' = this.examples[0].method;
  path = this.examples[0].path;
  body = this.examples[0].body;
  selectedExample = this.examples[0];
  readonly loading = signal(false);
  readonly error = signal('');
  readonly result = signal<ApiResult | null>(null);

  constructor(private readonly api: ApiService, private readonly auth: AuthService) {}

  hasToken(): boolean {
    return this.auth.isAuthenticated();
  }

  chooseExample(example: ApiExample): void {
    this.selectedExample = example;
    this.method = example.method;
    this.path = example.path;
    this.body = example.body;
    this.result.set(null);
    this.error.set('');
  }

  send(): void {
    if (this.loading()) return;
    this.error.set('');

    let requestBody: unknown = undefined;
    if (this.method === 'POST') {
      try {
        requestBody = JSON.parse(this.body) as unknown;
      } catch {
        this.error.set('Request body is not valid JSON.');
        return;
      }
    }

    let request: Observable<HttpResponse<unknown>>;
    try {
      request = this.api.request(this.method, this.path, requestBody);
    } catch (error: unknown) {
      this.error.set(error instanceof Error ? error.message : 'Invalid API path.');
      return;
    }

    const startedAt = performance.now();
    this.loading.set(true);
    request.subscribe({
      next: (body) => {
        this.result.set({
          status: body.status,
          durationMs: Math.round(performance.now() - startedAt),
          body: body.body,
        });
        this.loading.set(false);
      },
      error: (error: unknown) => {
        const status = error instanceof HttpErrorResponse ? error.status : 0;
        const body = error instanceof HttpErrorResponse ? error.error : { message: 'Unexpected request failure' };
        this.result.set({ status, durationMs: Math.round(performance.now() - startedAt), body });
        this.loading.set(false);
      },
    });
  }
}
