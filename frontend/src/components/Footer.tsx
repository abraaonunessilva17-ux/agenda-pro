"use client";
import { usePathname } from "next/navigation";
import { Calendar, Scissors, Users } from "lucide-react";

function DetalheBarberPole() {
    return (
        <span
            aria-hidden="true"
            className="inline-block h-4 w-1 rounded-full border border-amber-500/40"
            style={{
                backgroundImage:
                    "repeating-linear-gradient(135deg, #f59e0b 0px, #f59e0b 2.5px, #f5f5f4 2.5px, #f5f5f4 5px, #dc2626 5px, #dc2626 7.5px)",
            }}
        />
    );
}

export default function Footer() {
    const pathname = usePathname();

    if (pathname === "/login" || pathname === "/cadastro_users") {
        return null;
    }

    return (
        <footer className="border-t border-amber-500/30 bg-neutral-950 px-4 py-6 pb-24 text-center text-xs text-neutral-400 md:pb-6">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 sm:flex-row">
                <div className="flex items-center gap-2">
                    <DetalheBarberPole />
                    <Scissors className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-brand font-bold tracking-wider text-neutral-200">
                        Agenda<span className="text-amber-400">-PRO</span>
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 text-neutral-400">
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>Agendamentos</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Scissors className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>Serviços</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>Equipe</span>
                    </span>
                </div>
            </div>
        </footer>
    );
}