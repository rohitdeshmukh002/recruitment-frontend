export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  status: string;
}

export interface Candidate {
  id: number;
  full_name: string;
  email: string;
  skills: string;
  resume_path: string;
}

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  status: string;
}

export interface Interview {
  id: number;
  application_id: number;
  scheduled_at: string;
  mode: string;
  status: string;
}
