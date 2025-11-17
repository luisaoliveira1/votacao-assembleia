"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAssembly } from "@/context/AssemblyContext";
import type { Pauta } from "@/types/assembly";

type EditState = {
  titulo: string;
  descricao: string;
};

const separarOpcoes = (valor: string) =>
  valor
    .split(/\r?\n|;/)
    .map((option) => option.trim())
    .filter((option) => option.length > 0);

export default function PautasPage() {
  const { pautas, adicionarPauta, atualizarPauta, removerPauta, adicionarOpcao, removerOpcao } =
    useAssembly();

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [opcoesTexto, setOpcoesTexto] = useState("Sim\nNão\nAbstenção");
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [editando, setEditando] = useState<Record<string, EditState>>({});
  const [novasOpcoes, setNovasOpcoes] = useState<Record<string, string>>({});

  const pautasOrdenadas = useMemo(
    () =>
      [...pautas].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR", { sensitivity: "base" })),
    [pautas],
  );

  const limparFormulario = () => {
    setTitulo("");
    setDescricao("");
    setOpcoesTexto("Sim\nNão\nAbstenção");
    setMensagemErro(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      setMensagemErro("Informe um título para a pauta.");
      return;
    }

    const opcoes = separarOpcoes(opcoesTexto);
    if (opcoes.length < 2) {
      setMensagemErro("Informe pelo menos duas opções de votação.");
      return;
    }

    adicionarPauta({ titulo: tituloLimpo, descricao, opcoes });
    limparFormulario();
  };

  const iniciarEdicao = (pauta: Pauta) => {
    setEditando((prev) => ({
      ...prev,
      [pauta.id]: {
        titulo: pauta.titulo,
        descricao: pauta.descricao ?? "",
      },
    }));
  };

  const salvarEdicao = (pautaId: string) => {
    const dados = editando[pautaId];
    if (!dados) return;

    const tituloLimpo = dados.titulo.trim();
    if (!tituloLimpo) {
      setMensagemErro("O título não pode ficar vazio.");
      return;
    }

    atualizarPauta(pautaId, {
      titulo: tituloLimpo,
      descricao: dados.descricao?.trim() ?? "",
    });
    setEditando((prev) => {
      const atualizado = { ...prev };
      delete atualizado[pautaId];
      return atualizado;
    });
  };

  const cancelarEdicao = (pautaId: string) => {
    setEditando((prev) => {
      const atualizado = { ...prev };
      delete atualizado[pautaId];
      return atualizado;
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-zinc-900">Cadastrar nova pauta</h2>
          <p className="text-sm text-zinc-600">
            Defina o título, uma descrição opcional e as opções de votação (uma por linha).
          </p>
        </div>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800">
              Título <span className="text-rose-500">*</span>
            </span>
            <input
              value={titulo}
              onChange={(event) => setTitulo(event.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              placeholder="Ex.: Aprovação da reforma da fachada"
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800">Descrição (opcional)</span>
            <textarea
              value={descricao}
              onChange={(event) => setDescricao(event.target.value)}
              className="h-24 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              placeholder="Inclua detalhes ou justificativas sobre a pauta"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-zinc-800">
              Opções de votação <span className="text-rose-500">*</span>
            </span>
            <textarea
              value={opcoesTexto}
              onChange={(event) => setOpcoesTexto(event.target.value)}
              className="h-32 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              placeholder={"Sim\nNão\nAbstenção"}
            />
            <span className="text-xs text-zinc-500">
              Separe cada opção por linha ou ponto e vírgula.
            </span>
          </label>

          {mensagemErro && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {mensagemErro}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={limparFormulario}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              Limpar
            </button>
            <button
              type="submit"
              className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Adicionar pauta
            </button>
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900">Pautas cadastradas</h2>
          <p className="text-sm text-zinc-600">
            Altere informações, adicione opções extras ou remova uma pauta caso necessário.
          </p>
        </div>

        {pautasOrdenadas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
            Nenhuma pauta cadastrada até o momento. Cadastre a primeira usando o formulário acima.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {pautasOrdenadas.map((pauta) => {
              const estadoEdicao = editando[pauta.id];
              const textoNovaOpcao = novasOpcoes[pauta.id] ?? "";
              return (
                <article
                  key={pauta.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
                >
                  <header className="flex flex-col gap-3 border-b border-zinc-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1 space-y-2">
                      {estadoEdicao ? (
                        <>
                          <input
                            value={estadoEdicao.titulo}
                            onChange={(event) =>
                              setEditando((prev) => ({
                                ...prev,
                                [pauta.id]: {
                                  ...prev[pauta.id],
                                  titulo: event.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-base font-semibold text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                          />
                          <textarea
                            value={estadoEdicao.descricao}
                            onChange={(event) =>
                              setEditando((prev) => ({
                                ...prev,
                                [pauta.id]: {
                                  ...prev[pauta.id],
                                  descricao: event.target.value,
                                },
                              }))
                            }
                            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                            placeholder="Descrição da pauta"
                          />
                        </>
                      ) : (
                        <>
                          <h3 className="text-lg font-semibold text-zinc-900">{pauta.titulo}</h3>
                          {pauta.descricao && (
                            <p className="text-sm text-zinc-600">{pauta.descricao}</p>
                          )}
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {estadoEdicao ? (
                        <>
                          <button
                            onClick={() => salvarEdicao(pauta.id)}
                            className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-700"
                          >
                            Salvar
                          </button>
                          <button
                            onClick={() => cancelarEdicao(pauta.id)}
                            className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => iniciarEdicao(pauta)}
                            className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => removerPauta(pauta.id)}
                            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
                          >
                            Remover
                          </button>
                        </>
                      )}
                    </div>
                  </header>

                  <div className="flex flex-col gap-3 pt-4">
                    <p className="text-sm font-medium text-zinc-700">Opções de voto</p>
                    <ul className="flex flex-wrap gap-2">
                      {pauta.opcoes.map((opcao) => (
                        <li
                          key={opcao.id}
                          className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm text-zinc-700"
                        >
                          {opcao.rotulo}
                          <button
                            type="button"
                            className="text-xs text-rose-500 hover:text-rose-600"
                            onClick={() => removerOpcao(pauta.id, opcao.id)}
                          >
                            remover
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        value={textoNovaOpcao}
                        onChange={(event) =>
                          setNovasOpcoes((prev) => ({
                            ...prev,
                            [pauta.id]: event.target.value,
                          }))
                        }
                        placeholder="Adicionar nova opção"
                        className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!textoNovaOpcao?.trim()) return;
                          adicionarOpcao(pauta.id, textoNovaOpcao);
                          setNovasOpcoes((prev) => ({ ...prev, [pauta.id]: "" }));
                        }}
                        className="rounded-full bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
                      >
                        Incluir opção
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

