import { useState } from "react";
import { submitScore } from "../api/client";


export function GameOverModal({ score, startGame}: { score: number; startGame: () => void}) {
    const [name, setName] = useState("");

    function onSubmitScore(name: string) {
        submitScore(name, score);
        startGame();
    }

    return (
        <div className="modal">
            <h2>Game Over</h2>
            name: <input value={name} onChange={(e) => setName(e.target.value)} />
            <p>Your score: {score}</p>
            <button onClick={() => onSubmitScore(name)}>Submit Score</button>
        </div>
    );
}


export default GameOverModal;