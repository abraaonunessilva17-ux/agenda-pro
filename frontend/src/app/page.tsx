import Link from "next/link";
import { CalendarCheck, Scissors, UserPlus } from "lucide-react";
import { BarberPoleBadge } from "../components/ui/BarberPoleBadge";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-12 text-neutral-100 sm:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
        <section className="rounded-2xl border border-amber-500/30 bg-neutral-900 p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
            <Scissors className="h-3.5 w-3.5" />
            <span className="font-display tracking-wide uppercase">
              Agenda-PRO · Barbearia
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-neutral-950 px-2.5 py-2 text-amber-400">
              <BarberPoleBadge className="h-7 w-1.5" />
            </div>

            <h1 className="font-brand text-3xl font-bold tracking-wider text-white sm:text-4xl">
              Agenda<span className="text-amber-400">-PRO</span>
            </h1>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Sistema de gerenciamento para barbearias. Agende seu horário, escolha barbeiro e serviço e acompanhe ou cancele seus agendamentos com facilidade.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/cadastro_users"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-center text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
            >
              <UserPlus className="h-4 w-4" />
              <span>Criar conta</span>
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-amber-500/30 bg-neutral-950 px-6 py-3 text-center text-sm font-semibold text-neutral-100 transition hover:border-amber-500 hover:text-amber-300"
            >
              Fazer login
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-500/30 bg-neutral-900/80 p-5">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 shrink-0 text-amber-400" />
              <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
                1. Crie sua conta
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              Cadastre-se para acessar sua área e gerenciar seus horários.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-neutral-900/80 p-5">
            <div className="flex items-center gap-2">
              <Scissors className="h-4 w-4 shrink-0 text-amber-400" />
              <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
                2. Escolha barbeiro e hora
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              Veja serviços, duração e horários disponíveis no expediente.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-neutral-900/80 p-5">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 shrink-0 text-amber-400" />
              <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
                3. Acompanhe ou cancele
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
              Consulte o status dos seus atendimentos quando precisar.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}