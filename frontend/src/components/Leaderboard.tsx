import { useEffect, useState } from "react";
import { getLeaderboard } from "../api/client";

interface Score {
    name: string;
    score: number;
}

export function Leaderboard() {
    const [scores, setScores] = useState<Score[]>([]);


    useEffect(() => {
        getLeaderboard().then(data => {
            setScores(data);
        });

        const interval = setInterval(() => {
            getLeaderboard().then(data => {
                setScores(data);
            });
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div>
            <h1>Leaderboard</h1>
            <ul>
                {scores.map((score, index) => (
                    <li key={index}>
                        {score.name}: {score.score}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default Leaderboard;