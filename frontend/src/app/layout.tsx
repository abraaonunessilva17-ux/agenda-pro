import type { Metadata } from "next";
import { Geist, Geist_Mono, Oswald, Cinzel } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar"; // ajuste o caminho se o seu Navbar/Footer estiver em outro lugar
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "AgendaPro | Agendamentos",
  description: "Sistema de agendamento e gerenciamento para barbearias.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${oswald.variable} ${cinzel.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-neutral-950 font-sans text-neutral-100 antialiased">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}