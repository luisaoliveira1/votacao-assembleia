import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AssemblyProvider } from "@/context/AssemblyContext";
import { MainNav } from "@/components/MainNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Assembleia de Votação",
  description:
    "Gerencie pautas, presença das unidades e votação ponderada pela fração ideal de cada unidade.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AssemblyProvider>
          <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
            <header className="border-b border-zinc-200 bg-white/90 backdrop-blur">
              <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight">
                    Assembleia Geral
                  </h1>
                  <p className="text-sm text-zinc-500">
                    Controle de pautas, presenças e votos ponderados.
                  </p>
                </div>
                <MainNav />
              </div>
            </header>
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
              {children}
            </main>
            <footer className="border-t border-zinc-200 bg-white/80 py-4 text-center text-xs text-zinc-500">
              Assembleia • {new Date().getFullYear()}
            </footer>
          </div>
        </AssemblyProvider>
      </body>
    </html>
  );
}
