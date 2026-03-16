from fastapi import APIRouter
from ..models import ScoreSubmission, LeaderboardEntry
from datetime import datetime,date
import random

router = APIRouter()

scores = []

@router.get("/leaderboard")
def get_leaderboard() -> list[LeaderboardEntry]:
    ''''Returns the top 10 scores sorted by score in descending order.
    '''

    sorted_scores = sorted(scores, key=lambda x: x.score, reverse=True)
    return sorted_scores[:10]

@router.post("/score")
def submit_score(submission: ScoreSubmission):
    submitted_at = datetime.now().isoformat()
    leaderboard_entry = LeaderboardEntry(
        name=submission.name,
        score=submission.score,
        submitted_at=submitted_at
    )
    scores.append(leaderboard_entry)
    return leaderboard_entry

@router.get("/challenge/today")
def get_challenge():
    today_seed = str(date.today())    
    random.seed(today_seed)
    obstacles = []
    for i in range(10):
        obstacle = (random.randint(0, 10),random.randint(0, 10))
        obstacles.append(obstacle)
    return obstacles

