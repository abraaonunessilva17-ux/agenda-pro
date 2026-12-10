"use client";
import { useState, useEffect } from "react";
import { api } from "../../services/api"; //Importamos nosso arquivo facilitador de conexão com o express, para as requisições.
import { useRouter } from "next/navigation"; //Importamos isso para redirecionar o usuário conforme o perfil após o login.
import Link from "next/link"; //Para o link que fica embaixo do formulário.
import { Eye, EyeOff, Lock, LogIn, Mail, Scissors } from "lucide-react";
import { BarberPoleBadge } from "../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../components/ui/FeedbackBanner";

export interface User {
  id: number;
  email: string;
  password: string;
} //Tipamos os campos da tabla Users para o login.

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

function obterRotaPorPerfil(dadosLogin: any, token: string): string {
  const usuarioObj = dadosLogin?.user ?? dadosLogin?.usuario ?? dadosLogin ?? {};
  const payloadToken = decodificarPayloadJwt(usuarioObj?.token || token);

  const roleNormalizado = String(
    usuarioObj?.role ?? payloadToken?.role ?? ""
  ).toLowerCase();
  const isAdmin =
    Boolean(usuarioObj?.admin) ||
    Boolean(payloadToken?.admin) ||
    roleNormalizado === "admin";

  if (isAdmin) return "/admin";
  if (roleNormalizado === "barber") return "/painel_barber";
  if (roleNormalizado === "client") return "/painel_cliente";

  return "/agendamentos";
}

export default function FazerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false); //Estado para habilitar a função verifica senha enquanto digita.
  const router = useRouter();

  useEffect(() => {
    //Para fazer a mensagem de erro de login sumir depois de alguns segundos.
    if (!erro) return;

    const timer = setTimeout(() => {
      setErro("");
    }, 4000); // 4000 ms = 4 segundos

    return () => clearTimeout(timer); // Limpa o timer se o erro mudar ou o componente desmontar
  }, [erro]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); //Para evitar carregamento da página.
    if (email === "") {
      //Se o campo email estiver vazio.
      return setErro("E-mail obrigatório.");
    }
    if (password === "") {
      //Se o campo password estiver vazio.
      return setErro("Password obrigatório.");
    }

    setErro("");
    setEnviando(true);

    try {
      const resposta = await api.post("/users/login", { email, password }); //Fazemos o login com os campos email e password.

      const token = resposta.data.token; //Extraímos o token da resposta da requisição de login.

      if (!token) {
        //Se não tiver token.
        setErro("Token não retornado pela API.");
        return;
      }

      //Usa a mesma chave que o interceptor do seu src/services/api.ts lê no localStorage
      localStorage.setItem("token", token);

      const usuarioRetornado = resposta.data.user ?? resposta.data.usuario;

      //Salva também os dados do usuário caso a API retorne `user` ou `usuario` no corpo da resposta
      if (usuarioRetornado) {
        localStorage.setItem("user", JSON.stringify(usuarioRetornado));
      } else {
        localStorage.removeItem("user");
      }

      //Redireciona de acordo com o perfil do usuário autenticado
      const rotaDestino = obterRotaPorPerfil(resposta.data, token);
      router.push(rotaDestino);
    } catch (erro: any) {
      const mensagemBackend =
        typeof erro.response?.data === "string"
          ? erro.response.data
          : erro.response?.data?.message;

      setErro(mensagemBackend || erro.message || "Erro ao fazer login.");
    } finally {
      setEnviando(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-amber-500 focus:outline-none";

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-8 text-neutral-100 sm:px-6">
      {/* Container de largura contida para manter o layout estável mesmo com zoom */}
      <div className="w-full max-w-md space-y-6 rounded-xl border border-amber-500/30 bg-neutral-900 p-6 sm:p-8">
        <header className="border-b border-amber-500/30 pb-5 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-neutral-950 px-3 py-2 text-amber-400">
            <BarberPoleBadge className="h-6 w-1.5" />
            <span className="font-brand text-sm font-bold tracking-wider text-white">
              Agenda<span className="text-amber-400">-PRO</span>
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
            Entrar na Conta
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Faça <span className="font-bold text-amber-400">LOGIN</span> em sua conta para acessar o painel.
          </p>
        </header>

        <FeedbackBanner variant="error" message={erro} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
              <Mail className="h-3.5 w-3.5 text-amber-400" />
              <span>Email *</span>
            </label>
            <input
              type="email"
              className={inputClass}
              placeholder="seuemail@exemplo.com"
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
                placeholder="Insira sua senha"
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

          <button
            type="submit"
            disabled={enviando}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>{enviando ? "Entrando..." : "Fazer login"}</span> {/*Isso troca o texto do botão de acordo se o form está enviando ou não.*/}
          </button>
        </form>

        <p className="border-t border-neutral-800 pt-4 text-center text-sm text-neutral-400">
          Ainda não tem uma conta?{" "}
          <Link
            href="/cadastro_users"
            className="font-medium text-amber-400 transition hover:text-amber-300 hover:underline"
          >
            Cadastre-se
          </Link>
        </p>
      </div>
    </main>
  );
}