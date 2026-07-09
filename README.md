# VentureLens

AI-Powered Startup Idea Validation & Market Gap Analyzer.

VentureLens is a final-year-project-ready SaaS style web platform that helps founders, students, and entrepreneurs evaluate startup ideas before building. It analyzes an idea, discovers similar competitors from a curated dataset, calculates similarity and novelty scores, detects market gaps, generates SWOT analysis, recommends business models, creates an MVP roadmap, estimates cost, and exports a PDF validation report.

## Project Structure

```text
VentureLens/
  frontend/   React + Vite dashboard for Vercel
  backend/    Node.js + Express API for Render
```

## Features

- Startup idea analyzer
- Login and signup
- MongoDB Atlas-ready user storage
- Saved validation reports per user
- Competitor discovery
- Similarity score
- Novelty score
- Market saturation indicator
- Feature comparison matrix
- Market gap detection
- SWOT analysis
- Business model recommendations
- MVP planner
- Cost estimation
- Pitch deck outline
- Downloadable PDF report

## Free Stack

- Frontend: React, Vite, CSS, lucide-react
- Backend: Node.js, Express
- Reports: PDFKit
- Deployment: Vercel frontend, Render backend
- Database: MongoDB Atlas free M0 cluster for production storage
- AI API: not required for demo; the included validation engine runs free using heuristics and a curated startup dataset

## Local Setup

Open two terminals.

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env`:

```text
VITE_API_URL=http://127.0.0.1:5000
```

Create `backend/.env`:

```text
PORT=5000
FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
JWT_SECRET=venturelens-local-dev-secret
MONGODB_URI=
MONGODB_DB=venturelens
```

If `MONGODB_URI` is empty, the backend uses temporary memory storage for local demos. For deployment, add MongoDB Atlas so users and reports persist.

For the easiest Windows preview, double-click `start-local-preview.bat`, then open:

```text
http://127.0.0.1:4173
```

## Deploy Backend on Render

1. Push this folder to GitHub.
2. Create a new Render Web Service.
3. Select the `backend` folder as the root directory.
4. Use:
   - Build command: `npm install`
   - Start command: `npm start`
5. Add environment variable:
   - `FRONTEND_URL=https://your-vercel-domain.vercel.app`
   - `JWT_SECRET=any-long-random-secret`
   - `MONGODB_URI=your-mongodb-atlas-connection-string`
   - `MONGODB_DB=venturelens`

## Deploy Frontend on Vercel

1. Create a new Vercel project from the same GitHub repo.
2. Select the `frontend` folder as the root directory.
3. Add environment variable:
   - `VITE_API_URL=https://your-render-backend.onrender.com`
4. Deploy.

## MongoDB Atlas Setup

1. Create a free MongoDB Atlas M0 cluster.
2. Create a database user and password.
3. Allow network access from anywhere for Render:

```text
0.0.0.0/0
```

4. Copy the connection string and set it on Render as `MONGODB_URI`.
5. Use `venturelens` as `MONGODB_DB`.

The app stores:

- Users
- Login credentials as salted password hashes
- Saved validation reports
- Report scores, SWOT, gaps, competitors, and roadmap data

## Suggested Final Year Project Positioning

Title: VentureLens: AI-Powered Startup Idea Validation & Market Gap Analyzer

Tagline: Validate Smarter. Build Better. Launch with Confidence.

Position it as a decision support platform, not just an AI chatbot. The system helps users answer:

- Is this idea already in the market?
- How crowded is the market?
- What are competitors missing?
- How can the idea be differentiated?
- What should be built first?

## Optional Enhancements

- MongoDB Atlas login and saved reports
- Google Custom Search API competitor discovery
- Product Hunt or GitHub API enrichment
- Gemini or OpenAI API for natural language generation
- Pitch deck export
- Domain and trademark checks
