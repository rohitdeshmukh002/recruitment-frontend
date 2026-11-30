import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Application, Candidate, Interview, Job } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  getJobs(): Observable<Job[]> {
    return this.http.get<Job[]>(`${this.baseUrl}/jobs/`);
  }

  createJob(input: Pick<Job, 'title' | 'description' | 'location'>): Observable<Job> {
    return this.http.post<Job>(`${this.baseUrl}/jobs/`, input);
  }

  getCandidates(): Observable<Candidate[]> {
    return this.http.get<Candidate[]>(`${this.baseUrl}/candidates/`);
  }

  createCandidate(input: FormData): Observable<Candidate> {
    return this.http.post<Candidate>(`${this.baseUrl}/candidates/`, input);
  }

  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>(`${this.baseUrl}/applications/`);
  }

  createApplication(jobId: number, candidateId: number): Observable<Application> {
    return this.http.post<Application>(`${this.baseUrl}/applications/`, {
      job_id: jobId,
      candidate_id: candidateId,
    });
  }

  getInterviews(): Observable<Interview[]> {
    return this.http.get<Interview[]>(`${this.baseUrl}/interviews/`);
  }

  createInterview(applicationId: number, scheduledAt: string, mode: string): Observable<Interview> {
    return this.http.post<Interview>(`${this.baseUrl}/interviews/`, {
      application_id: applicationId,
      scheduled_at: scheduledAt,
      mode,
    });
  }

  getNotifications(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/notifications/`);
  }

  createNotification(message: string): Observable<{ ok: boolean; message: string }> {
    return this.http.post<{ ok: boolean; message: string }>(`${this.baseUrl}/notifications/`, { message });
  }

  request(method: 'GET' | 'POST', path: string, body?: unknown): Observable<HttpResponse<unknown>> {
    const normalizedPath = path.trim();
    if (!normalizedPath.startsWith('/') || normalizedPath.startsWith('//') || normalizedPath.includes('://')) {
      throw new Error('Use an API path beginning with /, for example /jobs/.');
    }

    const url = `${this.baseUrl}${normalizedPath}`;
    return method === 'GET'
      ? this.http.get<unknown>(url, { observe: 'response' })
      : this.http.post<unknown>(url, body ?? {}, { observe: 'response' });
  }
}
