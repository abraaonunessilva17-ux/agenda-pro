"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { FeedbackBanner } from "./ui/FeedbackBanner";
import { PaginationBar } from "./ui/PaginationBar";
import { SectionHeading } from "./ui/SectionHeading";
import {
  Calendar,
  Clock,
  RefreshCw,
  Scissors,
  User,
} from "lucide-react";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "canceled";
export type RoleUsuario = "client" | "barber" | "admin" | null;

export interface Appointment {
  id: number;
  date?: string;
  appointment_date?: string;
  time?: string;
  start_time?: string;
  status: AppointmentStatus;
  client_name?: string;
  barber_name?: string;
  service_id?: number;
  service_name?: string;
  service_description?: string;
  client?: { id?: number; name: string };
  barber?: { id?: number; name: string };
  service?: { id?: number; name: string; description?: string; price?: number; duration?: number };
}

interface SecaoAgendamentosProps {
  role?: RoleUsuario;
}

interface ServiceCatalogItem {
  id: number;
  name: string;
  description?: string;
}

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  completed: "Concluído",
  canceled: "Cancelado",
};

function extrairDataISO(item: Appointment): string {
  const bruto = item.appointment_date ?? item.date;
  if (!bruto) return "";

  const matchSimples = /^(\d{4}-\d{2}-\d{2})/.exec(bruto.trim());
  if (matchSimples) {
    return matchSimples[1];
  }

  const dataObj = new Date(bruto);
  if (Number.isNaN(dataObj.getTime())) return "";

  return dataObj.toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });
}

function formatarDataAgendamento(item: Appointment): string {
  const bruto = item.appointment_date ?? item.date;
  if (!bruto) return "";

  const matchDataSimples = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bruto.trim());
  if (matchDataSimples) {
    const [, ano, mes, dia] = matchDataSimples;
    return `${dia}/${mes}/${ano}`;
  }

  const dataObj = new Date(bruto);
  if (Number.isNaN(dataObj.getTime())) {
    return bruto;
  }

  return dataObj.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

