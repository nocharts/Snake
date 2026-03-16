const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const getLeaderboard = () =>
  fetch(`${BASE}/leaderboard`).then(r => r.json());

export const submitScore = (name: string, score: number) =>
  fetch(`${BASE}/score`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, score }),
  }).then(r => r.json());

export const getDailyChallenge = () =>
  fetch(`${BASE}/challenge/today`).then(r => r.json());