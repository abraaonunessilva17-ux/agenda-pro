"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Scissors,
  User,
  Users,
} from "lucide-react";
import { api } from "../../services/api";
import { BarberPoleBadge } from "../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../components/ui/FeedbackBanner";
import { SectionHeading } from "../../components/ui/SectionHeading";
import SecaoAgendamentos from "../../components/SecaoAgendamentos";

type RoleUsuario = "client" | "barber" | "admin" | null;

interface UsuarioOpcao {
  id: number;
  name: string;
  role?: string;
  active?: boolean;
}

interface ServicoOpcao {
  id: number;
  name: string;
  price?: number;
  duration?: number;
  active?: boolean;
}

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

function obterRoleLogado(): RoleUsuario {
  if (typeof window === "undefined") return null;
  const rawUser = localStorage.getItem("user") || localStorage.getItem("usuario");
  const tokenSalvo = localStorage.getItem("token") || undefined;

  if (!rawUser && !tokenSalvo) return null;

  try {
    const parsed = rawUser ? JSON.parse(rawUser) : {};
    const usuarioDados = parsed?.usuario ?? parsed?.user ?? parsed;
    const payloadToken = decodificarPayloadJwt(usuarioDados?.token || tokenSalvo);

    const roleTexto = String(
      usuarioDados?.role ?? payloadToken?.role ?? ""
    ).toLowerCase();
    const isAdmin =
      Boolean(usuarioDados?.admin) ||
      Boolean(payloadToken?.admin) ||
      roleTexto === "admin";

    if (isAdmin) return "admin";
    if (roleTexto === "barber") return "barber";
    if (roleTexto === "client") return "client";
    return null;
  } catch {
    return null;
  }
}

function calcularHorarioFim(horaInicio: string, duracaoMinutos?: number): string | undefined {
  if (!horaInicio || !duracaoMinutos || duracaoMinutos <= 0) return undefined;
  const partes = horaInicio.split(":");
  if (partes.length < 2) return undefined;

  const horas = Number(partes[0]);
  const minutos = Number(partes[1]);
  if (Number.isNaN(horas) || Number.isNaN(minutos)) return undefined;

  const totalMinutos = horas * 60 + minutos + duracaoMinutos;
  const fimHoras = String(Math.floor((totalMinutos % (24 * 60)) / 60)).padStart(2, "0");
  const fimMinutos = String(totalMinutos % 60).padStart(2, "0");

  return `${fimHoras}:${fimMinutos}`;
}

function extrairListaHorarios(payload: any): string[] {
  const candidatos = [
    payload?.availableSlots,
    payload?.available_slots,
    payload?.slots,
    payload?.horarios,
    payload?.times,
    payload?.data?.availableSlots,
    payload?.data?.slots,
    payload?.data?.horarios,
    payload?.data,
    payload,
  ];

  for (const item of candidatos) {
    if (Array.isArray(item)) {
      const normalizados = item
        .map((slot: any) => {
          if (typeof slot === "string") return slot.slice(0, 5);
          if (slot && typeof slot === "object") {
            const valor =
              slot.time ??
              slot.hora ??
              slot.start_time ??
              slot.startTime ??
              slot.slot ??
              "";
            return String(valor).slice(0, 5);
          }
          return "";
        })
        .filter((h) => /^\d{2}:\d{2}$/.test(h));

      if (normalizados.length > 0) return normalizados;
    }
  }

  return [];
}

