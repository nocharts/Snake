import { GameCanvas } from "./components/GameCanvas"
import {Leaderboard} from "./components/Leaderboard"
import { useSnakeGame} from "./hooks/useSnakeGame"
import {GameOverModal} from "./components/GameOverModal"
import { useEffect } from "react";

function App() {  

  const { snake, food, score, gameStatus, dir, changeDir, startGame} = useSnakeGame();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      switch (e.key) {
        case "ArrowUp":
          changeDir("up");
          break;
        case "ArrowRight":
          changeDir("right");
          break;
        case "ArrowDown":
          changeDir("down");
          break;
        case "ArrowLeft":
          changeDir("left");
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dir]);

  return (
    <>
      <div>
       <Leaderboard />
       <GameCanvas snake={snake} food={food} />
       {gameStatus === "gameover" && <GameOverModal score={score} startGame={startGame} />}
       {gameStatus === "idle" || gameStatus === "gameover" ? <button onClick={startGame}>Start Game</button> : <p>Score: {score}</p>}
      </div>
    </>
  )
}

export default App
