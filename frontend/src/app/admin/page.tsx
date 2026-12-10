"use client";
//Essa será a página do painel de administração do sistema.
import { useState, useEffect } from "react";
import { api } from "../../services/api";
import Link from "next/link";
import { BarberPoleBadge } from "../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../components/ui/FeedbackBanner";
import { SectionHeading } from "../../components/ui/SectionHeading";
import {
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Scissors,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";

export interface ServiceItem {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration: number;
  active?: boolean; // true ou undefined = ativo; false = inativo
}

export interface UserItem {
  id: number;
  name: string;
  email?: string;
  role: "client" | "barber" | "admin";
  admin?: boolean;
  active?: boolean; // true ou undefined = ativo; false = inativo
  avatar?: string | null;
  specialty?: string | null;
  bio?: string | null;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  role: "client" | "barber" | "admin";
  active?: boolean;
  avatar?: string | null;
  specialty?: string | null;
  bio?: string | null;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  active?: boolean;
}

export interface AppointmentSummaryItem {
  id: number;
  status?: "pending" | "confirmed" | "completed" | "canceled" | string;
}

export default function PainelAdmin() {
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<AppointmentSummaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    buscarDadosPainel();
  }, []);

  useEffect(() => {
    if (!sucesso) return;
    const timer = setTimeout(() => setSucesso(""), 4000);
    return () => clearTimeout(timer);
  }, [sucesso]);

  async function buscarDadosPainel() {
    setLoading(true);
    setErro("");

    try {
      const [resUsers, resServices, resAppointments] = await Promise.all([
        api.get("/users"),
        api.get("/services", { params: { status: "all" } }).catch(() => api.get("/services")),
        api.get("/appointments").catch(() => ({ data: [] })),
      ]);

      setUsers(Array.isArray(resUsers.data) ? resUsers.data : resUsers.data?.users ?? []);
      setServices(Array.isArray(resServices.data) ? resServices.data : resServices.data?.services ?? []);
      setAppointments(
        Array.isArray(resAppointments.data)
          ? resAppointments.data
          : resAppointments.data?.appointments ?? []
      );
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErro(mensagemBackend || erro.message || "Erro ao carregar dados do painel.");
    } finally {
      setLoading(false);
    }
  }

  const totalBarbeiros = users.filter((u) => u.role === "barber").length;
  const totalClientes = users.filter((u) => u.role === "client").length;
  const totalAdmins = users.filter((u) => u.role === "admin").length;
  const totalUsuariosAtivos = users.filter((u) => u.active !== false).length;

  const servicosAtivosCount = services.filter((s) => s.active !== false).length;
  const servicosInativosCount = services.filter((s) => s.active === false).length;

  const agendamentosPendentesCount = appointments.filter((a) => a.status === "pending").length;
  const agendamentosConfirmadosCount = appointments.filter((a) => a.status === "confirmed").length;
  const agendamentosConcluidosCount = appointments.filter((a) => a.status === "completed").length;
  const agendamentosCanceladosCount = appointments.filter((a) => a.status === "canceled").length;

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-8 text-neutral-100 sm:px-6">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-500/30 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-neutral-900 px-2.5 py-2 text-amber-400">
              <BarberPoleBadge className="h-7 w-1.5" />
            </div>

            <div>
              <h1 className="font-brand text-2xl font-bold tracking-wider text-white">
                Agenda<span className="text-amber-400">-PRO</span> · Painel Admin
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                Dados gerais da barbearia.
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              href="/admin/usuarios"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 font-semibold text-neutral-950 transition hover:bg-amber-400"
            >
              <Users className="h-4 w-4" />
              <span>Gerenciar Usuários</span>
            </Link>
            <Link
              href="/admin/servicos"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-100 transition hover:border-amber-500"
            >
              <Scissors className="h-4 w-4 text-amber-400" />
              <span>Gerenciar Serviços</span>
            </Link>
            <Link
              href="/admin/horarios"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-300 transition hover:border-amber-500/40 hover:text-white"
            >
              <Clock className="h-4 w-4 text-amber-400" />
              <span>Horários</span>
            </Link>
            <Link
              href="/agendamentos"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-300 transition hover:border-amber-500/40 hover:text-white"
            >
              <Calendar className="h-4 w-4 text-amber-400" />
              <span>Agendamentos</span>
            </Link>
          </nav>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Visão Geral</span>
          </span>

          <button
            type="button"
            onClick={buscarDadosPainel}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-300 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-amber-400 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Atualizando..." : "Atualizar dados"}</span>
          </button>
        </div>

        {loading && (
          <div className="rounded-xl border border-amber-500/30 bg-neutral-900 p-5 text-sm text-neutral-400">
            Carregando dados do painel...
          </div>
        )}

        {!loading && erro && <FeedbackBanner variant="error" message={erro} />}

        {!loading && sucesso && <FeedbackBanner variant="success" message={sucesso} />}

        {!loading && (
          <div className="space-y-6">
            {/* Bloco 1: Dados de Usuários */}
            <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6">
              <SectionHeading
                titulo="Dados de Usuários"
                subtitulo={`${totalUsuariosAtivos} ativos de ${users.length} cadastrados`}
                icone={Users}
                borderClassName="border-neutral-800"
                acaoDireita={
                  <Link
                    href="/admin/usuarios"
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-400"
                  >
                    Ir para Usuários →
                  </Link>
                }
              />

              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Ativos</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-400">
                    {totalUsuariosAtivos}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <Scissors className="h-3.5 w-3.5 text-amber-400" />
                    <span>Barbeiros</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-amber-400">
                    {totalBarbeiros}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <Users className="h-3.5 w-3.5 text-neutral-300" />
                    <span>Clientes</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-white">
                    {totalClientes}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="text-xs text-neutral-400">Admins</dt>
                  <dd className="mt-1 text-xl font-bold text-neutral-200">
                    {totalAdmins}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Bloco 2: Dados de Serviços */}
            <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6">
              <SectionHeading
                titulo="Dados de Serviços"
                subtitulo={`${services.length} serviços cadastrados no catálogo`}
                icone={Scissors}
                borderClassName="border-neutral-800"
                acaoDireita={
                  <Link
                    href="/admin/servicos"
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-400"
                  >
                    Ir para Serviços →
                  </Link>
                }
              />

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-center">
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <Scissors className="h-3.5 w-3.5 text-amber-400" />
                    <span>Total Cadastrados</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-white">
                    {services.length}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Ativos</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-400">
                    {servicosAtivosCount}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <XCircle className="h-3.5 w-3.5 text-red-400" />
                    <span>Inativos</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-red-400">
                    {servicosInativosCount}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Bloco 3: Dados de Agendamentos */}
            <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6">
              <SectionHeading
                titulo="Dados de Agendamentos"
                subtitulo={`${appointments.length} ${
                  appointments.length === 1
                    ? "agendamento registrado"
                    : "agendamentos registrados"
                }`}
                icone={Calendar}
                borderClassName="border-neutral-800"
                acaoDireita={
                  <Link
                    href="/agendamentos"
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-400"
                  >
                    Ir para Agendamentos →
                  </Link>
                }
              />

              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 text-center">
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <Calendar className="h-3.5 w-3.5 text-amber-400" />
                    <span>Total</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-white">
                    {appointments.length}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    <span>Pendentes</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-amber-400">
                    {agendamentosPendentesCount}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Confirmados</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-400">
                    {agendamentosConfirmadosCount}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                    <span>Concluídos</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-sky-400">
                    {agendamentosConcluidosCount}
                  </dd>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 p-4">
                  <dt className="inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
                    <XCircle className="h-3.5 w-3.5 text-red-400" />
                    <span>Cancelados</span>
                  </dt>
                  <dd className="mt-1 text-xl font-bold text-red-400">
                    {agendamentosCanceladosCount}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}