"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Scissors } from "lucide-react";
import { BarberPoleBadge } from "@/components/ui/BarberPoleBadge";

function decodificarPayloadJwt(token?: string): Record<string, any> | null {
    if (!token || typeof window === "undefined") return null;
    try {
        const partes = token.split(".");
        if (partes.length < 2) return null;
        const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

export default function PainelBarbeirosPage() {
    const router = useRouter();
    const [nomeBarbeiro, setNomeBarbeiro] = useState("Barbeiro");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const tokenSalvo = localStorage.getItem("token") || undefined;
        const rawUser = localStorage.getItem("user") || localStorage.getItem("usuario");

        if (!tokenSalvo && !rawUser) {
            router.replace("/login");
            return;
        }

        try {
            const parsed = rawUser ? JSON.parse(rawUser) : {};
            const usuarioDados = parsed?.usuario ?? parsed?.user ?? parsed;
            const payloadToken = decodificarPayloadJwt(usuarioDados?.token || tokenSalvo);

            const roleNormalizado = String(
                usuarioDados?.role ?? payloadToken?.role ?? ""
            ).toLowerCase();
            const isAdmin =
                Boolean(usuarioDados?.admin) ||
                Boolean(payloadToken?.admin) ||
                roleNormalizado === "admin";

            // Redireciona caso o perfil não seja barbeiro
            if (isAdmin) {
                router.replace("/admin");
                return;
            }
            if (roleNormalizado === "client") {
                router.replace("/painel_cliente");
                return;
            }

            const nomeEncontrado =
                usuarioDados?.name ||
                usuarioDados?.nome ||
                payloadToken?.name ||
                payloadToken?.nome ||
                "Barbeiro";

            setNomeBarbeiro(nomeEncontrado);
        } catch {
            setNomeBarbeiro("Barbeiro");
        } finally {
            setCarregando(false);
        }
    }, [router]);

    if (carregando) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 text-sm text-neutral-400">
                Carregando painel...
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-neutral-950 px-4 py-10 text-neutral-100 sm:px-6">
            <div className="mx-auto w-full max-w-3xl space-y-6">
                <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber-400">
                            <Scissors className="h-3.5 w-3.5" />
                            <span>Área do Barbeiro</span>
                        </span>

                        <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-950/70 px-2.5 py-1 text-amber-400">
                            <BarberPoleBadge className="h-6 w-1.5" />
                            <Scissors className="h-3.5 w-3.5" />
                        </div>
                    </div>

                    <h1 className="font-display mt-4 text-2xl font-bold tracking-wide text-white uppercase sm:text-3xl">
                        Olá, <span className="text-amber-400">{nomeBarbeiro}</span>!
                    </h1>

                    <p className="mt-2 text-sm text-neutral-400">
                        Bem-vindo ao{" "}
                        <strong className="font-brand tracking-wider text-neutral-200">
                            Agenda<span className="text-amber-400">-PRO</span>
                        </strong>
                        . Acesse sua agenda para conferir os próximos atendimentos e atualizar o status de cada horário.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href="/agendamentos"
                            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
                        >
                            <Calendar className="h-4 w-4" />
                            <span>Ver Minha Agenda</span>
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}