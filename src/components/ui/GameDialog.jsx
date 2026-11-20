// GameDialog: themed modal surface built on the pixel-retroui Popup.
// Closes via the built-in close button, overlay click, or the Escape key.
import { useEffect, useRef } from "react";
import { Popup } from "pixel-retroui";
import { PALETTE } from "../../lib/theme.js";

export function GameDialog({ isOpen, onClose, title, className = "", children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    if (panelRef.current) panelRef.current.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <Popup
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      closeButtonText="Close"
      bg={PALETTE.surface}
      baseBg={PALETTE.background}
      overlayBg="rgba(0, 0, 0, 0.55)"
      textColor={PALETTE.ink}
      borderColor={PALETTE.ink}
      className={className}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="outline-none"
      >
        {children}
      </div>
    </Popup>
  );
}
