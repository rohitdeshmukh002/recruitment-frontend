import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { ApplicationsPageComponent } from './pages/applications/applications.component';
import { ApiExplorerComponent } from './pages/api-explorer/api-explorer.component';
import { CandidatesPageComponent } from './pages/candidates/candidates.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard.component';
import { InterviewsPageComponent } from './pages/interviews/interviews.component';
import { JobsPageComponent } from './pages/jobs/jobs.component';
import { LoginPageComponent } from './pages/login/login.component';
import { ProfilePageComponent } from './pages/profile/profile.component';
import { RegisterPageComponent } from './pages/register/register.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  { path: 'overview', component: DashboardPageComponent },
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'jobs', component: JobsPageComponent },
  { path: 'candidates', component: CandidatesPageComponent, canActivate: [authGuard] },
  { path: 'applications', component: ApplicationsPageComponent, canActivate: [authGuard] },
  { path: 'interviews', component: InterviewsPageComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfilePageComponent, canActivate: [authGuard] },
  { path: 'api-console', component: ApiExplorerComponent },
  { path: '**', redirectTo: 'overview' },
];
