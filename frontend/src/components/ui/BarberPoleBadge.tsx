import { Scissors } from "lucide-react";

interface BarberPoleBadgeProps {
  /** Fundo interno do badge: "neutral-900" nas páginas admin, "neutral-950" na Home */
  bgClass?: string;
  className?: string;
}

export function BarberPoleBadge({
  bgClass = "bg-neutral-900",
  className = "h-7 w-1.5",
}: BarberPoleBadgeProps) {
  return (
    <div
      className={`flex items-center gap-1.5 rounded-xl border border-amber-500/30 ${bgClass} px-2.5 py-2 text-amber-400`}
    >
      <span
        aria-hidden="true"
        className={`inline-block rounded-full border border-amber-500/40 ${className}`}
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, #f59e0b 0px, #f59e0b 3px, #f5f5f4 3px, #f5f5f4 6px, #dc2626 6px, #dc2626 9px)",
        }}
      />
      <Scissors className="h-5 w-5" />
    </div>
  );
}