export default function AgendamentosPage() {
  const [role, setRole] = useState<RoleUsuario>(null);
  const [clients, setClients] = useState<UsuarioOpcao[]>([]);
  const [barbers, setBarbers] = useState<UsuarioOpcao[]>([]);
  const [services, setServices] = useState<ServicoOpcao[]>([]);

  const [clientId, setClientId] = useState("");
  const [barberId, setBarberId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [horariosDisponiveis, setHorariosDisponiveis] = useState<string[]>([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [chaveLista, setChaveLista] = useState(0);

  const isCliente = role === "client";

  useEffect(() => {
    const roleAtual = obterRoleLogado();
    setRole(roleAtual);

    async function carregarOpcoes() {
      try {
        const requests: Promise<any>[] = [
          api.get("/services").catch(() => api.get("/services", { params: { status: "all" } })),
        ];

        if (roleAtual !== "client") {
          requests.unshift(api.get("/users"));
        }

        const resultados = await Promise.allSettled(requests);

        let offset = 0;
        if (roleAtual !== "client") {
          const resUsers = resultados[0];
          offset = 1;
          if (resUsers.status === "fulfilled") {
            const listaUsers: UsuarioOpcao[] = Array.isArray(resUsers.value.data)
              ? resUsers.value.data
              : resUsers.value.data?.users ?? [];

            setClients(listaUsers.filter((u) => u.role === "client" && u.active !== false));
            setBarbers(listaUsers.filter((u) => u.role === "barber" && u.active !== false));
          }
        } else {
          setClients([]);
          try {
            const tentativasBarbeiros = [
              () => api.get("/barbers"),
              () => api.get("/users/barbers"),
              () => api.get("/users", { params: { role: "barber" } }),
            ];

            let encontrados: UsuarioOpcao[] = [];

            for (const tentar of tentativasBarbeiros) {
              try {
                const resBarbers = await tentar();
                const lista = Array.isArray(resBarbers.data)
                  ? resBarbers.data
                  : resBarbers.data?.barbers ??
                    resBarbers.data?.users ??
                    resBarbers.data?.data ??
                    [];

                const ativos = lista.filter(
                  (b: UsuarioOpcao) => b?.id && b?.name && b?.active !== false
                );

                if (ativos.length > 0) {
                  encontrados = ativos;
                  break;
                }
              } catch {
                // Tenta a próxima rota candidata
              }
            }

            setBarbers(encontrados);
          } catch {
            setBarbers([]);
          }
        }

        const resServices = resultados[offset];
        if (resServices?.status === "fulfilled") {
          const listaServices: ServicoOpcao[] = Array.isArray(resServices.value.data)
            ? resServices.value.data
            : resServices.value.data?.services ?? [];
          setServices(listaServices.filter((s) => s.active !== false));
        }
      } catch {
        // Mantém a página funcional mesmo se alguma rota exigir permissão específica
      }
    }

    carregarOpcoes();
  }, []);

  useEffect(() => {
    if (!barberId || !date) {
      setHorariosDisponiveis([]);
      return;
    }

    let cancelado = false;

    async function buscarHorariosDisponiveis() {
      setCarregandoHorarios(true);
      setHorariosDisponiveis([]);

      const params = {
        barber_id: Number(barberId),
        barberId: Number(barberId),
        date,
        appointment_date: date,
        ...(serviceId ? { service_id: Number(serviceId), serviceId: Number(serviceId) } : {}),
      };

      const tentativas = [
        () => api.get("/appointments/available-slots", { params }),
        () => api.get(`/barbers/${barberId}/available-slots`, { params }),
        () => api.get(`/barbers/${barberId}/slots`, { params }),
        () => api.get(`/barbers/${barberId}/working-hours`, { params }),
        () => api.get("/availability", { params }),
        () => api.get("/working-hours", { params }),
        () => api.get("/schedules/available", { params }),
        () => api.get("/schedules", { params }),
      ];

      for (const tentar of tentativas) {
        try {
          const res = await tentar();
          const formatados = extrairListaHorarios(res.data);
          if (!cancelado && formatados.length > 0) {
            setHorariosDisponiveis(formatados);
            break;
          }
        } catch {
          // Tenta a próxima rota candidata até encontrar a do backend
        }
      }

      if (!cancelado) {
        setCarregandoHorarios(false);
      }
    }

    buscarHorariosDisponiveis();

    return () => {
      cancelado = true;
    };
  }, [barberId, date, serviceId]);

  useEffect(() => {
    if (!sucesso) return;
    const timer = setTimeout(() => setSucesso(""), 4000);
    return () => clearTimeout(timer);
  }, [sucesso]);

   useEffect(() => {
    if (!erro) return;
    const timer = setTimeout(() => setErro(""), 4000);
    return () => clearTimeout(timer);
  }, [erro]);

  async function handleCriarAgendamento(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!barberId || !serviceId || !date || !time) {
      setErro("Preencha barbeiro, serviço, data e horário.");
      return;
    }

    const servicoSelecionado = services.find((s) => String(s.id) === String(serviceId));
    const endTime = calcularHorarioFim(time, servicoSelecionado?.duration);
    const appointmentDate = `${date} ${time}`;

    setSalvando(true);
    try {
      await api.post("/appointments", {
        ...(!isCliente && clientId ? { client_id: Number(clientId) } : {}),
        barber_id: Number(barberId),
        service_id: Number(serviceId),
        appointment_date: appointmentDate,
        date,
        time,
        start_time: time,
        ...(endTime ? { end_time: endTime } : {}),
      });

      setSucesso("Agendamento criado com sucesso!");
      setClientId("");
      setBarberId("");
      setServiceId("");
      setDate("");
      setTime("");
      setHorariosDisponiveis([]);
      setChaveLista((prev) => prev + 1);
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao criar agendamento.");
    } finally {
      setSalvando(false);
    }
  }

  const hrefVoltar =
    role === "admin"
      ? "/admin"
      : role === "barber"
      ? "/painel_barber"
      : "/painel_cliente";

  const labelVoltar =
    role === "admin" ? "Voltar ao Painel" : "Voltar ao Início";

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-8 text-neutral-100 sm:px-6">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-500/30 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-neutral-900 px-2.5 py-2 text-amber-400">
              <BarberPoleBadge className="h-7 w-1.5" />
            </div>

            <div>
              <h1 className="font-brand text-2xl font-bold tracking-wider text-white">
                Agenda<span className="text-amber-400">-PRO</span> · Agendamentos
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                {isCliente
                  ? "Acompanhe seus horários marcados e agende um novo atendimento."
                  : "Acompanhe, filtre e atualize o status dos atendimentos da barbearia."}
              </p>
            </div>
          </div>

          <Link
            href={hrefVoltar}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-amber-400 transition hover:border-amber-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{labelVoltar}</span>
          </Link>
        </header>

        <FeedbackBanner variant="error" message={erro} />
        <FeedbackBanner variant="success" message={sucesso} />

        <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6">
          <SectionHeading
            titulo="Novo Agendamento"
            subtitulo={
              isCliente
                ? "Escolha o barbeiro, o serviço, a data e o horário desejado."
                : "Cadastre um novo horário para cliente, barbeiro e serviço."
            }
            icone={Scissors}
            borderClassName="border-neutral-800"
          />

          <form
            onSubmit={handleCriarAgendamento}
            className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
              isCliente ? "lg:grid-cols-4" : "lg:grid-cols-5"
            }`}
          >
            {!isCliente && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  <span>Cliente</span>
                </label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                >
                  <option value="">Selecione o cliente...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                <User className="h-3.5 w-3.5 text-amber-400" />
                <span>Barbeiro</span>
              </label>
              <select
                value={barberId}
                onChange={(e) => {
                  setBarberId(e.target.value);
                  setTime("");
                }}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              >
                <option value="">Selecione o barbeiro...</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                <Scissors className="h-3.5 w-3.5 text-amber-400" />
                <span>Serviço</span>
              </label>
              <select
                value={serviceId}
                onChange={(e) => {
                  setServiceId(e.target.value);
                  setTime("");
                }}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              >
                <option value="">Selecione o serviço...</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                <span>Data</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime("");
                }}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>Horário</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
              />
            </div>

            {barberId && date && (
              <div
                className={`rounded-lg border border-amber-500/30 bg-neutral-950/70 p-3.5 sm:col-span-2 ${
                  isCliente ? "lg:col-span-4" : "lg:col-span-5"
                }`}
              >
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>Horários disponíveis</span>
                </p>

                {carregandoHorarios ? (
                  <p className="text-xs text-neutral-400">Buscando horários disponíveis...</p>
                ) : horariosDisponiveis.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {horariosDisponiveis.map((slot) => {
                      const selecionado = time === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTime(slot)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            selecionado
                              ? "bg-amber-500 text-neutral-950"
                              : "border border-neutral-700 bg-neutral-900 text-neutral-200 hover:border-amber-500 hover:text-white"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          <span>{slot}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Nenhum horário retornado para a combinação selecionada — você pode informar manualmente no campo Horário.
                  </p>
                )}
              </div>
            )}

            <div
              className={`flex justify-end pt-1 sm:col-span-2 ${
                isCliente ? "lg:col-span-4" : "lg:col-span-5"
              }`}
            >
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>{salvando ? "Salvando..." : "Criar Agendamento"}</span>
              </button>
            </div>
          </form>
        </section>

        <SecaoAgendamentos key={chaveLista} role={role} />
      </div>
    </main>
  );
}