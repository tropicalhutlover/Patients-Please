// GameOver page: shows the fired or completed outcome with the final score.
import { GamePanel } from "../components/ui/GamePanel.jsx";
import { GameButton } from "../components/ui/GameButton.jsx";
import { PAGE_CLASS } from "../lib/theme.js";

export function GameOver({ finalScore, completed = false, onRestart }) {
  return (
    <div
      className={`${PAGE_CLASS} flex flex-col items-center justify-center p-4 sm:p-6`}
    >
      <GamePanel className="w-full max-w-md p-8 sm:p-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          {completed ? "All Days Complete!" : "Game Over"}
        </h1>
        <p className="text-lg font-semibold mb-6">
          {completed
            ? "You completed every shift and kept your job."
            : "You have been fired."}
        </p>
        <div className="bg-game-bg border-2 border-game-ink p-6 mb-8">
          <p className="mb-2">Final Score:</p>
          <p className="text-4xl font-bold">{finalScore}</p>
        </div>
        <GameButton onClick={onRestart} className="px-8 py-3 font-semibold">
          Restart Game
        </GameButton>
      </GamePanel>
    </div>
  );
}
