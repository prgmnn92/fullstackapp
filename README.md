# Fullstack Ticket Board & CSV Analyzer

A demonstration fullstack application featuring:
- User authentication (signup/login)
- Collaborative ticket board system with drag-and-drop
- CSV file upload and chart visualization

## Tech Stack

### Frontend
- React 18 + Vite
- TailwindCSS + Shadcn UI
- @dnd-kit for drag-and-drop
- Recharts for data visualization
- Zustand for state management

### Backend
- Node.js + Express + TypeScript
- SQLite + Drizzle ORM
- JWT authentication
- Multer for file uploads
- CSV parsing

## Project Structure

```
fullstackapp/
├── packages/
│   ├── frontend/    # React application
│   ├── backend/     # Express API
│   └── shared/      # Shared TypeScript types
└── data/            # Database and sample files
```

## Setup

### Quick Start (Recommended)

Use the provided development script that handles everything automatically:

```bash
# Unix/Mac/Linux
./dev.sh

# Windows
dev.bat
```

The script will automatically:
- Install dependencies if needed
- Create `.env` file from example
- Setup the database with migrations
- Start both frontend and backend servers

### Manual Setup

1. Install dependencies:
```bash
npm install
```

2. Setup backend environment:
```bash
# Copy the example env file
cp packages/backend/.env.example packages/backend/.env
# Edit packages/backend/.env and update JWT_SECRET
```

3. Setup backend database:
```bash
cd packages/backend
npm run db:generate
npm run db:migrate
cd ../..
```

4. Start development servers:
```bash
npm run dev
```

This will start:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Features

### Authentication
- User signup and login
- JWT token-based authentication
- Protected routes

### Ticket Board
- Create and manage boards
- Share boards with other users
- Create tickets with title, description, priority
- Assign tickets to board members
- Drag-and-drop tickets between status columns (Todo, In Progress, Done)

### CSV Analyzer
- Drag-and-drop CSV file upload
- Data visualization with bar, pie, and line charts
- In-memory processing (no data persistence)

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user

### Boards
- `GET /api/boards` - List user's boards
- `POST /api/boards` - Create board
- `GET /api/boards/:id` - Get board details
- `POST /api/boards/:id/members` - Share board

### Tickets
- `POST /api/boards/:boardId/tickets` - Create ticket
- `PUT /api/tickets/:id` - Update ticket
- `PATCH /api/tickets/:id/status` - Update ticket status
- `PATCH /api/tickets/:id/assign` - Assign ticket

### CSV
- `POST /api/csv/upload` - Upload and parse CSV file

## Development

```bash
# Install all dependencies
npm install

# Run frontend only
npm run dev:frontend

# Run backend only
npm run dev:backend

# Run both concurrently
npm run dev

# Build for production
npm run build
```

## Environment Variables

Create `.env` file in `packages/backend/`:

```env
PORT=3000
JWT_SECRET=your-secret-key-here
DATABASE_URL=../../data/app.db
```

## Security Note

This is a **demo application**. Security features are basic and suitable for demonstration purposes only. For production use, implement:
- Rate limiting
- Email verification
- Password reset flow
- Refresh tokens
- CSRF protection
- Input sanitization
- Audit logging

## License

MIT
