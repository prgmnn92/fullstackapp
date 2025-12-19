# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Monorepo fullstack application with React frontend, Express backend, and shared TypeScript types. Features user authentication, collaborative ticket boards with drag-and-drop, and CSV file analysis with data visualization.

## Architecture

### Monorepo Structure (npm workspaces)
```
packages/
├── frontend/     # React + Vite + TailwindCSS + Shadcn UI
├── backend/      # Express + TypeScript + SQLite + Drizzle ORM
└── shared/       # Shared TypeScript types (minimal, types mostly in backend schema)
```

### Backend Architecture
- **Database**: SQLite with Drizzle ORM for type-safe queries
- **Schema**: Relational model with `users`, `boards`, `boardMembers`, `tickets` tables (see `packages/backend/src/db/schema.ts`)
- **Auth**: JWT-based authentication with bcrypt password hashing
- **Routes**: Modular route handlers in `packages/backend/src/routes/` (auth, boards, tickets, csv)
- **Middleware**: Auth middleware uses JWT verification, error handling middleware for consistent API responses

### Frontend Architecture
- **State Management**: Zustand (see `packages/frontend/src/store/authStore.ts`)
- **Routing**: React Router v6 with protected routes
- **UI Components**: Shadcn UI components in `packages/frontend/src/components/ui/`
- **API Client**: Axios with base configuration in `packages/frontend/src/lib/api.ts`
- **Drag-and-Drop**: @dnd-kit for ticket board interactions
- **Charts**: Recharts for CSV data visualization

### Key Data Flow
1. Frontend uses Zustand stores for state management (auth, boards, tickets)
2. API calls go through axios client with automatic JWT token injection
3. Backend auth middleware validates JWT on protected routes
4. Drizzle ORM provides type-safe database access with schema relations
5. CSV uploads are processed in-memory (no persistence)

## Development Commands

### Initial Setup
```bash
# Install all dependencies
npm install

# Setup backend database (first time only)
cd packages/backend
npm run db:generate    # Generate migration files from schema
npm run db:migrate     # Apply migrations to database
cd ../..
```

### Development
```bash
# Quick start with automated setup (recommended)
./dev.sh              # Unix/Mac/Linux
dev.bat               # Windows

# Or run both frontend and backend concurrently
npm run dev

# Run individually
npm run dev:frontend   # Frontend only (http://localhost:5173)
npm run dev:backend    # Backend only (http://localhost:3000)

# Within individual packages
cd packages/frontend
npm run dev            # Vite dev server
npm run build          # TypeScript check + Vite build

cd packages/backend
npm run dev            # tsx watch mode
npm run build          # TypeScript compilation to dist/
npm run start          # Run compiled code
```

### Database Commands (from packages/backend)
```bash
npm run db:generate    # Generate migrations after schema changes
npm run db:migrate     # Apply pending migrations
```

### Production Build
```bash
npm run build          # Builds all workspaces
```

## Environment Configuration

Backend requires `.env` file in `packages/backend/`:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_URL=../../data/app.db
NODE_ENV=development
```

## Database Schema Key Points

- **Users**: Email must be unique, passwords are bcrypt hashed
- **Boards**: Have owners and can be shared with members via `boardMembers` table
- **Board Members**: Junction table with roles ('owner' | 'member')
- **Tickets**: Belong to boards, have status ('todo' | 'in_progress' | 'done'), priority ('low' | 'medium' | 'high')
- **Relations**: Drizzle relations define joins between tables (see `schema.ts` relations exports)

## Common Patterns

### Adding a New API Route
1. Create route handler in `packages/backend/src/routes/`
2. Import and mount in `packages/backend/src/index.ts`
3. Apply auth middleware if route requires authentication
4. Use Drizzle ORM for database operations with existing schema tables

### Adding a New Database Table
1. Define table in `packages/backend/src/db/schema.ts`
2. Define relations if needed
3. Run `npm run db:generate` to create migration
4. Run `npm run db:migrate` to apply migration
5. Update TypeScript types throughout codebase

### Adding a New Frontend Feature
1. Create components in appropriate directory (`pages/`, `components/boards/`, `components/tickets/`)
2. Use existing Shadcn UI components from `components/ui/`
3. Add Zustand store if feature needs state management
4. Update routes in `App.tsx` if new page is needed
5. Use axios client from `lib/api.ts` for API calls

### UI Component Development
- Use Shadcn UI components (button, card, input, label, etc.)
- Follow TailwindCSS + class-variance-authority pattern
- Use `cn()` utility from `lib/utils.ts` for className merging

## Security Notes

This is a **demo application** with basic security. For production:
- Implement rate limiting
- Add email verification
- Add password reset flow
- Use refresh tokens
- Add CSRF protection
- Add input sanitization and validation
- Implement audit logging
- Move sensitive configuration to secure secret management
