# LeadFlow - Lead Management Tool

A lightweight, single-screen CRM for sales reps to track leads, log discussions, and manage follow-ups efficiently.

## Features

✨ **Core Features:**
- **Lead Management**: Create, view, and manage leads with status tracking
- **Discussion Timeline**: Full discussion history for each lead with timestamps
- **Follow-up Reminders**: Set follow-up dates and get pinned alerts for today's and overdue follow-ups
- **Status Tracking**: Update lead status through intuitive UI
- **Search & Filter**: Find leads by name, company, or filter by status
- **Overdue Highlighting**: Clearly see overdue follow-ups in red

🎯 **Bonus Features:**
- Search leads by name or company
- Overdue follow-ups highlighted in red
- Today's follow-ups pinned at the top
- Docker Compose setup for easy deployment
- Seed script with sample data

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite (fast build tool)
- Tailwind CSS (styling)
- React Query (data fetching)
- Lucide React (icons)

**Backend:**
- Node.js with Express
- TypeScript
- SQLite (for simplicity and portability)
- CORS enabled

## Prerequisites

- Node.js 18+ and npm
- (Optional) Docker and Docker Compose

## Quick Start

### Option 1: Local Development

#### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Run database migrations and seed data
npm run seed

# Start development server
npm run dev
```

The backend will start on `http://localhost:3000`

#### Frontend Setup (in a new terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### Option 2: Docker Compose

```bash
# Build and start all services
docker-compose up --build

# The app will be available at http://localhost:3001
# Backend API at http://localhost:3000

# To seed the database, run:
docker-compose exec backend npm run seed
```

## Environment Variables

### Backend (.env)

```env
PORT=3000
NODE_ENV=development
DATABASE_PATH=./data/leadflow.db
CLIENT_URL=http://localhost:5173
```

See `backend/.env.example` for more details.

## API Endpoints

### Leads
- `GET /api/leads` - Get all leads (with optional filters)
  - Query params: `status`, `search`
- `GET /api/leads/:id` - Get single lead
- `POST /api/leads` - Create new lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### Discussions
- `GET /api/discussions/lead/:leadId` - Get discussions for a lead
- `GET /api/discussions/:id` - Get single discussion
- `POST /api/discussions` - Create new discussion
- `PUT /api/discussions/:id` - Update discussion
- `DELETE /api/discussions/:id` - Delete discussion

## Project Structure

```
.
├── backend/                    # Express API server
│   ├── src/
│   │   ├── server.ts          # Express app setup
│   │   ├── db.ts              # Database initialization
│   │   ├── seed.ts            # Seed script
│   │   └── routes/
│   │       ├── leads.ts       # Lead endpoints
│   │       └── discussions.ts # Discussion endpoints
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── frontend/                   # React application
│   ├── src/
│   │   ├── main.tsx           # Entry point
│   │   ├── App.tsx            # Main component
│   │   ├── components/        # React components
│   │   │   ├── LeadList.tsx
│   │   │   ├── TimelineDialog.tsx
│   │   │   ├── AddLeadDialog.tsx
│   │   │   └── ...
│   │   ├── hooks/
│   │   │   └── useApi.ts      # React Query hooks
│   │   └── utils/
│   │       └── date.ts        # Date utilities
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── docker-compose.yml         # Docker Compose configuration
└── README.md                  # This file
```

## Usage

### Adding a Lead
1. Click the **"Add Lead"** button in the top-right
2. Fill in the lead name (required), company, and phone (optional)
3. The lead will be created with "New" status

### Managing Leads
1. **Click any lead** to open the timeline dialog
2. **Add discussions** - Type notes about your interactions
3. **Set follow-ups** - Optionally set a follow-up date/time for each discussion
4. **Update status** - Click status badges in the dialog to change status
5. **View history** - All discussions are shown in reverse chronological order

### Filtering & Searching
- Use status buttons to filter leads
- Use the search bar to find leads by name or company
- Today's and overdue follow-ups are automatically pinned at the top

## Database Schema

### Leads Table
```sql
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  followUpDate DATETIME,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Discussions Table
```sql
CREATE TABLE discussions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  leadId INTEGER NOT NULL,
  note TEXT NOT NULL,
  followUpDate DATETIME,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (leadId) REFERENCES leads(id) ON DELETE CASCADE
);
```

## Scripts

### Backend Scripts
- `npm run dev` - Start development server with auto-reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run built application
- `npm run seed` - Populate database with sample data

### Frontend Scripts
- `npm run dev` - Start Vite dev server
- `npm run build` - Build optimized production bundle
- `npm run preview` - Preview production build

## Development Notes

### Adding Sample Data
```bash
cd backend
npm run seed
```

This creates 6 sample leads with 9 associated discussions.

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## Known Issues & Limitations

- SQLite is file-based; for production with multiple instances, use PostgreSQL
- No authentication implemented (as noted in requirements)
- Single-screen design optimized for modern browsers

## Git Commits

The repository includes meaningful commit history showing the development process:
1. Project initialization and structure setup
2. Backend API implementation
3. Database schema and seed script
4. Frontend component development
5. API integration and testing

## Support

For issues or questions, please open an issue in the repository.

## License

MIT

---

**Created for Leadflow Full-Stack Assignment**