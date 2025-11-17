"use client";

import { useEffect, useMemo, useState } from "react";
import { useAssembly } from "@/context/AssemblyContext";

export default function VotacaoPage() {
  const { pautas, unidadesPresentes, votos, registrarVoto } = useAssembly();

  const semPautas = pautas.length === 0;
  const semPresencas = unidadesPresentes.length === 0;

  const [pautaAtivaId, setPautaAtivaId] = useState<string | null>(null);

  useEffect(() => {
    if (pautas.length === 0) {
      setPautaAtivaId(null);
      return;
    }

    setPautaAtivaId((prev) => {
      if (prev && pautas.some((pauta) => pauta.id === prev)) {
        return prev;
      }
      return pautas[0]?.id ?? null;
    });
  }, [pautas]);

  const pautaAtiva = useMemo(
    () => pautas.find((pauta) => pauta.id === pautaAtivaId) ?? null,
    [pautas, pautaAtivaId],
  );

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-zinc-900">Registro de votos</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Para cada pauta, selecione como cada unidade presente votou. Os resultados serão
          calculados automaticamente de acordo com o peso de cada unidade.
        </p>
      </section>

      {semPautas ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Cadastre pautas antes de lançar os votos.
        </div>
      ) : semPresencas ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Nenhuma unidade presente selecionada. Marque as presenças para liberar o registro dos
          votos.
        </div>
      ) : pautaAtiva == null ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
          Nenhuma pauta disponível para votação.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 overflow-x-auto">
              <nav className="flex min-w-max items-center gap-2 rounded-full border border-zinc-200 bg-white px-2 py-1 text-xs shadow-sm sm:text-sm">
                {pautas.map((pauta) => {
                  const ativa = pauta.id === pautaAtivaId;
                  return (
                    <button
                      key={pauta.id}
                      type="button"
                      onClick={() => setPautaAtivaId(pauta.id)}
                      className={`rounded-full px-3 py-1.5 font-medium transition ${
                        ativa ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      {pauta.titulo}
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
                  const index = pautas.findIndex((pauta) => pauta.id === pautaAtivaId);
                  if (index > 0) {
                    setPautaAtivaId(pautas[index - 1].id);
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
                  const index = pautas.findIndex((pauta) => pauta.id === pautaAtivaId);
                  if (index < pautas.length - 1) {
                    setPautaAtivaId(pautas[index + 1].id);
                  }
                }}
                className="rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 sm:text-sm"
              >
                Próxima
              </button>
            </div>
          </div>

          {pautaAtiva && (
            <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <header className="border-b border-zinc-100 pb-4">
                <h3 className="text-lg font-semibold text-zinc-900">{pautaAtiva.titulo}</h3>
                {pautaAtiva.descricao && (
                  <p className="mt-1 text-sm text-zinc-600">{pautaAtiva.descricao}</p>
                )}
              </header>

              <div className="mt-4 flex flex-col gap-3">
                {unidadesPresentes.map((unit) => {
                  const votosDaPauta = votos[pautaAtiva.id] ?? {};
                  const votoAtual = votosDaPauta[unit.id] ?? "";
                  const usarBotoes =
                    pautaAtiva.opcoes.length > 0 && pautaAtiva.opcoes.length <= 3;
                  return (
                    <div
                      key={unit.id}
                      className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-zinc-800">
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
                      {usarBotoes ? (
                        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                          <button
                            type="button"
                            onClick={() => registrarVoto(pautaAtiva.id, unit.id, undefined)}
                            className={`inline-flex items-center justify-center rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                              votoAtual
                                ? "border-zinc-300 text-zinc-500 hover:bg-zinc-100"
                                : "border-zinc-900 bg-zinc-900 text-white"
                            }`}
                          >
                            Sem voto
                          </button>
                          {pautaAtiva.opcoes.map((opcao) => {
                            const selecionada = votoAtual === opcao.id;
                            return (
                              <button
                                key={opcao.id}
                                type="button"
                                onClick={() => registrarVoto(pautaAtiva.id, unit.id, opcao.id)}
                                className={`inline-flex flex-1 items-center justify-center rounded-full border px-3 py-1.5 text-sm font-medium transition sm:flex-none ${
                                  selecionada
                                    ? "border-zinc-900 bg-zinc-900 text-white"
                                    : "border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100"
                                }`}
                              >
                                {opcao.rotulo}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <select
                          value={votoAtual}
                          onChange={(event) =>
                            registrarVoto(
                              pautaAtiva.id,
                              unit.id,
                              event.target.value ? event.target.value : undefined,
                            )
                          }
                          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 sm:w-auto"
                        >
                          <option value="">Sem voto</option>
                          {pautaAtiva.opcoes.map((opcao) => (
                            <option key={opcao.id} value={opcao.id}>
                              {opcao.rotulo}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          )}

          <div className="flex flex-col gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => {
                if (!pautaAtivaId) return;
                const index = pautas.findIndex((pauta) => pauta.id === pautaAtivaId);
                if (index > 0) {
                  setPautaAtivaId(pautas[index - 1].id);
                }
              }}
              className="rounded-full border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!pautaAtivaId || pautas.findIndex((pauta) => pauta.id === pautaAtivaId) <= 0}
            >
              Pauta anterior
            </button>
            <button
              type="button"
              onClick={() => {
                if (!pautaAtivaId) return;
                const index = pautas.findIndex((pauta) => pauta.id === pautaAtivaId);
                if (index < pautas.length - 1) {
                  setPautaAtivaId(pautas[index + 1].id);
                }
              }}
              className="rounded-full border border-zinc-900 bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={
                !pautaAtivaId || pautas.findIndex((pauta) => pauta.id === pautaAtivaId) >= pautas.length - 1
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

