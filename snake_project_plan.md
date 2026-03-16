# Snake + Global Leaderboard — Full Project Plan

**Stack:** React · FastAPI · Docker Compose  
**Goal:** Learn frontend/backend development, REST API design, and containerisation through a fun game project.

---

## Project Overview

A browser-based Snake game where scores are submitted to a backend leaderboard. The game loop runs entirely in the browser using React and the Canvas API. The backend is a lightweight FastAPI service that stores and serves scores. Both services are containerised and wired together with Docker Compose.

---

## Folder Structure

```
snake-leaderboard/
├── docker-compose.yml
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── components/
│       │   ├── GameCanvas.jsx       # canvas + game loop
│       │   ├── GameOverModal.jsx    # score submission form
│       │   └── Leaderboard.jsx      # live top-10 scores
│       ├── hooks/
│       │   └── useSnakeGame.js      # game logic hook
│       └── api/
│           └── client.js            # all fetch calls
└── backend/
    ├── Dockerfile
    ├── requirements.txt
    └── app/
        ├── main.py                  # FastAPI app + CORS
        ├── routes/
        │   ├── game.py              # /leaderboard, /score, /challenge
        └── models.py                # Pydantic schemas
```

---

## Stage 1 — Backend (FastAPI)

**What you'll learn:** REST API design, Pydantic validation, CORS, in-memory state.

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/leaderboard` | Returns top 10 scores (name, score, timestamp) |
| `POST` | `/score` | Accepts `{ name, score }` and saves it |
| `GET` | `/challenge/today` | Returns a seeded obstacle layout for the daily board |

### Key implementation notes

- Store scores in a plain Python list in memory. Sort descending on score, slice to top 10 when serving.
- Use `datetime.date.today().isoformat()` as the seed for `random.seed()` in the daily challenge — this gives a reproducible board each day without a database.
- Add `CORSMiddleware` to allow requests from the frontend container.
- Use Pydantic's `BaseModel` for request/response schemas — this is where you'll see the value of type validation.

### Models

```python
# Request
class ScoreSubmission(BaseModel):
    name: str
    score: int

# Response
class LeaderboardEntry(BaseModel):
    name: str
    score: int
    submitted_at: str
```

### Milestone check
Run `uvicorn app.main:app --reload` and test all three endpoints with curl or the built-in Swagger UI at `http://localhost:8000/docs`.

---

## Stage 2 — Frontend (React)

**What you'll learn:** Canvas API, `useEffect`/`useRef` hooks, async data fetching, component composition.

### Components

**`useSnakeGame.js` (custom hook)**  
Contains all game logic. Manages snake position, direction, food placement, collision detection, and score. Exposes `{ grid, score, status, startGame }` to consuming components. The game loop runs via `setInterval` inside a `useEffect`.

**`GameCanvas.jsx`**  
Renders the game grid onto a `<canvas>` element using `useRef`. Redraws on every state change. Handles keyboard events for direction input.

**`GameOverModal.jsx`**  
Shown when `status === 'gameover'`. Contains a name input and submit button. On submit, calls `POST /score` then triggers a leaderboard refresh.

**`Leaderboard.jsx`**  
Fetches `GET /leaderboard` on mount and polls every 10 seconds. Displays a ranked list of top scores.

### API client

Centralise all backend calls in `src/api/client.js`:

```javascript
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const getLeaderboard = () =>
  fetch(`${BASE}/leaderboard`).then(r => r.json());

export const submitScore = (name, score) =>
  fetch(`${BASE}/score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, score })
  }).then(r => r.json());

export const getDailyChallenge = () =>
  fetch(`${BASE}/challenge/today`).then(r => r.json());
```

Using an environment variable for the base URL is the key pattern: in development it points to `localhost:8000`, in Docker it points to the backend service name.

### Milestone check
Run `npm run dev` (Vite), play the game, submit a score, and confirm it appears in the leaderboard component.

---

## Stage 3 — Dockerisation

**What you'll learn:** Multi-stage builds, container networking, environment variable injection, Docker Compose.

### Frontend Dockerfile (multi-stage)

```dockerfile
# Stage 1: build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### nginx.conf

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

The `try_files` rule is essential — without it, refreshing the page on any route returns a 404.

### Backend Dockerfile

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./app ./app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### docker-compose.yml

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      - VITE_API_URL=http://localhost:8000
    depends_on:
      - backend
```

> **Key concept:** In Docker Compose, containers on the same network reach each other by service name (`http://backend:8000`). However, since the React app runs in the *browser* (not inside a container), it must use `localhost:8000` — the port that Docker has exposed to your machine. This is the most common point of confusion when containerising a frontend.

### Milestone check
`docker compose up --build`, visit `http://localhost:3000`, play a game, submit a score.

---

## Stage 4 — Extensions (optional, in difficulty order)

### 4a — Persist scores to SQLite
Replace the in-memory list with a SQLite database using `sqlite3` (stdlib) or SQLAlchemy. Scores survive container restarts. Mount a volume in `docker-compose.yml` so the database file lives outside the container.

```yaml
volumes:
  - ./data:/app/data
```

**New skill:** database integration, volume mounts.

### 4b — Score validation
The backend currently trusts whatever score the frontend sends. Add basic server-side validation: reject scores above a theoretical maximum (grid size × some ceiling), or add a signed token system where the backend issues a game token on start and verifies it on submission.

**New skill:** API security thinking, HMAC signing.

### 4c — Real-time leaderboard with WebSockets
Replace the 10-second polling with a WebSocket connection. When any client submits a score, the backend broadcasts the updated leaderboard to all connected clients.

FastAPI has built-in WebSocket support. The frontend uses the native `WebSocket` API.

**New skill:** WebSockets, real-time data push.

### 4d — Daily challenge mode
Use the `GET /challenge/today` endpoint to place obstacles on the board. The daily board is the same for every player (same seed → same `random` output). Add a "share" button that generates a score card the user can copy.

**New skill:** Seeded randomness, feature flags in the UI.

---

## Learning Checkpoints

| After stage | You should be able to... |
|-------------|--------------------------|
| Stage 1 | Explain what a REST endpoint is, run a FastAPI app, read Swagger docs |
| Stage 2 | Describe the React component tree, explain why the game loop lives in a hook |
| Stage 3 | Explain why the frontend uses `localhost` not `backend`, describe a multi-stage build |
| Stage 4a | Explain how volume mounts persist data, write a basic SQL query |

---

## Recommended Reading (alongside building)

- FastAPI docs — *Tutorial: First Steps* through *Bigger Applications*
- React docs — *Describing the UI* and *Adding Interactivity*
- Docker docs — *Multi-stage builds* and *Networking overview*
