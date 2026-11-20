// MainMenu: entry screen with the game title, Play, and About, centered.
// Owns the About dialog's open state; opening or closing it never changes progress.
import { useState } from "react";
import { GamePanel } from "../components/ui/GamePanel.jsx";
import { GameButton } from "../components/ui/GameButton.jsx";
import { AboutDialog } from "../components/AboutDialog.jsx";
import { PAGE_CLASS } from "../lib/theme.js";

export function MainMenu({ onPlay, onOpenHandbook }) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div
      className={`${PAGE_CLASS} flex flex-col items-center justify-center p-4`}
    >
      <h1 className="font-minecraft text-3xl sm:text-4xl font-bold mb-2">
        Patients Please!
      </h1>
      <p className="mb-8 text-sm sm:text-base">Hospital triage simulation</p>

      <GamePanel className="w-full max-w-md p-8 sm:p-10 text-center">
        <div className="flex flex-col gap-4">
          <GameButton
            onClick={onPlay}
            className="w-full px-8 py-3 text-lg font-semibold"
          >
            Play
          </GameButton>
          <GameButton
            variant="surface"
            onClick={onOpenHandbook}
            className="w-full px-8 py-3 font-semibold"
          >
            Handbook
          </GameButton>
          <GameButton
            variant="surface"
            onClick={() => setAboutOpen(true)}
            className="w-full px-8 py-3 font-semibold"
          >
            About
          </GameButton>
        </div>
      </GamePanel>
      <AboutDialog isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
