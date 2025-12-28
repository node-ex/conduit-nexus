# Nx NestJS + Angular Monorepo Template

## Overview
This is an Nx monorepo containing a NestJS backend API and Angular frontend application.

## Project Structure
```
apps/
  backend/       - NestJS backend API (port 3000)
  frontend/      - Angular frontend (port 5000)
```

## Development

### Run the stack
- **Frontend**: `pnpm nx serve frontend` (runs on port 5000)
- **Backend**: `pnpm nx serve backend` (runs on port 3000)

### Build
```bash
pnpm nx run-many --target=build --all=true
```

### Testing
```bash
pnpm nx test backend
pnpm nx test frontend
```

### Linting
```bash
pnpm nx run-many --target=lint --all=true
```

## Configuration
- Frontend proxies `/api` requests to the backend at localhost:3000
- Angular dev server configured to allow all hosts for Replit environment
- Backend binds to 0.0.0.0:3000

## Recent Changes
- 2025-12-28: Configured for Replit environment
  - Set frontend to port 5000 with host 0.0.0.0 and allowedHosts: true
  - Backend binds to 0.0.0.0:3000
