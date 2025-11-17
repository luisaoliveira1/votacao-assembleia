"use client";

import Link from "next/link";
import { useAssembly } from "@/context/AssemblyContext";

const etapas = [
  {
    titulo: "Definir pautas",
    descricao: "Cadastre os temas que serão discutidos e as opções de voto.",
    href: "/pautas",
    cta: "Criar pautas",
  },
  {
    titulo: "Registrar presenças",
    descricao: "Marque as unidades que estão participando da assembleia.",
    href: "/presencas",
    cta: "Selecionar unidades",
  },
  {
    titulo: "Lançar votos",
    descricao: "Informe como cada unidade presente se posicionou.",
    href: "/votacao",
    cta: "Registrar votos",
  },
  {
    titulo: "Conferir resultados",
    descricao: "Veja os percentuais ponderados pelo peso de cada unidade.",
    href: "/resultados",
    cta: "Abrir resultados",
  },
];

export default function Home() {
  const { pautas, unidades, unidadesPresentes, pesoTotalPresente } = useAssembly();

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Visão geral
          </span>
          <h2 className="text-2xl font-bold text-zinc-900">
            Configure sua assembleia em quatro etapas simples
          </h2>
          <p className="text-sm leading-6 text-zinc-600">
            Comece definindo as pautas, marque as unidades presentes, registre os votos e acompanhe
            o resultado ponderado automaticamente com base no peso de cada unidade.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Unidades cadastradas</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">{unidades.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Pautas definidas</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">{pautas.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Presentes</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">
              {unidadesPresentes.length}
              <span className="ml-1 text-sm text-zinc-500">unid.</span>
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Peso presente</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">
              {pesoTotalPresente.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {etapas.map((etapa) => (
          <article
            key={etapa.href}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">{etapa.titulo}</h3>
              <p className="mt-2 text-sm text-zinc-600">{etapa.descricao}</p>
            </div>
            <Link
              href={etapa.href}
              className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
            >
              {etapa.cta}
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
