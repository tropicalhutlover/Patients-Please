// GamePanel: shared cream surface built on the pixel-retroui Card.
import { Card } from "pixel-retroui";
import { PALETTE } from "../../lib/theme.js";

export function GamePanel({ className = "", children, ...props }) {
  return (
    <Card
      bg={PALETTE.surface}
      textColor={PALETTE.ink}
      borderColor={PALETTE.ink}
      shadowColor={PALETTE.ink}
      className={className}
      {...props}
    >
      {children}
    </Card>
  );
}
