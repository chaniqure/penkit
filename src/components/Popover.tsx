import { useEffect, useRef, type ReactNode } from "react";

export function Popover({
  open,
  onClose,
  anchor,
  children,
  align = "right",
}: {
  open: boolean;
  onClose: () => void;
  anchor: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div className="popover-anchor" ref={ref}>
      {anchor}
      {open && (
        <div className={align === "left" ? "popover-panel align-left" : "popover-panel"}>
          {children}
        </div>
      )}
    </div>
  );
}
