// GameButton: shared action button built on the pixel-retroui Button.
// Accent variant is the default pink action button; surface is the cream secondary.
import { Button } from "pixel-retroui";
import { PALETTE } from "../../lib/theme.js";

const VARIANTS = {
  accent: { bg: PALETTE.accent, textColor: PALETTE.ink },
  surface: { bg: PALETTE.surface, textColor: PALETTE.ink },
};

export function GameButton({
  variant = "accent",
  className = "",
  children,
  ...props
}) {
  const { bg, textColor } = VARIANTS[variant] || VARIANTS.accent;

  return (
    <Button
      bg={bg}
      textColor={textColor}
      borderColor={PALETTE.ink}
      shadow={PALETTE.ink}
      className={`transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-game-ink disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </Button>
  );
}
