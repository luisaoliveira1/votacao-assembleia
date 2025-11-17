"use client";

import { useEffect, useMemo, useState } from "react";
import { useAssembly } from "@/context/AssemblyContext";
import type { Unit } from "@/types/assembly";

type ResultadoOpcao = {
  opcaoId: string;
  rotulo: string;
  peso: number;
  percentual: number;
};

type ResultadoPauta = {
  pautaId: string;
  titulo: string;
  descricao?: string;
  totais: ResultadoOpcao[];
  pesoComputado: number;
  unidadesSemVoto: Unit[];
};

export default function ResultadosPage() {
  const { pautas, unidadesPresentes, votos, pesoTotalPresente } = useAssembly();

  const resultados = useMemo(() => {
    return pautas.map((pauta) => {
      const votosDaPauta = votos[pauta.id] ?? {};

      const totais: ResultadoOpcao[] = pauta.opcoes.map((opcao) => {
        const peso = unidadesPresentes.reduce((total, unit) => {
          const voto = votosDaPauta[unit.id];
          if (voto === opcao.id) {
            return total + unit.peso;
          }
          return total;
        }, 0);

        const percentual =
          pesoTotalPresente > 0 ? Number(((peso / pesoTotalPresente) * 100).toFixed(2)) : 0;

        return {
          opcaoId: opcao.id,
          rotulo: opcao.rotulo,
          peso,
          percentual,
        };
      });

      const pesoComputado = totais.reduce((total, opcao) => total + opcao.peso, 0);

      const unidadesSemVoto = unidadesPresentes.filter((unit) => !votosDaPauta[unit.id]);

      return {
        pautaId: pauta.id,
        titulo: pauta.titulo,
        descricao: pauta.descricao,
        totais,
        pesoComputado,
        unidadesSemVoto,
      };
    });
  }, [pautas, unidadesPresentes, votos, pesoTotalPresente]);

  const [pautaAtivaId, setPautaAtivaId] = useState<string | null>(null);

  useEffect(() => {
    if (resultados.length === 0) {
      setPautaAtivaId(null);
      return;
    }

    setPautaAtivaId((prev) => {
      if (prev && resultados.some((resultado) => resultado.pautaId === prev)) {
        return prev;
      }
      return resultados[0]?.pautaId ?? null;
    });
  }, [resultados]);

  const resultadoAtivo: ResultadoPauta | null = useMemo(() => {
    if (!pautaAtivaId) return null;
    return resultados.find((resultado) => resultado.pautaId === pautaAtivaId) ?? null;
  }, [resultados, pautaAtivaId]);

  const semPautas = pautas.length === 0;
  const semPresencas = unidadesPresentes.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-zinc-900">Resultados ponderados</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Percentuais calculados com base no peso total das unidades presentes na assembleia.
        </p>
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">Peso total presente</p>
            <p className="text-2xl font-semibold text-zinc-900">
              {pesoTotalPresente.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <p className="text-sm text-zinc-600">
            {unidadesPresentes.length > 0
              ? `${unidadesPresentes.length} unidades computadas`
              : "Nenhuma unidade presente selecionada"}
          </p>
        </div>
      </section>

      {semPautas ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Cadastre pautas e registre votos para visualizar os resultados.
        </div>
      ) : semPresencas ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Nenhuma unidade presente selecionada. Informe as presenças e registre votos para ver os
          resultados.
        </div>
      ) : resultadoAtivo == null ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Nenhum resultado disponível.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 overflow-x-auto">
              <nav className="flex min-w-max items-center gap-2 rounded-full border border-zinc-200 bg-white px-2 py-1 text-xs shadow-sm sm:text-sm">
                {resultados.map((resultado) => {
                  const ativa = resultado.pautaId === pautaAtivaId;
                  return (
                    <button
                      key={resultado.pautaId}
                      type="button"
                      onClick={() => setPautaAtivaId(resultado.pautaId)}
                      className={`rounded-full px-3 py-1.5 font-medium transition ${
                        ativa ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      {resultado.titulo}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => {
                  if (!pautaAtivaId) return;
                  const index = resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId);
                  if (index > 0) {
                    setPautaAtivaId(resultados[index - 1].pautaId);
                  }
                }}
                className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 sm:text-sm"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!pautaAtivaId) return;
                  const index = resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId);
                  if (index < resultados.length - 1) {
                    setPautaAtivaId(resultados[index + 1].pautaId);
                  }
                }}
                className="rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 sm:text-sm"
              >
                Próxima
              </button>
            </div>
          </div>

          <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <header className="border-b border-zinc-100 pb-4">
              <h3 className="text-lg font-semibold text-zinc-900">{resultadoAtivo.titulo}</h3>
              {resultadoAtivo.descricao && (
                <p className="mt-1 text-sm text-zinc-600">{resultadoAtivo.descricao}</p>
              )}
            </header>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {resultadoAtivo.totais.map((opcao) => (
                <div key={opcao.opcaoId} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-sm font-medium text-zinc-800">{opcao.rotulo}</p>
                  <p className="mt-2 text-2xl font-semibold text-zinc-900">
                    {opcao.percentual.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    <span className="ml-1 text-sm text-zinc-500">%</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Peso computado:{" "}
                    {opcao.peso.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-zinc-100 bg-white p-4">
              <h4 className="text-sm font-semibold text-zinc-800">Extrato de votos</h4>
              <div className="mt-3 grid gap-2">
                {unidadesPresentes.map((unit) => {
                  const voto = resultadoAtivo.totais.find(
                    (opcao) => (votos[resultadoAtivo.pautaId] ?? {})[unit.id] === opcao.opcaoId,
                  );
                  const pesoUnitario = unit.peso.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  });
                  return (
                    <div
                      key={unit.id}
                      className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-zinc-800">
                          {unit.secao} • Unidade {unit.unidade}
                        </p>
                        <p className="text-xs text-zinc-500">Peso: {pesoUnitario}</p>
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          voto ? "text-emerald-600" : "text-zinc-500"
                        }`}
                      >
                        {voto ? voto.rotulo : "Sem voto registrado"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {resultadoAtivo.unidadesSemVoto.length > 0 && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                {resultadoAtivo.unidadesSemVoto.length} unidade(s) ainda não possuem voto registrado
                nesta pauta.
              </div>
            )}

            <footer className="mt-4 flex flex-col gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Peso computado:{" "}
                {resultadoAtivo.pesoComputado.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span>
                Diferença restante:{" "}
                {(pesoTotalPresente - resultadoAtivo.pesoComputado).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </footer>
          </article>

          <div className="flex flex-col gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => {
                if (!pautaAtivaId) return;
                const index = resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId);
                if (index > 0) {
                  setPautaAtivaId(resultados[index - 1].pautaId);
                }
              }}
              className="rounded-full border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={
                !pautaAtivaId ||
                resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId) <= 0
              }
            >
              Pauta anterior
            </button>
            <button
              type="button"
              onClick={() => {
                if (!pautaAtivaId) return;
                const index = resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId);
                if (index < resultados.length - 1) {
                  setPautaAtivaId(resultados[index + 1].pautaId);
                }
              }}
              className="rounded-full border border-zinc-900 bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={
                !pautaAtivaId ||
                resultados.findIndex((resultado) => resultado.pautaId === pautaAtivaId) >= resultados.length - 1
              }
            >
              Próxima pauta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

