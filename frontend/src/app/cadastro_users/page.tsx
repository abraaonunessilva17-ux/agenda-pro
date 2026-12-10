"use client";
//Nessa página faremos o cadastro de usuários por tipo client apenas, é o cadastro do cliente.
import { useState, useEffect, useRef } from "react";
import { api } from "../../services/api"; //Importamos nosso arquivo facilitador de conexão com o express, para as requisições.
import { useRouter } from "next/navigation"; //Importamos isso para redirecionar o usuário 'admin' para a página de agendamento de serviços.
import Link from "next/link"; //Para o link que fica embaixo do formulário.
import { Eye, EyeOff, Lock, Mail, Scissors, User } from "lucide-react";
import { BarberPoleBadge } from "../../components/ui/BarberPoleBadge";
import { FeedbackBanner } from "../../components/ui/FeedbackBanner";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role?: "client" | "barber" | "admin";
  active: boolean;
} //Tipamos os campos da tabla Users.

export default function CadastrarUsuario() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false); //Estado para habilitar a função verifica senha enquanto digita.
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null); //Isso será útil para desabilitar o redirecionamento para página de login se houver um clique antes do tempo de redirecionamento.

  useEffect(() => {
    //Para fazer a mensagem de erro de login sumir depois de alguns segundos.
    if (!erro) return; //Se não tiver tido sucesso ainda, fica desativado.

    const timer = setTimeout(() => {
      setErro(""); //Limpa a mensagem de erro quando o form for enviado com erros.
    }, 4000); // 4000 ms = 4 segundos

    return () => clearTimeout(timer); // Limpa o timer se o erro mudar ou o componente desmontar
  }, [erro]);

  useEffect(() => {
    //Isso desabilita o redirecionamento para a página de login após o cadastro bem sucedido desde que o usuário clique em outro link antes do timer disparar.
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault(); //Para evitar carregamento da página.
    setErro(""); //Limpamos a tela caso o usuário tente mais uma vez.
    setSucesso(""); //Limpamos a tela caso o usuário tente mais uma vez.

    if (!name.trim()) {
      //Se campo nome estiver vazio.
      return setErro("Campo name é obirgatório.");
    }
    if (!email.trim()) {
      //Se campo e-mail estiver vazio.
      return setErro("Campo e-mail é obrigatório.");
    }
    if (!password) {
      //Se campo passsword estiver vazio.
      return setErro("Campo password é obrigatório.");
    }

    setEnviando(true);

    try {
      const resposta = await api.post("users/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      }); //Requisição que cria o usuário.

      if (!resposta) {
        //Se tiver erro ao criar usuário.
        return setErro("Erro ao cadastrar usuário.");
      }

      setSucesso("Conta cadastrada com sucesso! :)");
      setName(""); //Limpa campo name.
      setEmail(""); //Limpa campo email.
      setPassword(""); //Limpa campo senha.

      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }

      redirectTimer.current = setTimeout(() => {
        router.push("/login"); // Redireciona para o login usando useRouter de "next/navigation".
      }, 3000); // 3000 ms = 3 segundos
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
            Criar Conta
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Preencha seus dados para cadastrar na plataforma.
          </p>
        </header>

        <FeedbackBanner variant="error" message={erro} />
        <FeedbackBanner variant="success" message={sucesso} />

        <form onSubmit={cadastrar} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-300">
              <User className="h-3.5 w-3.5 text-amber-400" />
              <span>Nome completo *</span>
            </label>
            <input
              type="text"
              className={inputClass}
              placeholder="Seu nome"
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
                placeholder="Crie uma senha"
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
            className="mt-2 w-full rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {enviando ? "Cadastrando..." : "Cadastrar"}
          </button>
        </form>

        <p className="border-t border-neutral-800 pt-4 text-center text-sm text-neutral-400">
          Já tem uma conta?{" "}
          <Link
            href="/login"
            onClick={() => {
              if (redirectTimer.current) {
                clearTimeout(redirectTimer.current);
              }
            }}
            className="font-medium text-amber-400 transition hover:text-amber-300 hover:underline"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </main>
  );
}