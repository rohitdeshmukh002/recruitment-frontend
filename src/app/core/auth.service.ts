import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { TokenResponse, User } from './models';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  full_name: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenSignal = signal(localStorage.getItem('recruitment_access_token') ?? '');
  readonly token = this.tokenSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal().length > 0);

  constructor(private readonly http: HttpClient) {}

  login(input: LoginInput): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/login`, input)
      .pipe(tap((response) => this.saveToken(response.access_token)));
  }

  register(input: RegisterInput): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/register`, input)
      .pipe(tap((response) => this.saveToken(response.access_token)));
  }

  currentUser(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/users/me`);
  }

  logout(): void {
    localStorage.removeItem('recruitment_access_token');
    this.tokenSignal.set('');
  }

  private saveToken(token: string): void {
    localStorage.setItem('recruitment_access_token', token);
    this.tokenSignal.set(token);
  }
}
