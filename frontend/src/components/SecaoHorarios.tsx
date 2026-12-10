"use client";
import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Pencil,
  PlusCircle,
  Scissors,
  Trash2,
  UserCheck,
} from "lucide-react";
import { FeedbackBanner } from "./ui/FeedbackBanner";
import { SectionHeading } from "./ui/SectionHeading";
import { api } from "../services/api"; // ajuste os "../" conforme a pasta onde está seu api.ts

export interface BarberOption {
  id: number;
  name: string;
  email: string;
  role: "client" | "barber" | "admin";
  active?: boolean;
}

export interface WorkingHour {
  id: number;
  barber_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

interface SecaoHorariosProps {
  barbers: BarberOption[];
}

const DIAS_SEMANA: string[] = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export default function SecaoHorarios({ barbers }: SecaoHorariosProps) {
  // Barbeiro selecionado e lista de horários dele vindos da API
  const [barberSelecionadoId, setBarberSelecionadoId] = useState<number | "">("");
  const [horarios, setHorarios] = useState<WorkingHour[]>([]);

  // Campos do formulário de novo horário
  const [dayOfWeek, setDayOfWeek] = useState<number>(1); // 1 = Segunda-feira
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("18:00");

  // Estados de carregamento e feedback
  const [loadingHorarios, setLoadingHorarios] = useState<boolean>(false);
  const [salvando, setSalvando] = useState<boolean>(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  // Estados da edição inline de um horário existente
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editStartTime, setEditStartTime] = useState<string>("");
  const [editEndTime, setEditEndTime] = useState<string>("");

  useEffect(() => { // Para fazer a mensagem de erro sumir depois de alguns segundos.
    if (!erro) return;

    const timer = setTimeout(() => {
      setErro("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [erro]);

  useEffect(() => { // Para fazer a mensagem de sucesso sumir depois de um tempo.
    if (!sucesso) return;
    const timer = setTimeout(() => setSucesso(""), 4000);
    return () => clearTimeout(timer);
  }, [sucesso]);

  async function buscarHorarios(idBarbeiro: number) {
    setLoadingHorarios(true);
    setErro(null);

    try {
      const resposta = await api.get(`/working_hours/${idBarbeiro}`);
      setHorarios(Array.isArray(resposta.data) ? resposta.data : []);
    } catch (err: any) {
      const mensagem =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Erro ao buscar horários.";
      setErro(String(mensagem));
    } finally {
      setLoadingHorarios(false);
    }
  }

  async function handleAdicionarHorario(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    if (barberSelecionadoId === "") {
      setErro("Selecione um barbeiro antes de adicionar o horário.");
      return;
    }

    if (!startTime || !endTime) {
      setErro("Preencha o horário de início e de término.");
      return;
    }

    if (endTime <= startTime) {
      setErro("O horário de término deve ser maior que o de início.");
      return;
    }

    setSalvando(true);

    try {
      await api.post(`/working_hours/${barberSelecionadoId}`, {
        day_of_week: dayOfWeek,
        start_time: startTime,
        end_time: endTime,
      });

      setSucesso("Horário adicionado com sucesso!");
      await buscarHorarios(Number(barberSelecionadoId));
    } catch (err: any) {
      const mensagem =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Erro ao salvar horário.";
      setErro(String(mensagem));
    } finally {
      setSalvando(false);
    }
  }

  function iniciarEdicao(horario: WorkingHour) {
    setErro(null);
    setSucesso(null);
    setEditandoId(horario.id);
    setEditStartTime(horario.start_time);
    setEditEndTime(horario.end_time);
  }

  async function handleSalvarEdicao(idHorario: number) {
    setErro(null);
    setSucesso(null);

    if (!editStartTime || !editEndTime) {
      setErro("Preencha o horário de início e de término.");
      return;
    }

    if (editEndTime <= editStartTime) {
      setErro("O horário de término deve ser maior que o de início.");
      return;
    }

    setSalvando(true);

    try {
      await api.put(`/working_hours/${idHorario}`, {
        start_time: editStartTime,
        end_time: editEndTime,
      });

      setEditandoId(null);
      setSucesso("Horário atualizado com sucesso!");

      if (barberSelecionadoId !== "") {
        await buscarHorarios(Number(barberSelecionadoId));
      }
    } catch (err: any) {
      const mensagem =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Erro ao atualizar horário.";
      setErro(String(mensagem));
    } finally {
      setSalvando(false);
    }
  }

  async function handleDeletarHorario(idHorario: number) {
    const confirmar = window.confirm("Deseja remover este horário?");
    if (!confirmar) return;

    setErro(null);
    setSucesso(null);
    setSalvando(true);

    try {
      await api.delete(`/working_hours/${idHorario}`);
      setSucesso("Horário removido com sucesso!");

      if (barberSelecionadoId !== "") {
        await buscarHorarios(Number(barberSelecionadoId));
      }
    } catch (err: any) {
      const mensagem =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Erro ao excluir horário.";
      setErro(String(mensagem));
    } finally {
      setSalvando(false);
    }
  }

  useEffect(() => {
    if (barbers.length > 0 && barberSelecionadoId === "") {
      setBarberSelecionadoId(barbers[0].id);
    }
  }, [barbers, barberSelecionadoId]);

  useEffect(() => {
    if (barberSelecionadoId !== "") {
      setEditandoId(null);
      buscarHorarios(Number(barberSelecionadoId));
    }
  }, [barberSelecionadoId]);

  return (
    <div className="space-y-6">
      {/* Mensagens de erro e sucesso */}
      <FeedbackBanner variant="error" message={erro} />
      <FeedbackBanner variant="success" message={sucesso} />

      {/* Seletor de barbeiro e formulário de adição */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-zinc-900 p-5">
          <SectionHeading
            titulo="1. Selecione o Barbeiro"
            icone={UserCheck}
            borderClassName="border-zinc-800"
          />

          {barbers.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Nenhum barbeiro cadastrado.
            </p>
          ) : (
            <select
              value={barberSelecionadoId}
              onChange={(e) =>
                setBarberSelecionadoId(
                  e.target.value ? Number(e.target.value) : ""
                )
              }
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="">Escolha um barbeiro</option>
              {barbers.map((barber) => (
                <option key={barber.id} value={barber.id}>
                  {barber.name} ({barber.email})
                </option>
              ))}
            </select>
          )}
        </div>

        <form
          onSubmit={handleAdicionarHorario}
          className="space-y-4 rounded-xl border border-amber-500/30 bg-zinc-900 p-5"
        >
          <SectionHeading
            titulo="2. Adicionar Horário"
            icone={PlusCircle}
            borderClassName="border-zinc-800"
          />

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              <span>Dia da semana</span>
            </label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
            >
              {DIAS_SEMANA.map((nomeDia, index) => (
                <option key={index} value={index}>
                  {nomeDia}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>Início</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>Término</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvando || barberSelecionadoId === ""}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            <Scissors className="h-4 w-4" />
            <span>{salvando ? "Salvando..." : "Adicionar Horário"}</span>
          </button>
        </form>
      </div>

      {/* Lista de horários do barbeiro */}
      <div className="space-y-4 rounded-xl border border-amber-500/30 bg-zinc-900 p-5">
        <SectionHeading
          titulo="3. Expediente Cadastrado"
          icone={Clock}
          borderClassName="border-zinc-800"
        />

        {barberSelecionadoId === "" ? (
          <p className="text-sm text-zinc-400">
            Selecione um barbeiro para ver os horários.
          </p>
        ) : loadingHorarios ? (
          <p className="text-sm text-zinc-400">Carregando horários...</p>
        ) : horarios.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Nenhum horário cadastrado para este barbeiro.
          </p>
        ) : (
          <div className="space-y-3">
            {horarios.map((horario) => {
              const emEdicao = editandoId === horario.id;

              return (
                <div
                  key={horario.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-amber-500/20 bg-zinc-950 p-3.5"
                >
                  <div>
                    <p className="font-medium text-zinc-100">
                      {DIAS_SEMANA[horario.day_of_week] ??
                        `Dia ${horario.day_of_week}`}
                    </p>

                    {emEdicao ? (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="time"
                          value={editStartTime}
                          onChange={(e) => setEditStartTime(e.target.value)}
                          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100"
                        />
                        <span className="text-zinc-400">até</span>
                        <input
                          type="time"
                          value={editEndTime}
                          onChange={(e) => setEditEndTime(e.target.value)}
                          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100"
                        />
                      </div>
                    ) : (
                      <p className="inline-flex items-center gap-1.5 text-sm text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          {horario.start_time} – {horario.end_time}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {emEdicao ? (
                      <>
                        <button
                          type="button"
                          disabled={salvando}
                          onClick={() => handleSalvarEdicao(horario.id)}
                          className="cursor-pointer rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
                        >
                          Salvar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditandoId(null)}
                          className="cursor-pointer rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-200 transition hover:bg-zinc-700"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => iniciarEdicao(horario)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          disabled={salvando}
                          onClick={() => handleDeletarHorario(horario.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-800 bg-red-950/80 px-3 py-1.5 text-xs text-red-200 transition hover:bg-red-900"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Excluir</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}