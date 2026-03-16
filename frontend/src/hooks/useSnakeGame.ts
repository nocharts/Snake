import { useState, useEffect } from "react";

const GRID_SIZE = 20;

function randomPosition() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  };
}

export function useSnakeGame() {
    const [snake, setSnake] = useState([{ x: 5, y: 5 }]);
    const [dir, setDir] = useState("right");
    const [food, setFood] = useState(randomPosition());
    const [score, setScore] = useState(0);
    const [gameStatus, setGameStatus] = useState("idle");

  // useEffect goes here
  useEffect(() => {
  if (gameStatus !== "playing") return;
  
  const interval = setInterval(() => {
    let newHead = {x: snake[0].x, y: snake[0].y};
    switch (dir) {
        case "up":
            newHead = {x: snake[0].x,y: snake[0].y-1};
            break;
        case "right":
            newHead = {x: snake[0].x+1,y: snake[0].y};
            break;
        case "down":
            newHead = {x: snake[0].x,y: snake[0].y+1};
            break;
        case "left":
            newHead = {x: snake[0].x-1,y: snake[0].y};
            break;
    }
    let newSnake;

    // Check for food
    if (newHead.x == food.x && newHead.y == food.y) {
        newSnake = [newHead, ...snake];
        setFood(randomPosition());
        setScore(score + 1);
    } else{
        newSnake = [newHead, ...snake.slice(0, -1)];
    }
    
    setSnake(newSnake);
    // Check for wall
    if (newHead.x >= GRID_SIZE || newHead.x < 0 || newHead.y >= GRID_SIZE || newHead.y < 0) {
        
        setGameStatus("gameover");
    }

    // Check for snake selfbite
    snake.slice(0,-2).forEach((segment) => {
        if (newHead.x == segment.x && newHead.y == segment.y) {
            setGameStatus("gameover");
        }
    });

  }, 150);

  return () => clearInterval(interval);
}, [gameStatus, snake, dir]);

function changeDir(newDir: string) {
    if (dir == "up" && newDir == "down") return;
    if (dir == "down" && newDir == "up") return;
    if (dir == "left" && newDir == "right") return;
    if (dir == "right" && newDir == "left") return;
    setDir(newDir);
}

function startGame() {
    setSnake([{ x: 5, y: 5 }]);
    setDir("right");
    setFood(randomPosition());
    setScore(0);
    setGameStatus("playing");
}

  return { snake, food, score, gameStatus, dir, changeDir, startGame};
}



