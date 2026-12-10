"use client";
import { useState, useEffect } from "react";
import { api } from "../../../services/api";
import Link from "next/link";
import { BarberPoleBadge } from "../../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../../components/ui/FeedbackBanner";
import { PaginationBar } from "../../../components/ui/PaginationBar";
import { SectionHeading } from "../../../components/ui/SectionHeading";
import {
  Eye,
  EyeOff,
  FileText,
  Image,
  Lock,
  Mail,
  Pencil,
  Scissors,
  Sparkles,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";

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

function obterIniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export default function AdminUsuariosPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"client" | "barber" | "admin">("barber");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [users, setUsers] = useState<User[]>([]); // Recebe a lista de usuários cadastrados.
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [filtroRole, setFiltroRole] = useState<"admin" | "barber" | "client">("barber");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(5);
  const [perfisExpandidos, setPerfisExpandidos] = useState<Record<string, boolean>>({});

  const [desativandoId, setDesativandoId] = useState<number | null>(null); // Estado para o id do user que será desativado.
  const [reativandoUsuarioId, setReativandoUsuarioId] = useState<number | null>(null); // Id do usuário que está sendo reativado.

  const [usuarioEditando, setUsuarioEditando] = useState<User | null>(null); // Estado do usuário que está sendo editado.
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<"client" | "barber" | "admin">("client");
  const [editActive, setEditActive] = useState(true);
  const [editPassword, setEditPassword] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editSpecialty, setEditSpecialty] = useState("");
  const [editBio, setEditBio] = useState("");
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [erroModal, setErroModal] = useState(""); // Erro específico do modal de edição.

  useEffect(() => {
    buscarUsuarios(); // Carrega a lista de usuários ao abrir a página.
  }, []);

  useEffect(() => {
    setPaginaAtual(1); // Volta para a primeira página ao trocar o filtro de perfil.
  }, [filtroRole]);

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

  function chavePerfil(user: User): string {
    return String(user.id ?? user.email);
  }

  function alternarDetalhesPerfil(user: User) {
    const chave = chavePerfil(user);
    setPerfisExpandidos((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }));
  }

  async function buscarUsuarios() {
    setCarregandoLista(true);
    try {
      const resposta = await api.get("/users");
      const listaRecebida: User[] = Array.isArray(resposta.data)
        ? resposta.data
        : resposta.data?.users ?? [];
      setUsers(listaRecebida);
    } catch (err: any) {
      const mensagemBackend =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message;
      setErro(mensagemBackend || err.message || "Erro ao carregar usuários.");
    } finally {
      setCarregandoLista(false);
    }
  }

  async function criarUsuarioAdmin(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (!name.trim()) {
      return setErro("Campo name é obrigatório.");
    }
    if (!email.trim()) {
      return setErro("Campo e-mail é obrigatório.");
    }
    if (!password) {
      return setErro("Campo password é obrigatório.");
    }

    setEnviando(true);

    try {
      await api.post("/users", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      setSucesso(`Usuário (${role}) cadastrado com sucesso!`);
      setName("");
      setEmail("");
      setPassword("");
      await buscarUsuarios();
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErro(mensagemBackend || erro.message || "Erro ao cadastrar usuário.");
    } finally {
      setEnviando(false);
    }
  }

  async function desativarUsuario(user: User) {
    if (!user.id) {
      return;
    }

    const confirmou = window.confirm(`Tem certeza que deseja desativar o usuário "${user.name}"?`);
    if (!confirmou) return;

    setErro("");
    setSucesso("");
    setDesativandoId(user.id);

    try {
      await api.delete(`/users/${user.id}`);

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, active: false } : u))
      );

      setSucesso(`Usuário "${user.name}" desativado com sucesso.`);
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErro(mensagemBackend || erro.message || "Erro ao desativar usuário.");
    } finally {
      setDesativandoId(null);
    }
  }

  async function reativarUsuario(user: User) {
    if (!user.id) return;

    setErro("");
    setSucesso("");
    setReativandoUsuarioId(user.id);

    try {
      const resposta = await api.put(`/users/${user.id}`, { active: true });
      const usuarioAtualizado: User | undefined = resposta.data?.usuario;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id
            ? usuarioAtualizado ?? { ...u, active: true }
            : u
        )
      );

      setSucesso(`Usuário "${user.name}" reativado com sucesso.`);
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErro(mensagemBackend || erro.message || "Erro ao reativar usuário.");
    } finally {
      setReativandoUsuarioId(null);
    }
  }

  function abrirEdicao(user: User) {
    setErro("");
    setErroModal("");
    setSucesso("");
    setUsuarioEditando(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setEditActive(user.active !== false);
    setEditPassword("");
    setEditAvatar(user.avatar ?? "");
    setEditSpecialty(user.specialty ?? "");
    setEditBio(user.bio ?? "");
  }

  function fecharModalEdicao() {
    setErroModal("");
    setUsuarioEditando(null);
  }

  async function salvarEdicao(e: React.FormEvent) {
    e.preventDefault();
    if (!usuarioEditando?.id) return;

    setErroModal("");
    setSucesso("");

    const payload: Record<string, any> = {};

    if (editName.trim() !== usuarioEditando.name) {
      payload.name = editName.trim();
    }

    if (editEmail.trim().toLowerCase() !== usuarioEditando.email.toLowerCase()) {
      payload.email = editEmail.trim().toLowerCase();
    }

    if (editRole !== usuarioEditando.role) {
      payload.role = editRole;
    }

    const ativoAtual = usuarioEditando.active !== false;
    if (editActive !== ativoAtual) {
      payload.active = editActive;
    }

    if (editPassword.trim().length > 0) {
      payload.password = editPassword;
    }

    const avatarTrimmed = editAvatar.trim();
    if (avatarTrimmed !== (usuarioEditando.avatar ?? "").trim()) {
      payload.avatar = avatarTrimmed || null;
    }

    const specialtyTrimmed = editSpecialty.trim();
    if (specialtyTrimmed !== (usuarioEditando.specialty ?? "").trim()) {
      payload.specialty = specialtyTrimmed || null;
    }

    const bioTrimmed = editBio.trim();
    if (bioTrimmed !== (usuarioEditando.bio ?? "").trim()) {
      payload.bio = bioTrimmed || null;
    }

    if (Object.keys(payload).length === 0) {
      setErroModal("Altere algum campo antes de salvar.");
      return;
    }

    setSalvandoEdicao(true);

    try {
      const resposta = await api.put(`/users/${usuarioEditando.id}`, payload);
      const usuarioAtualizado: User | undefined = resposta.data?.usuario;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === usuarioEditando.id
            ? usuarioAtualizado ?? { ...u, ...payload }
            : u
        )
      );

      setSucesso(`Usuário "${editName.trim()}" atualizado com sucesso.`);
      setErroModal("");
      setUsuarioEditando(null);
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErroModal(mensagemBackend || erro.message || "Erro ao atualizar usuário.");
    } finally {
      setSalvandoEdicao(false);
    }
  }

  const usuariosFiltrados = users.filter((user) => user.role === filtroRole);

  const totalPaginas = Math.max(1, Math.ceil(usuariosFiltrados.length / itensPorPagina));
  const paginaSegura = Math.min(paginaAtual, totalPaginas);
  const indiceInicio = (paginaSegura - 1) * itensPorPagina;
  const usuariosPaginados = usuariosFiltrados.slice(
    indiceInicio,
    indiceInicio + itensPorPagina
  );

  function renderPerfilBarbeiro(user: User) {
    if (user.role !== "barber") return null;

    const expandido = Boolean(perfisExpandidos[chavePerfil(user)]);
    const temDetalhes = Boolean(user.specialty?.trim() || user.bio?.trim());

    return (
      <div className="mt-2 flex items-start gap-2.5 sm:mt-1.5">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="h-9 w-9 shrink-0 rounded-full border border-amber-500/30 object-cover sm:h-8 sm:w-8"
          />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/15 text-[11px] font-bold text-amber-300 sm:h-8 sm:w-8">
            {obterIniciais(user.name)}
          </span>
        )}

        <div className="min-w-0 flex-1 space-y-1 text-xs text-neutral-400">
          {user.specialty && (
            <p className="inline-flex items-center gap-1 break-words font-medium leading-relaxed text-amber-300/90">
              <Scissors className="h-3 w-3 shrink-0 text-amber-400" />
              <span>{user.specialty}</span>
            </p>
          )}
          {user.bio && (
            <p
              className={`whitespace-pre-line break-words leading-relaxed text-neutral-400 ${
                expandido ? "" : "line-clamp-2 sm:line-clamp-2"
              }`}
            >
              {user.bio}
            </p>
          )}
          {temDetalhes && (
            <button
              type="button"
              onClick={() => alternarDetalhesPerfil(user)}
              className="text-[11px] font-medium text-amber-400/90 transition hover:text-amber-300 md:hidden cursor-pointer"
            >
              {expandido ? "Ocultar detalhes" : "Ver perfil completo"}
            </button>
          )}
        </div>
      </div>
    );
  }

  function renderAcoesUsuario(user: User) {
    const estaInativo = user.active === false;
    const ocupando = desativandoId === user.id || reativandoUsuarioId === user.id;

    return (
      <div className="grid w-full grid-cols-2 gap-1.5 text-xs sm:flex sm:w-auto sm:shrink-0 sm:items-center">
        <span className="flex items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-1.5 font-semibold lowercase text-amber-400 sm:inline-block sm:py-0.5 sm:px-2">
          {user.role}
        </span>

        <span
          className={`flex items-center justify-center rounded-md px-2.5 py-1.5 text-xs font-medium sm:inline-block sm:shrink-0 sm:py-0.5 sm:px-2 ${
            estaInativo
              ? "bg-red-950 text-red-300"
              : "bg-emerald-950 text-emerald-300"
          }`}
        >
          {estaInativo ? "Inativo" : "Ativo"}
        </span>

        <button
          type="button"
          onClick={() => abrirEdicao(user)}
          className="inline-flex items-center justify-center gap-1 rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-400 sm:py-0.5 sm:px-2 cursor-pointer"
        >
          <Pencil className="h-3 w-3" />
          <span>Editar</span>
        </button>

        {estaInativo ? (
          <button
            type="button"
            onClick={() => reativarUsuario(user)}
            disabled={ocupando}
            className="rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-50 sm:py-0.5 sm:px-2 cursor-pointer"
          >
            {reativandoUsuarioId === user.id ? "Ativando..." : "Ativar"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => desativarUsuario(user)}
            disabled={ocupando}
            className="rounded-md border border-red-500/30 bg-red-950/40 px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-400 hover:bg-red-950 disabled:cursor-not-allowed disabled:opacity-50 sm:py-0.5 sm:px-2 cursor-pointer"
          >
            {desativandoId === user.id ? "Desativando..." : "Desativar"}
          </button>
        )}
      </div>
    );
  }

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
                Agenda<span className="text-amber-400">-PRO</span> · Gestão de Usuários
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                Cadastre novos usuários, filtre por perfil e gerencie contas ativas ou inativas.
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
              href="/admin/servicos"
              className="rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-medium text-neutral-300 transition hover:border-amber-500/40 hover:text-white"
            >
              Serviços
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
          {/* Formulário de cadastro */}
          <section className="space-y-5 rounded-xl border border-amber-500/30 bg-neutral-900 p-6 lg:col-span-4">
            <SectionHeading
              titulo="Cadastrar Usuário"
              subtitulo="Crie contas e defina o perfil de acesso na plataforma."
              icone={UserPlus}
              borderClassName="border-neutral-800"
            />

            <form onSubmit={criarUsuarioAdmin} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                  <User className="h-3.5 w-3.5 text-amber-400" />
                  <span>Nome completo *</span>
                </label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Ex: Lucas Barbeiro"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                  <Mail className="h-3.5 w-3.5 text-amber-400" />
                  <span>Email *</span>
                </label>
                <input
                  type="email"
                  className={inputClass}
                  placeholder="usuario@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                  <Lock className="h-3.5 w-3.5 text-amber-400" />
                  <span>Senha *</span>
                </label>
                <div className="relative">
                  <input
                    type={mostrarSenha ? "text" : "password"}
                    className={`${inputClass} pr-10`}
                    placeholder="Defina uma senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((prev) => !prev)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute inset-y-0 right-3 flex items-center text-neutral-400 transition hover:text-amber-400 cursor-pointer"
                  >
                    {mostrarSenha ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Tipo de usuário *</span>
                </label>
                <select
                  className={inputClass}
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as "client" | "barber" | "admin")
                  }
                >
                  <option value="barber">Barbeiro (barber)</option>
                  <option value="client">Cliente (client)</option>
                  <option value="admin">Administrador (admin)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={enviando}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{enviando ? "Cadastrando..." : "Cadastrar usuário"}</span>
              </button>
            </form>
          </section>

          {/* Listagem de usuários */}
          <section className="rounded-xl border border-amber-500/30 bg-neutral-900 p-6 lg:col-span-8">
            <SectionHeading
              titulo={`Usuários cadastrados (${usuariosFiltrados.length})`}
              icone={Users}
              borderClassName="border-neutral-800"
            />

            {/* Filtro por role */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              {[
                { valor: "admin", label: "Admins" },
                { valor: "barber", label: "Barbeiros" },
                { valor: "client", label: "Clientes" },
              ].map((aba) => (
                <button
                  key={aba.valor}
                  type="button"
                  onClick={() =>
                    setFiltroRole(aba.valor as "admin" | "barber" | "client")
                  }
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    filtroRole === aba.valor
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
                Carregando usuários...
              </p>
            ) : usuariosFiltrados.length === 0 ? (
              <p className="py-6 text-sm text-neutral-400">
                Nenhum usuário encontrado nessa categoria.
              </p>
            ) : (
              <ul className="divide-y divide-neutral-800/80">
                {usuariosPaginados.map((user) => (
                  <li
                    key={user.id ?? user.email}
                    className="flex flex-col gap-3 py-3.5 text-sm first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">{user.name}</p>
                      <p className="truncate text-xs text-neutral-400">{user.email}</p>
                      {renderPerfilBarbeiro(user)}
                    </div>

                    {renderAcoesUsuario(user)}
                  </li>
                ))}
              </ul>
            )}

            {!carregandoLista && usuariosFiltrados.length > 0 && (
              <PaginationBar
                paginaAtual={paginaSegura}
                totalPaginas={totalPaginas}
                totalItens={usuariosFiltrados.length}
                nomeItem="usuários"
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

        {/* Modal de edição de usuário */}
        {usuarioEditando && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-amber-500/30 bg-neutral-900 p-6 text-neutral-100 shadow-xl">
              <div className="mb-4 flex items-center justify-between border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <Pencil className="h-4 w-4 text-amber-400" />
                  <h2 className="font-display text-lg font-semibold tracking-wide text-white uppercase">
                    Editar Usuário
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
                  <label className="text-xs font-medium text-neutral-300">Email</label>
                  <input
                    type="email"
                    className={inputClass}
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-neutral-300">Perfil</label>
                    <select
                      className={inputClass}
                      value={editRole}
                      onChange={(e) =>
                        setEditRole(e.target.value as "client" | "barber" | "admin")
                      }
                    >
                      <option value="client">client</option>
                      <option value="barber">barber</option>
                      <option value="admin">admin</option>
                    </select>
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

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-neutral-300">
                    Nova senha (opcional)
                  </label>
                  <input
                    type="password"
                    className={inputClass}
                    placeholder="Deixe em branco para manter a senha atual"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                  />
                </div>

                {editRole === "barber" && (
                  <div className="space-y-3 rounded-lg border border-amber-500/30 bg-neutral-950/60 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                      <Scissors className="h-3.5 w-3.5" />
                      <span>Perfil do Barbeiro</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="flex items-center gap-1 text-xs font-medium text-neutral-300">
                        <Image className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>URL do Avatar</span>
                      </label>
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="https://..."
                        value={editAvatar}
                        onChange={(e) => setEditAvatar(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="flex items-center gap-1 text-xs font-medium text-neutral-300">
                        <Scissors className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>Especialidade</span>
                      </label>
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="Ex: Degradê e Barba"
                        value={editSpecialty}
                        onChange={(e) => setEditSpecialty(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="flex items-center gap-1 text-xs font-medium text-neutral-300">
                        <FileText className="h-3.5 w-3.5 text-amber-400/80" />
                        <span>Bio</span>
                      </label>
                      <textarea
                        rows={2}
                        className={inputClass}
                        placeholder="Breve descrição do barbeiro"
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                      />
                    </div>
                  </div>
                )}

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