# Recruitment frontend

Angular application for the recruitment workspace, split into routed pages and
shared API/authentication services.

## Local development

```bash
npm install --legacy-peer-deps
npm start
```

The development server listens on port `4200`. The `/api` base URL is configured
in `src/environments/environment.ts`.

## Pages

| Route | Purpose |
|-------|---------|
| `/overview` | Backend connection and jobs overview |
| `/login` | Calls `POST /api/auth/login` |
| `/register` | Calls `POST /api/auth/register` |
| `/jobs` | List and create jobs |
| `/candidates` | List candidates and submit multipart resume uploads |
| `/applications` | List and create applications |
| `/interviews` | List and schedule interviews |
| `/profile` | Calls `GET /api/users/me` |
| `/api-console` | Send GET/POST requests and inspect status, latency, and response |

Protected routes require a token, which is stored in browser local storage and
attached to API calls by the shared HTTP interceptor. The API console is also
available without signing in for public endpoints such as `GET /jobs/`.
