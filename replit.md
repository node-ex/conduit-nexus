# Conduit - RealWorld Blogging Platform

## Overview
This is a full-stack implementation of the RealWorld "Conduit" blogging platform specification. It features an Angular frontend and NestJS backend in an Nx monorepo, with PostgreSQL database using TypeORM.

## Project Structure
```
apps/
  backend/       - NestJS backend API (port 3000)
    src/
      auth/      - JWT authentication (login, register, guards)
      users/     - User profiles and follow/unfollow
      articles/  - Articles CRUD, favorites, comments, tags
      entities/  - TypeORM entities (User, Article, Comment, Tag)
  frontend/      - Angular frontend (port 5000)
    src/app/
      pages/     - Route components (home, login, register, article, editor, profile, settings)
      services/  - API services (auth, articles, profiles, tags)
      components/- Shared components (navbar, footer, article-preview)
      guards/    - Route guards for auth
      models/    - TypeScript interfaces
```

## Features
- User authentication (JWT-based login/register)
- Article management with markdown support
- Comments on articles
- Tag filtering
- Favorites (like articles)
- User profiles with follow/unfollow
- Personal feed (articles from followed users)

## Development

### Run the stack
- **Frontend**: `pnpm nx serve frontend` (runs on port 5000)
- **Backend**: `pnpm nx serve backend` (runs on port 3000)

### Build for production
```bash
pnpm nx build backend
pnpm nx build frontend
```

### Testing
```bash
pnpm nx test backend
pnpm nx test frontend
```

## Configuration
- Frontend proxies `/api` requests to the backend at localhost:3000
- Angular dev server configured to allow all hosts for Replit environment
- Backend binds to 0.0.0.0:3000
- PostgreSQL database via DATABASE_URL environment variable
- JWT secret via JWT_SECRET environment variable

## API Endpoints
- `POST /api/users` - Register new user
- `POST /api/users/login` - Login
- `GET /api/user` - Get current user
- `PUT /api/user` - Update user settings
- `GET /api/profiles/:username` - Get user profile
- `POST /api/profiles/:username/follow` - Follow user
- `DELETE /api/profiles/:username/follow` - Unfollow user
- `GET /api/articles` - List articles (with filters)
- `GET /api/articles/feed` - Personal feed
- `GET /api/articles/:slug` - Get single article
- `POST /api/articles` - Create article
- `PUT /api/articles/:slug` - Update article
- `DELETE /api/articles/:slug` - Delete article
- `POST /api/articles/:slug/favorite` - Favorite article
- `DELETE /api/articles/:slug/favorite` - Unfavorite article
- `GET /api/articles/:slug/comments` - Get comments
- `POST /api/articles/:slug/comments` - Add comment
- `DELETE /api/articles/:slug/comments/:id` - Delete comment
- `GET /api/tags` - Get all tags

## Recent Changes
- 2025-12-28: Full RealWorld Conduit implementation
  - Complete NestJS backend with all API endpoints
  - Complete Angular frontend with all pages
  - TypeORM entities with PostgreSQL
  - JWT authentication
  - Conduit Bootstrap theme styling
