from pydantic import BaseModel

# Request
class ScoreSubmission(BaseModel):
    name: str
    score: int

# Response
class LeaderboardEntry(BaseModel):
    name: str
    score: int
    submitted_at: str