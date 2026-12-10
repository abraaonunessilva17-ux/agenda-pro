import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface SectionHeadingProps {
  titulo: string;
  subtitulo?: string;
  icone?: LucideIcon;
  acaoDireita?: ReactNode;
  borderClassName?: string;
}

export function SectionHeading({
  titulo,
  subtitulo,
  icone: Icone,
  acaoDireita,
  borderClassName = "border-neutral-800",
}: SectionHeadingProps) {
  return (
    <div
      className={`mb-4 flex flex-wrap items-center justify-between gap-3 border-b ${borderClassName} pb-3`}
    >
      <div className="flex items-start gap-2.5">
        {Icone && <Icone className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />}
        <div>
          <h2 className="font-display text-lg font-semibold tracking-wide text-white uppercase">
            {titulo}
          </h2>
          {subtitulo && (
            <p className="text-xs text-neutral-400">{subtitulo}</p>
          )}
        </div>
      </div>

      {acaoDireita && <div className="flex items-center gap-2">{acaoDireita}</div>}
    </div>
  );
}