import { Scissors } from "lucide-react";

function DetalheBarberPole() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-7 w-1.5 rounded-full border border-amber-500/40"
      style={{
        backgroundImage:
          "repeating-linear-gradient(135deg, #f59e0b 0px, #f59e0b 3px, #f5f5f4 3px, #f5f5f4 6px, #dc2626 6px, #dc2626 9px)",
      }}
    />
  );
}

export function MarcaBarbearia({ subtitulo }: { subtitulo?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-neutral-900 px-2.5 py-2 text-amber-400">
        <DetalheBarberPole />
        <Scissors className="h-4 w-4" />
      </div>

      <div>
        <span className="font-brand block text-xl font-bold tracking-wider text-white sm:text-2xl">
          Agenda-PRO
        </span>
        {subtitulo && (
          <span className="block text-xs text-neutral-400">{subtitulo}</span>
        )}
      </div>
    </div>
  );
}