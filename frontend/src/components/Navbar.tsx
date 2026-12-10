"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarberPoleBadge } from "./ui/BarberPoleBadge";
import {
    Calendar,
    Clock,
    Home,
    LayoutDashboard,
    LogIn,
    LogOut,
    MoreHorizontal,
    Scissors,
    UserPlus,
    Users,
    X,
} from "lucide-react";

type RoleUsuario = "client" | "barber" | "admin" | null;

interface ItemNav {
    label: string;
    href: string;
}

function iconePorRota(href: string) {
    if (href === "/admin") return LayoutDashboard;
    if (href === "/painel_barber" || href === "/painel_cliente") return Home;
    if (href === "/agendamentos") return Calendar;
    if (href === "/admin/servicos") return Scissors;
    if (href === "/admin/usuarios") return Users;
    if (href === "/admin/horarios") return Clock;
    if (href === "/login") return LogIn;
    if (href === "/cadastro_users") return UserPlus;
    return Calendar;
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

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [role, setRole] = useState<RoleUsuario>(null);
    const [menuMaisAberto, setMenuMaisAberto] = useState(false); //Controla a lista vertical aberta pelo botão "Mais" no mobile.

    useEffect(() => {
        setRole(obterRoleLogado());
        setMenuMaisAberto(false);
    }, [pathname]);

    // Oculta a navegação nas telas de entrada e cadastro
    if (pathname === "/login" || pathname === "/cadastro_users") {
        return null;
    }

    function sairDaConta() {
        if (typeof window !== "undefined") {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("usuario");
        }
        setRole(null);
        setMenuMaisAberto(false);
        router.push("/login");
    }

    const rotaInicioPerfil =
        role === "admin"
            ? "/admin"
            : role === "barber"
            ? "/painel_barber"
            : role === "client"
            ? "/painel_cliente"
            : "/login";

    const itensDesktop: ItemNav[] =
        role === "admin"
            ? [
                  { label: "Painel", href: "/admin" },
                  { label: "Serviços", href: "/admin/servicos" },
                  { label: "Usuários", href: "/admin/usuarios" },
                  { label: "Horários", href: "/admin/horarios" },
                  { label: "Agendamentos", href: "/agendamentos" },
              ]
            : role === "barber"
            ? [
                  { label: "Início", href: "/painel_barber" },
                  { label: "Agenda", href: "/agendamentos" },
              ]
            : role === "client"
            ? [
                  { label: "Início", href: "/painel_cliente" },
                  { label: "Agendamentos", href: "/agendamentos" },
              ]
            : [
                  { label: "Entrar", href: "/login" },
                  { label: "Cadastrar", href: "/cadastro_users" },
              ];

    // No mobile: até 3 atalhos fixos na barra inferior + botão "Mais" para opções extras e Sair
    const itensBarraMobile: ItemNav[] =
        role === "admin"
            ? [
                  { label: "Painel", href: "/admin" },
                  { label: "Agenda", href: "/agendamentos" },
                  { label: "Serviços", href: "/admin/servicos" },
              ]
            : role === "barber"
            ? [
                  { label: "Início", href: "/painel_barber" },
                  { label: "Agenda", href: "/agendamentos" },
              ]
            : role === "client"
            ? [
                  { label: "Início", href: "/painel_cliente" },
                  { label: "Agenda", href: "/agendamentos" },
              ]
            : [
                  { label: "Entrar", href: "/login" },
                  { label: "Cadastrar", href: "/cadastro_users" },
              ];

    const itensMaisVertical: ItemNav[] =
        role === "admin"
            ? [
                  { label: "Usuários", href: "/admin/usuarios" },
                  { label: "Horários", href: "/admin/horarios" },
              ]
            : [];

    const mostrarBotaoMais = role !== null;

    return (
        <>
            {/* Header fixo no topo com logo visível no mobile e navegação completa no desktop */}
            <header className="sticky top-0 z-30 border-b border-amber-500/30 bg-neutral-950/95 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-6 md:py-3.5">
                    <Link
                        href={rotaInicioPerfil}
                        className="group flex items-center gap-2.5 text-white"
                    >
                        <span className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-900 px-2 py-1.5 text-amber-400 transition group-hover:border-amber-500/50">
                            <BarberPoleBadge className="h-6 w-1.5" />
                        </span>
                        <span className="font-brand text-lg font-bold tracking-wider text-white">
                            Agenda<span className="text-amber-400">-PRO</span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-1.5 md:flex">
                        {itensDesktop.map((item) => {
                            const ativo = pathname === item.href;
                            const IconeItem = iconePorRota(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        ativo
                                            ? "bg-amber-500 font-semibold text-neutral-950"
                                            : "text-neutral-300 hover:bg-neutral-900 hover:text-amber-300"
                                    }`}
                                >
                                    <IconeItem className="h-4 w-4" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        {role && (
                            <button
                                type="button"
                                onClick={sairDaConta}
                                className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm font-medium text-neutral-300 transition hover:border-red-500/40 hover:text-red-200 cursor-pointer"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Sair</span>
                            </button>
                        )}
                    </nav>
                </div>
            </header>

            {/* Lista vertical sobreposta (sem sidebar) aberta pelo botão "Mais" no mobile */}
            {menuMaisAberto && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div
                        className="fixed inset-0 bg-black/60"
                        onClick={() => setMenuMaisAberto(false)}
                    />
                    <div className="fixed inset-x-3 bottom-16 z-50 rounded-xl border border-amber-500/30 bg-neutral-900 p-2 shadow-xl">
                        <div className="flex flex-col gap-1">
                            {itensMaisVertical.map((item) => {
                                const ativo = pathname === item.href;
                                const IconeItem = iconePorRota(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMenuMaisAberto(false)}
                                        className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                                            ativo
                                                ? "bg-amber-500 font-semibold text-neutral-950"
                                                : "text-neutral-200 hover:bg-neutral-800 hover:text-amber-300"
                                        }`}
                                    >
                                        <IconeItem className="h-4 w-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}

                            {role && (
                                <button
                                    type="button"
                                    onClick={sairDaConta}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-red-300 transition hover:bg-red-950/50 cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Sair da conta</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Barra inferior fixa no mobile com atalhos principais + botão "Mais" */}
            <nav
                aria-label="Navegação inferior"
                className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-500/30 bg-neutral-950/95 backdrop-blur md:hidden"
            >
                <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
                    {itensBarraMobile.map((item) => {
                        const ativo = pathname === item.href && !menuMaisAberto;
                        const IconeItem = iconePorRota(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                                    ativo
                                        ? "bg-amber-500/15 text-amber-400"
                                        : "text-neutral-400 hover:text-neutral-200"
                                }`}
                            >
                                <IconeItem className="h-4 w-4" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}

                    {mostrarBotaoMais && (
                        <button
                            type="button"
                            onClick={() => setMenuMaisAberto((prev) => !prev)}
                            className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition cursor-pointer ${
                                menuMaisAberto
                                    ? "bg-amber-500/15 text-amber-400"
                                    : "text-neutral-400 hover:text-neutral-200"
                            }`}
                        >
                            {menuMaisAberto ? (
                                <X className="h-4 w-4" />
                            ) : (
                                <MoreHorizontal className="h-4 w-4" />
                            )}
                            <span>{menuMaisAberto ? "Fechar" : "Mais"}</span>
                        </button>
                    )}
                </div>
            </nav>
        </>
    );
}