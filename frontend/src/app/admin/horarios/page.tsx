"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { api } from "../../../services/api";
import { BarberPoleBadge } from "../../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../../components/ui/FeedbackBanner";
import SecaoHorarios, { BarberOption } from "../../../components/SecaoHorarios";

interface UsuarioApi {
  id?: number;
  name: string;
  email: string;
  role: "client" | "barber" | "admin";
  active?: boolean;
}

export default function AdminHorariosPage() {
  const [barbers, setBarbers] = useState<BarberOption[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    async function carregarBarbeiros() {
      setCarregando(true);
      setErro("");
      try {
        const resposta = await api.get("/users");
        const lista: UsuarioApi[] = Array.isArray(resposta.data)
          ? resposta.data
          : resposta.data?.users ?? [];

        const barbeirosFormatados: BarberOption[] = lista
          .filter((u): u is UsuarioApi & { id: number } => u.role === "barber" && typeof u.id === "number")
          .map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            active: u.active,
          }));

        setBarbers(barbeirosFormatados);
      } catch (err: any) {
        const mensagemBackend =
          typeof err.response?.data === "string"
            ? err.response.data
            : err.response?.data?.message;
        setErro(mensagemBackend || err.message || "Erro ao carregar barbeiros.");
      } finally {
        setCarregando(false);
      }
    }

    carregarBarbeiros();
  }, []);

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-8 text-neutral-100 sm:px-6">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-500/30 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-neutral-900 px-2.5 py-2 text-amber-400">
              <BarberPoleBadge className="h-7 w-1.5" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                <span className="font-brand tracking-wider">
                  Agenda<span className="text-amber-400">-PRO</span>
                </span>{" "}
                <span className="font-display tracking-wide uppercase">
                  · Horários de Expediente
                </span>
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                Configure os dias e horários de atendimento de cada barbeiro.
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            className="rounded-lg border border-amber-500/30 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-amber-400 transition hover:border-amber-500"
          >
            ← Voltar ao Painel
          </Link>
        </header>

        <FeedbackBanner variant="error" message={erro} />
        <FeedbackBanner variant="success" message={sucesso} />

        {carregando ? (
          <div className="rounded-xl border border-amber-500/30 bg-neutral-900 p-5 text-sm text-neutral-400">
            Carregando barbeiros...
          </div>
        ) : (
          <SecaoHorarios barbers={barbers} />
        )}
      </div>
    </main>
  );
}