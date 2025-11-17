"use client";

import { useMemo, useState } from "react";
import { useAssembly } from "@/context/AssemblyContext";

export default function PresencasPage() {
  const { unidades, presencas, definirPresenca, unidadesPresentes, pesoTotalPresente } =
    useAssembly();

  const [busca, setBusca] = useState("");
  const [mostrarSomentePresentes, setMostrarSomentePresentes] = useState(false);

  const unidadesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return unidades.filter((unit) => {
      const presente = Boolean(presencas[unit.id]);
      if (mostrarSomentePresentes && !presente) {
        return false;
      }

      if (!termo) return true;
      const texto = `${unit.secao} ${unit.unidade}`.toLowerCase();
      return texto.includes(termo);
    });
  }, [busca, unidades, presencas, mostrarSomentePresentes]);

  const alternarTodos = (presente: boolean) => {
    unidadesFiltradas.forEach((unit) => definirPresenca(unit.id, presente));
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">Registro de presença</h2>
            <p className="text-sm text-zinc-600">
              Selecione as unidades que estão presentes na assembleia. O peso total considera apenas
              quem está marcado como presente.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="text-xs uppercase tracking-wide text-zinc-500">
              Peso total presente
            </span>
            <span className="text-2xl font-semibold text-zinc-900">
              {pesoTotalPresente.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-600 focus-within:border-zinc-900 focus-within:ring-2 focus-within:ring-zinc-900/10 sm:w-72">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-4 w-4 text-zinc-400"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.65 6.65a7.5 7.5 0 0 0 10.6 10.6Z"
                />
              </svg>
              <input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar por seção ou número"
                className="h-6 flex-1 border-none bg-transparent text-sm text-zinc-700 outline-none"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100">
              <input
                type="checkbox"
                checked={mostrarSomentePresentes}
                onChange={(event) => setMostrarSomentePresentes(event.target.checked)}
                className="h-4 w-4 rounded border border-zinc-300 text-zinc-900 focus:ring-zinc-900/40"
              />
              Mostrar apenas presentes
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => alternarTodos(true)}
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              Selecionar filtrados
            </button>
            <button
              type="button"
              onClick={() => alternarTodos(false)}
              className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
            >
              Remover seleção
            </button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-600">
            {unidadesFiltradas.length} de {unidades.length} unidades listadas
          </span>
          <span className="text-sm font-medium text-zinc-700">
            {unidadesPresentes.length} presentes
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {unidadesFiltradas.map((unit) => {
            const presente = Boolean(presencas[unit.id]);
            return (
              <label
                key={unit.id}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm transition ${
                  presente
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <div>
                  <p className="font-semibold text-zinc-900">
                    {unit.secao} • Unidade {unit.unidade}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Peso:{" "}
                    {unit.peso.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={presente}
                  onChange={(event) => definirPresenca(unit.id, event.target.checked)}
                  className="h-5 w-5 rounded border border-zinc-300 text-zinc-900 focus:ring-zinc-900/40"
                />
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}