export default function SecaoAgendamentos({ role = null }: SecaoAgendamentosProps) {
  const isCliente = role === "client";

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [servicesCatalog, setServicesCatalog] = useState<ServiceCatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [atualizandoId, setAtualizandoId] = useState<number | null>(null);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  // Estados dos filtros rápidos da lista de agendamentos
  const [filtroStatus, setFiltroStatus] = useState<"all" | AppointmentStatus>("all");
  const [filtroData, setFiltroData] = useState("");
  const [filtroBarbeiro, setFiltroBarbeiro] = useState("all");

  // Estados da paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(5);

  useEffect(() => {
    buscarAgendamentos();
  }, []);

  useEffect(() => {
    setPaginaAtual(1);
  }, [filtroStatus, filtroData, filtroBarbeiro]);

  async function buscarAgendamentos() {
    setLoading(true);
    setErro("");

    try {
      const [resposta, respostaServicos] = await Promise.all([
        api.get("/appointments"),
        api
          .get("/services", { params: { status: "all" } })
          .catch(() => api.get("/services"))
          .catch(() => ({ data: [] })),
      ]);

      const lista = Array.isArray(resposta.data)
        ? resposta.data
        : resposta.data?.appointments ?? [];

      const listaServicos = Array.isArray(respostaServicos.data)
        ? respostaServicos.data
        : respostaServicos.data?.services ?? [];

      setAppointments(lista);
      setServicesCatalog(listaServicos);
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao carregar agendamentos.");
    } finally {
      setLoading(false);
    }
  }

  const servicoPorId = useMemo(() => {
    const mapa = new Map<number, ServiceCatalogItem>();
    for (const srv of servicesCatalog) {
      mapa.set(Number(srv.id), srv);
    }
    return mapa;
  }, [servicesCatalog]);

  const servicoPorNome = useMemo(() => {
    const mapa = new Map<string, ServiceCatalogItem>();
    for (const srv of servicesCatalog) {
      if (srv.name) {
        mapa.set(srv.name.trim().toLowerCase(), srv);
      }
    }
    return mapa;
  }, [servicesCatalog]);

  function obterDescricaoServico(item: Appointment): string {
    const direta = item.service?.description ?? item.service_description;
    if (direta && direta.trim()) {
      return direta.trim();
    }

    const serviceId = item.service?.id ?? item.service_id;
    if (serviceId !== undefined) {
      const descPorId = servicoPorId.get(Number(serviceId))?.description;
      if (descPorId && descPorId.trim()) {
        return descPorId.trim();
      }
    }

    const nomeServico = (item.service?.name ?? item.service_name ?? "").trim().toLowerCase();
    if (nomeServico) {
      const descPorNome = servicoPorNome.get(nomeServico)?.description;
      if (descPorNome && descPorNome.trim()) {
        return descPorNome.trim();
      }
    }

    return "";
  }

  async function atualizarStatus(id: number, novoStatus: AppointmentStatus) {
    setErro("");
    setAtualizandoId(id);

    try {
      await api.patch(`/appointments/${id}`, { status: novoStatus });
      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: novoStatus } : item))
      );
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao atualizar status.");
    } finally {
      setAtualizandoId(null);
    }
  }

  async function cancelarAgendamentoCliente(item: Appointment) {
    const confirmou = window.confirm(
      `Deseja cancelar o agendamento de "${item.service?.name ?? item.service_name ?? "serviço"}"?`
    );
    if (!confirmou) return;

    setErro("");
    setAtualizandoId(item.id);

    try {
      await api.patch(`/appointments/${item.id}/cancel`).catch(() =>
        api.patch(`/appointments/${item.id}`, { status: "canceled" })
      );

      setAppointments((prev) =>
        prev.map((ag) => (ag.id === item.id ? { ...ag, status: "canceled" } : ag))
      );
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao cancelar agendamento.");
    } finally {
      setAtualizandoId(null);
    }
  }

  async function excluirAgendamento(id: number) {
    const confirmou = window.confirm(`Deseja realmente excluir o agendamento #${id}?`);
    if (!confirmou) return;

    setErro("");
    setExcluindoId(id);

    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao excluir agendamento.");
    } finally {
      setExcluindoId(null);
    }
  }

  const barbeirosDisponiveis = useMemo(() => {
    const nomes = new Set<string>();
    for (const item of appointments) {
      const nomeBarbeiro = (item.barber?.name ?? item.barber_name ?? "").trim();
      if (nomeBarbeiro) {
        nomes.add(nomeBarbeiro);
      }
    }
    return Array.from(nomes).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [appointments]);

  const agendamentosFiltrados = useMemo(() => {
    return appointments.filter((item) => {
      if (filtroStatus !== "all" && item.status !== filtroStatus) {
        return false;
      }

      if (filtroData) {
        const dataItem = extrairDataISO(item);
        if (dataItem !== filtroData) {
          return false;
        }
      }

      if (!isCliente && filtroBarbeiro !== "all") {
        const nomeBarbeiro = (item.barber?.name ?? item.barber_name ?? "").trim();
        if (nomeBarbeiro !== filtroBarbeiro) {
          return false;
        }
      }

      return true;
    });
  }, [appointments, filtroStatus, filtroData, filtroBarbeiro, isCliente]);

  const totalPaginas = Math.max(1, Math.ceil(agendamentosFiltrados.length / itensPorPagina));
  const paginaSegura = Math.min(paginaAtual, totalPaginas);

  const agendamentosPaginados = useMemo(() => {
    const inicio = (paginaSegura - 1) * itensPorPagina;
    return agendamentosFiltrados.slice(inicio, inicio + itensPorPagina);
  }, [agendamentosFiltrados, paginaSegura, itensPorPagina]);

  const resumoContagem = useMemo(() => {
    const base = filtroData ? agendamentosFiltrados : appointments;
    return {
      total: base.length,
      pending: base.filter((a) => a.status === "pending").length,
      confirmed: base.filter((a) => a.status === "confirmed").length,
      completed: base.filter((a) => a.status === "completed").length,
      canceled: base.filter((a) => a.status === "canceled").length,
    };
  }, [appointments, agendamentosFiltrados, filtroData]);

  const temFiltroAtivo =
    filtroStatus !== "all" ||
    Boolean(filtroData) ||
    (!isCliente && filtroBarbeiro !== "all");

  function limparFiltros() {
    setFiltroStatus("all");
    setFiltroData("");
    setFiltroBarbeiro("all");
  }

  return (
    <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6">
      <SectionHeading
        titulo={`${isCliente ? "Meus Agendamentos" : "Agendamentos"} (${agendamentosFiltrados.length}${
          temFiltroAtivo ? ` de ${appointments.length}` : ""
        })`}
        subtitulo={
          isCliente
            ? "Consulte o status dos seus atendimentos ou cancele um horário pendente/confirmado."
            : "Acompanhe e atualize o status dos atendimentos da barbearia."
        }
        icone={Scissors}
        acaoDireita={
          <button
            type="button"
            onClick={buscarAgendamentos}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-amber-400 ${loading ? "animate-spin" : ""}`}
            />
            <span>{loading ? "Atualizando..." : "Atualizar lista"}</span>
          </button>
        }
      />

      {/* Resumo rápido do dia ou geral */}
      {!loading && appointments.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 px-3 py-2">
            <span className="block text-[11px] text-neutral-400">
              {filtroData ? "Pendentes na data" : "Pendentes"}
            </span>
            <span className="text-sm font-semibold text-amber-300">
              {resumoContagem.pending}
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 px-3 py-2">
            <span className="block text-[11px] text-neutral-400">
              {filtroData ? "Confirmados na data" : "Confirmados"}
            </span>
            <span className="text-sm font-semibold text-emerald-300">
              {resumoContagem.confirmed}
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 px-3 py-2">
            <span className="block text-[11px] text-neutral-400">
              {filtroData ? "Concluídos na data" : "Concluídos"}
            </span>
            <span className="text-sm font-semibold text-sky-300">
              {resumoContagem.completed}
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-neutral-950/60 px-3 py-2">
            <span className="block text-[11px] text-neutral-400">
              {filtroData ? "Cancelados na data" : "Cancelados"}
            </span>
            <span className="text-sm font-semibold text-red-300">
              {resumoContagem.canceled}
            </span>
          </div>
        </div>
      )}

      {/* Barra de filtros rápidos */}
      {!loading && appointments.length > 0 && (
        <div className="space-y-3 rounded-lg border border-amber-500/30 bg-neutral-950/50 p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: "Todos" },
                { key: "pending", label: "Pendentes" },
                { key: "confirmed", label: "Confirmados" },
                { key: "completed", label: "Concluídos" },
                { key: "canceled", label: "Cancelados" },
              ] as const
            ).map((aba) => (
              <button
                key={aba.key}
                type="button"
                onClick={() => setFiltroStatus(aba.key)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  filtroStatus === aba.key
                    ? "bg-amber-500 font-semibold text-neutral-950"
                    : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                }`}
              >
                {aba.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              <label htmlFor="filtro-data-agendamentos" className="text-neutral-400">
                Data:
              </label>
              <input
                id="filtro-data-agendamentos"
                type="date"
                value={filtroData}
                onChange={(e) => setFiltroData(e.target.value)}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {!isCliente && (
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-amber-400" />
                <label htmlFor="filtro-barbeiro-agendamentos" className="text-neutral-400">
                  Barbeiro:
                </label>
                <select
                  id="filtro-barbeiro-agendamentos"
                  value={filtroBarbeiro}
                  onChange={(e) => setFiltroBarbeiro(e.target.value)}
                  className="rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="all">Todos os barbeiros</option>
                  {barbeirosDisponiveis.map((nome) => (
                    <option key={nome} value={nome}>
                      {nome}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {temFiltroAtivo && (
              <button
                type="button"
                onClick={limparFiltros}
                className="ml-auto cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 px-2.5 py-1 text-xs font-medium text-neutral-300 transition hover:border-amber-500 hover:text-amber-400"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      )}

      {/* Espaçamento maior entre os filtros e a lista */}
      <div className="mt-8">
        {loading && (
          <p className="py-4 text-sm text-neutral-400">Carregando agendamentos...</p>
        )}

        {!loading && erro && (
          <FeedbackBanner variant="error" message={erro} className="mb-4" />
        )}

        {!loading && agendamentosPaginados.length === 0 ? (
          <p className="py-4 text-sm text-neutral-400">
            {temFiltroAtivo
              ? "Nenhum agendamento encontrado com os filtros selecionados."
              : isCliente
              ? "Você ainda não possui agendamentos."
              : "Nenhum agendamento encontrado."}
          </p>
        ) : (
          <ul className="space-y-3">
            {agendamentosPaginados.map((item) => {
              const cliente = item.client?.name ?? item.client_name ?? "Cliente";
              const barbeiro = item.barber?.name ?? item.barber_name ?? "Barbeiro";
              const servico = item.service?.name ?? item.service_name ?? "Serviço";
              const descricaoServico = obterDescricaoServico(item);
              const dataFormatada = formatarDataAgendamento(item);
              const horario = (item.start_time ?? item.time ?? "").slice(0, 5);
              const ocupandoItem = atualizandoId === item.id || excluindoId === item.id;
              const podeCancelarCliente =
                isCliente && (item.status === "pending" || item.status === "confirmed");

              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-neutral-950/60 p-4 text-sm"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <Scissors className="h-3.5 w-3.5 text-amber-400" />
                        <span>{servico}</span>
                        <span className="text-xs font-normal text-neutral-400">
                          · #{item.id}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-neutral-800/80 px-2 py-0.5 text-xs font-medium text-amber-300">
                        {dataFormatada && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{dataFormatada}</span>
                          </span>
                        )}
                        {dataFormatada && horario && <span>·</span>}
                        {horario && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{horario}</span>
                          </span>
                        )}
                        {!dataFormatada && !horario && <span>Data não informada</span>}
                      </span>
                    </div>

                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400">
                      {!isCliente && (
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3 w-3 text-neutral-500" />
                          <span>
                            Cliente: <span className="text-neutral-200">{cliente}</span>
                          </span>
                          <span>·</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Scissors className="h-3 w-3 text-amber-400/80" />
                        <span>
                          Barbeiro: <span className="text-neutral-200">{barbeiro}</span>
                        </span>
                      </span>
                    </p>

                    {descricaoServico && (
                      <p className="text-xs text-neutral-400">
                        Descrição: <span className="text-neutral-300">{descricaoServico}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
                      {STATUS_LABEL[item.status] ?? item.status}
                    </span>

                    {isCliente ? (
                      podeCancelarCliente && (
                        <button
                          type="button"
                          disabled={ocupandoItem}
                          onClick={() => cancelarAgendamentoCliente(item)}
                          className="cursor-pointer rounded-lg border border-red-500/40 bg-red-950/40 px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-400 hover:bg-red-900/50 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {atualizandoId === item.id ? "Cancelando..." : "Cancelar"}
                        </button>
                      )
                    ) : (
                      <>
                        <select
                          aria-label={`Status do agendamento ${item.id}`}
                          value={item.status}
                          disabled={ocupandoItem}
                          onChange={(e) =>
                            atualizarStatus(item.id, e.target.value as AppointmentStatus)
                          }
                          className="rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs text-neutral-100 focus:border-amber-500 focus:outline-none disabled:opacity-50"
                        >
                          <option value="pending">Pendente</option>
                          <option value="confirmed">Confirmado</option>
                          <option value="completed">Concluído</option>
                          <option value="canceled">Cancelado</option>
                        </select>

                        <button
                          type="button"
                          disabled={ocupandoItem}
                          onClick={() => excluirAgendamento(item.id)}
                          className="cursor-pointer rounded-lg border border-red-500/40 bg-red-950/40 px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-400 hover:bg-red-900/50 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {excluindoId === item.id ? "Excluindo..." : "Excluir"}
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Paginação */}
        {!loading && agendamentosFiltrados.length > 0 && (
          <PaginationBar
            paginaAtual={paginaSegura}
            totalPaginas={totalPaginas}
            totalItens={agendamentosFiltrados.length}
            nomeItem="agendamentos"
            itensPorPagina={itensPorPagina}
            onChangePagina={setPaginaAtual}
            onChangeItensPorPagina={(novoTamanho) => {
              setItensPorPagina(novoTamanho);
              setPaginaAtual(1);
            }}
          />
        )}
      </div>
    </section>
  );
}