# 🚀 LeadFlow - Quick Setup Guide

## 5-Minute Local Setup

### Prerequisites
- Node.js 18+ installed
- npm available

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Setup Backend

```bash
cd backend

# Copy environment
cp .env.example .env

# Seed database with sample data
npm run seed

# Start development server
npm run dev
```

Backend will start on: **http://localhost:3000**

### Step 3: Start Frontend (in new terminal)

```bash
cd frontend
npm run dev
```

Frontend will start on: **http://localhost:5173**

### Step 4: Open in Browser

Navigate to: **http://localhost:5173**

---

## Features to Try

1. **Add a Lead**
   - Click "Add Lead" button
   - Fill in name (required), company, phone
   - New lead appears in list

2. **View Lead Details**
   - Click any lead card
   - See full discussion history
   - Check last note and timestamp

3. **Add Discussion**
   - In timeline dialog, scroll down
   - Type discussion note
   - Set optional follow-up date/time
   - Click "Add Discussion"

4. **Update Status**
   - In timeline dialog, click status badge
   - Select new status
   - Updates lead immediately

5. **Filter & Search**
   - Click status buttons to filter
   - Use search bar to find leads
   - See today's and overdue follow-ups at top

---

## Docker Setup (Alternative)

```bash
# Build and start all services
docker-compose up --build

# Access at http://localhost:3001
```

---

## Troubleshooting

### Backend won't start
```bash
# Clear port 3000
lsof -i :3000 | grep -v COMMAND | awk '{print $2}' | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Frontend build fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Database issues
```bash
# Reseed database
rm data/leadflow.db
npm run seed
```

---

## Production Build

### Backend
```bash
cd backend
npm run build
npm start  # Runs on port 3000
```

### Frontend
```bash
cd frontend
npm run build
# Output in dist/ folder
npm run preview  # Preview production build
```

---

## Environment Variables

### Backend (.env)
```
PORT=3000
NODE_ENV=development
DATABASE_PATH=./data/leadflow.db
CLIENT_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000
```

---

## Project Structure

```
LeadFlow/
├── backend/          # Express API
│   └── src/
│       ├── server.ts
│       ├── db.ts
│       ├── seed.ts
│       └── routes/
├── frontend/         # React UI
│   └── src/
│       ├── App.tsx
│       ├── components/
│       └── hooks/
└── docker-compose.yml
```

---

## API Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/leads | List all leads |
| GET | /api/leads?status=Won | Filter by status |
| GET | /api/leads?search=John | Search leads |
| POST | /api/leads | Create lead |
| PUT | /api/leads/:id | Update lead |
| GET | /api/discussions/lead/:id | Get discussions |
| POST | /api/discussions | Add discussion |

---

## Next Steps

1. Explore the UI
2. Add some leads
3. Add discussions with follow-ups
4. Check how follow-ups are tracked
5. Try filtering and searching
6. Test different statuses

---

**Ready to use! Happy lead management! 🎯**
