"use client";
import { useState, useEffect } from "react";
import { api } from "../../../services/api";
import Link from "next/link";
import { BarberPoleBadge } from "../../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../../components/ui/FeedbackBanner";
import { PaginationBar } from "../../../components/ui/PaginationBar";
import { SectionHeading } from "../../../components/ui/SectionHeading";
import {
    Clock,
    DollarSign,
    FileText,
    Pencil,
    PlusCircle,
    Scissors,
    X,
} from "lucide-react";

export interface Service {
    id: number;
    name: string;
    description: string;
    price: number;
    duration: number;
    active?: boolean;
}

export default function CriarServico() {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [duration, setDuration] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [enviando, setEnviando] = useState(false);

    const [services, setServices] = useState<Service[]>([]);
    const [carregandoLista, setCarregandoLista] = useState(true);
    const [filtroStatus, setFiltroStatus] = useState<"active" | "inactive" | "all">("active");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [itensPorPagina, setItensPorPagina] = useState(5);

    const [desativandoId, setDesativandoId] = useState<number | null>(null);
    const [reativandoId, setReativandoId] = useState<number | null>(null);

    const [servicoEditando, setServicoEditando] = useState<Service | null>(null);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editPrice, setEditPrice] = useState("");
    const [editDuration, setEditDuration] = useState("");
    const [editActive, setEditActive] = useState(true);
    const [salvandoEdicao, setSalvandoEdicao] = useState(false);
    const [erroModal, setErroModal] = useState("");

    useEffect(() => {
        buscarServicos();
    }, []);

    useEffect(() => {
        setPaginaAtual(1);
    }, [filtroStatus]);

    useEffect(() => {
        if (!erro) return;
        const timer = setTimeout(() => setErro(""), 4000);
        return () => clearTimeout(timer);
    }, [erro]);

    useEffect(() => {
        if (!sucesso) return;
        const timer = setTimeout(() => setSucesso(""), 4000);
        return () => clearTimeout(timer);
    }, [sucesso]);

    async function buscarServicos() {
        setCarregandoLista(true);
        try {
            let resposta;
            try {
                resposta = await api.get("/services", { params: { status: "all" } });
            } catch {
                resposta = await api.get("/services");
            }

            const listaRecebida: Service[] = Array.isArray(resposta.data)
                ? resposta.data
                : resposta.data?.services ?? [];
            setServices(listaRecebida);
        } catch (err: any) {
            const mensagemBackend =
                typeof err.response?.data === "string"
                    ? err.response.data
                    : err.response?.data?.message;
            setErro(mensagemBackend || err.message || "Erro ao carregar serviços.");
        } finally {
            setCarregandoLista(false);
        }
    }

    async function criarService(e: React.FormEvent) {
        e.preventDefault();
        setErro("");
        setSucesso("");

        if (!name.trim()) {
            return setErro("Campo nome é obrigatório.");
        }
        if (!description.trim()) {
            return setErro("Campo description é obrigatório.");
        }

        const precoNumerico = Number(price.replace(",", "."));
        if (!Number.isFinite(precoNumerico) || precoNumerico <= 0) {
            return setErro("Informe um preço válido maior que zero.");
        }

        const durationNumerico = Number(duration);
        if (!Number.isInteger(durationNumerico) || durationNumerico <= 0) {
            return setErro("Informe uma duration válida em minutos (número inteiro).");
        }

        setEnviando(true);

        try {
            await api.post("/services", {
                name: name.trim(),
                description: description.trim(),
                price: precoNumerico,
                duration: durationNumerico,
            });

            setSucesso("Serviço cadastrado com sucesso");
            setName("");
            setDescription("");
            setPrice("");
            setDuration("");
            await buscarServicos();
        } catch (erro: any) {
            const mensagemBackend =
                typeof erro.response?.data === "string"
                    ? erro.response.data
                    : erro.response?.data?.message;

            setErro(mensagemBackend || erro.message || "Erro ao cadastrar serviço.");
        } finally {
            setEnviando(false);
        }
    }

    async function desativarServico(servico: Service) {
        const confirmou = window.confirm(`Tem certeza que deseja desativar o serviço "${servico.name}"?`);
        if (!confirmou) return;

        setErro("");
        setSucesso("");
        setDesativandoId(servico.id);

        try {
            await api.patch(`/services/${servico.id}/desativar`);

            setServices((prev) =>
                prev.map((s) => (s.id === servico.id ? { ...s, active: false } : s))
            );

            setSucesso(`Serviço "${servico.name}" desativado com sucesso.`);
        } catch (erro: any) {
            const mensagemBackend =
                typeof erro.response?.data === "string"
                    ? erro.response.data
                    : erro.response?.data?.message;

            setErro(mensagemBackend || erro.message || "Erro ao desativar serviço.");
        } finally {
            setDesativandoId(null);
        }
    }

    async function reativarServico(servico: Service) {
        setErro("");
        setSucesso("");
        setReativandoId(servico.id);

        try {
            await api.patch(`/services/${servico.id}/ativar`);

            setServices((prev) =>
                prev.map((s) =>
                    s.id === servico.id ? { ...s, active: true } : s
                )
            );

            setSucesso(`Serviço "${servico.name}" reativado com sucesso.`);
        } catch (erro: any) {
            const mensagemBackend =
                typeof erro.response?.data === "string"
                    ? erro.response.data
                    : erro.response?.data?.message;

            setErro(mensagemBackend || erro.message || "Erro ao reativar serviço.");
        } finally {
            setReativandoId(null);
        }
    }

    function abrirEdicao(servico: Service) {
        setErro("");
        setErroModal("");
        setSucesso("");
        setServicoEditando(servico);
        setEditName(servico.name);
        setEditDescription(servico.description);
        setEditPrice(String(servico.price));
        setEditDuration(String(servico.duration));
        setEditActive(servico.active !== false);
    }

    function fecharModalEdicao() {
        setErroModal("");
        setServicoEditando(null);
    }

    async function salvarEdicao(e: React.FormEvent) {
        e.preventDefault();
        if (!servicoEditando) return;

        setErroModal("");
        setSucesso("");

        const precoNumerico = Number(editPrice.replace(",", "."));
        if (!Number.isFinite(precoNumerico) || precoNumerico <= 0) {
            setErroModal("Informe um preço válido maior que zero.");
            return;
        }

        const durationNumerico = Number(editDuration);
        if (!Number.isInteger(durationNumerico) || durationNumerico <= 0) {
            setErroModal("Informe uma duração válida em minutos (número inteiro).");
            return;
        }

        const payload: Record<string, any> = {};

        if (editName.trim() !== servicoEditando.name) {
            payload.name = editName.trim();
        }
        if (editDescription.trim() !== servicoEditando.description) {
            payload.description = editDescription.trim();
        }
        if (precoNumerico !== Number(servicoEditando.price)) {
            payload.price = precoNumerico;
        }
        if (durationNumerico !== Number(servicoEditando.duration)) {
            payload.duration = durationNumerico;
        }

        const ativoAtual = servicoEditando.active !== false;
        if (editActive !== ativoAtual) {
            payload.active = editActive;
        }

        if (Object.keys(payload).length === 0) {
            setErroModal("Altere algum campo antes de salvar.");
            return;
        }

        setSalvandoEdicao(true);

        try {
            const resposta = await api.put(`/services/${servicoEditando.id}`, payload);
            const servicoAtualizado: Service | undefined = resposta.data?.servico ?? resposta.data?.service;

            setServices((prev) =>
                prev.map((s) =>
                    s.id === servicoEditando.id
                        ? servicoAtualizado ?? { ...s, ...payload }
                        : s
                )
            );

            setSucesso(`Serviço "${editName.trim()}" atualizado com sucesso.`);
            setErroModal("");
            setServicoEditando(null);
        } catch (erro: any) {
            const mensagemBackend =
                typeof erro.response?.data === "string"
                    ? erro.response.data
                    : erro.response?.data?.message;

            setErroModal(mensagemBackend || erro.message || "Erro ao atualizar serviço.");
        } finally {
            setSalvandoEdicao(false);
        }
    }

    const servicosFiltrados = services.filter((s) => {
        const estaAtivo = s.active !== false;
        if (filtroStatus === "active") return estaAtivo;
        if (filtroStatus === "inactive") return !estaAtivo;
        return true;
    });

    const totalPaginas = Math.max(1, Math.ceil(servicosFiltrados.length / itensPorPagina));
    const paginaSegura = Math.min(paginaAtual, totalPaginas);
    const indiceInicio = (paginaSegura - 1) * itensPorPagina;
    const servicosPaginados = servicosFiltrados.slice(
        indiceInicio,
        indiceInicio + itensPorPagina
    );

    const inputClass =
        "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-500 focus:outline-none";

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
                                Agenda<span className="text-amber-400">-PRO</span> · Gestão de Serviços
                            </h1>
                            <p className="mt-1 text-sm text-neutral-400">
                                Adicione novos serviços, valores, tempos de duração e gerencie status.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <Link
                            href="/admin"
                            className="rounded-lg border border-amber-500/30 bg-neutral-900 px-3.5 py-2 font-medium text-amber-400 transition hover:border-amber-500"
                        >
                            ← Painel admin
                        </Link>
                        <Link
                            href="/admin/usuarios"
                            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-300 transition hover:border-amber-500/40 hover:text-white"
                        >
                            Usuários
                        </Link>
                        <Link
                            href="/agendamentos"
                            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-300 transition hover:border-amber-500/40 hover:text-white"
                        >
                            Agendamentos →
                        </Link>
                    </div>
                </header>

                <FeedbackBanner variant="error" message={erro} />
                <FeedbackBanner variant="success" message={sucesso} />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section className="space-y-5 rounded-xl border border-amber-500/30 bg-neutral-900 p-6 lg:col-span-4">
                        <SectionHeading
                            titulo="Cadastrar Serviço"
                            subtitulo="Adicione novos serviços, valores e tempos de duração."
                            icone={PlusCircle}
                            borderClassName="border-neutral-800"
                        />

                        <form onSubmit={criarService} className="space-y-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                                    <Scissors className="h-3.5 w-3.5 text-amber-400" />
                                    <span>Nome do serviço *</span>
                                </label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="Ex: Corte Degradê"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                                    <FileText className="h-3.5 w-3.5 text-amber-400" />
                                    <span>Descrição *</span>
                                </label>
                                <textarea
                                    rows={3}
                                    className={inputClass}
                                    placeholder="Ex: Corte na máquina e tesoura com acabamento na navalha"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                                        <DollarSign className="h-3.5 w-3.5 text-amber-400" />
                                        <span>Preço (R$) *</span>
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        className={inputClass}
                                        placeholder="Ex: 35.00"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                                        <span>Duração (min) *</span>
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        step={1}
                                        className={inputClass}
                                        placeholder="Ex: 30"
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={enviando}
                                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                            >
                                <Scissors className="h-4 w-4" />
                                <span>{enviando ? "Cadastrando..." : "Cadastrar serviço"}</span>
                            </button>
                        </form>
                    </section>

                    <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6 lg:col-span-8">
                        <SectionHeading
                            titulo={`Serviços cadastrados (${servicosFiltrados.length})`}
                            icone={Scissors}
                            borderClassName="border-neutral-800"
                        />

                        <div className="mb-4 flex flex-wrap gap-1.5">
                            {[
                                { valor: "active", label: "Ativos" },
                                { valor: "inactive", label: "Inativos" },
                                { valor: "all", label: `Todos (${services.length})` },
                            ].map((aba) => (
                                <button
                                    key={aba.valor}
                                    type="button"
                                    onClick={() =>
                                        setFiltroStatus(aba.valor as "active" | "inactive" | "all")
                                    }
                                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                                        filtroStatus === aba.valor
                                            ? "bg-amber-500 font-semibold text-neutral-950"
                                            : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                                    }`}
                                >
                                    {aba.label}
                                </button>
                            ))}
                        </div>

                        {carregandoLista ? (
                            <p className="py-6 text-sm text-neutral-400">
                                Carregando serviços...
                            </p>
                        ) : servicosFiltrados.length === 0 ? (
                            <p className="py-6 text-sm text-neutral-400">
                                Nenhum serviço encontrado nessa categoria.
                            </p>
                        ) : (
                            <ul className="divide-y divide-neutral-800/80">
                                {servicosPaginados.map((servico) => {
                                    const estaInativo = servico.active === false;
                                    const ocupando =
                                        desativandoId === servico.id || reativandoId === servico.id;

                                    return (
                                        <li
                                            key={servico.id}
                                            className="flex flex-wrap items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0 text-sm"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                                                        <Scissors className="h-3.5 w-3.5 text-amber-400" />
                                                        <span>{servico.name}</span>
                                                    </span>
                                                    <span
                                                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                                            estaInativo
                                                                ? "bg-red-950 text-red-300"
                                                                : "bg-emerald-950 text-emerald-300"
                                                        }`}
                                                    >
                                                        {estaInativo ? "Inativo" : "Ativo"}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-neutral-400">
                                                    {servico.description}
                                                </p>
                                                <p className="mt-1 inline-flex items-center gap-1 text-xs text-neutral-400">
                                                    <Clock className="h-3 w-3 text-amber-400/80" />
                                                    <span>Duração: {servico.duration} min</span>
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 flex-col items-end gap-2">
                                                <span className="text-sm font-semibold text-amber-400">
                                                    R$ {Number(servico.price).toFixed(2)}
                                                </span>

                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirEdicao(servico)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-neutral-700 bg-neutral-800 px-2 py-0.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-400 cursor-pointer"
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                        <span>Editar</span>
                                                    </button>

                                                    {estaInativo ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => reativarServico(servico)}
                                                            disabled={ocupando}
                                                            className="rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                                        >
                                                            {reativandoId === servico.id
                                                                ? "Ativando..."
                                                                : "Ativar"}
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => desativarServico(servico)}
                                                            disabled={ocupando}
                                                            className="rounded-md border border-red-500/30 bg-red-950/40 px-2 py-0.5 text-xs font-medium text-red-300 transition hover:border-red-400 hover:bg-red-950 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                                                        >
                                                            {desativandoId === servico.id
                                                                ? "Desativando..."
                                                                : "Desativar"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        {!carregandoLista && servicosFiltrados.length > 0 && (
                            <PaginationBar
                                paginaAtual={paginaSegura}
                                totalPaginas={totalPaginas}
                                totalItens={servicosFiltrados.length}
                                nomeItem="serviços"
                                itensPorPagina={itensPorPagina}
                                onChangePagina={setPaginaAtual}
                                onChangeItensPorPagina={(novoTamanho) => {
                                    setItensPorPagina(novoTamanho);
                                    setPaginaAtual(1);
                                }}
                            />
                        )}
                    </section>
                </div>

                {servicoEditando && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
                        <div className="w-full max-w-lg rounded-xl border border-amber-500/30 bg-neutral-900 p-6 text-neutral-100 shadow-xl">
                            <div className="mb-4 flex items-center justify-between border-b border-neutral-800 pb-3">
                                <div className="flex items-center gap-2">
                                    <Pencil className="h-4 w-4 text-amber-400" />
                                    <h2 className="font-display text-lg font-semibold tracking-wide text-white uppercase">
                                        Editar Serviço
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={fecharModalEdicao}
                                    aria-label="Fechar modal de edição"
                                    className="rounded-lg p-1 text-neutral-400 transition hover:bg-neutral-800 hover:text-white cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <FeedbackBanner variant="error" message={erroModal} className="mb-4" />

                            <form onSubmit={salvarEdicao} className="space-y-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-medium text-neutral-300">Nome</label>
                                    <input
                                        type="text"
                                        className={inputClass}
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-medium text-neutral-300">Descrição</label>
                                    <textarea
                                        rows={3}
                                        className={inputClass}
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-medium text-neutral-300">Preço (R$)</label>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            className={inputClass}
                                            value={editPrice}
                                            onChange={(e) => setEditPrice(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-medium text-neutral-300">Duração (min)</label>
                                        <input
                                            type="number"
                                            min={1}
                                            step={1}
                                            className={inputClass}
                                            value={editDuration}
                                            onChange={(e) => setEditDuration(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-medium text-neutral-300">Status</label>
                                        <select
                                            className={inputClass}
                                            value={editActive ? "true" : "false"}
                                            onChange={(e) => setEditActive(e.target.value === "true")}
                                        >
                                            <option value="true">Ativo</option>
                                            <option value="false">Inativo</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={fecharModalEdicao}
                                        className="rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-medium text-neutral-200 transition hover:bg-neutral-700 cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={salvandoEdicao}
                                        className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
                                    >
                                        {salvandoEdicao ? "Salvando..." : "Salvar alterações"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}