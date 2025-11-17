"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import unidadesJson from "@/data/unidades.json";
import type { AssemblyState, Pauta, PautaOption, RawUnit, Unit, VotosPorPauta } from "@/types/assembly";

const STORAGE_KEY = "assembleia:votacao:v1";

const normalizeSecao = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toUnit = (raw: RawUnit): Unit | null => {
  if (raw.secao == null || raw.unidade == null || raw.peso == null) {
    return null;
  }

  const secao = String(raw.secao).trim();
  const unidade = Number(raw.unidade);
  const peso = Number(raw.peso);

  if (!Number.isFinite(unidade) || !Number.isFinite(peso)) {
    return null;
  }

  const id = `${normalizeSecao(secao) || "secao"}-${unidade}`;

  return { id, secao, unidade, peso };
};

const unidades: Unit[] = (unidadesJson as RawUnit[])
  .map(toUnit)
  .filter((entry): entry is Unit => entry !== null)
  .sort((a, b) => {
    const bySecao = a.secao.localeCompare(b.secao, "pt-BR", { sensitivity: "base" });
    if (bySecao !== 0) return bySecao;
    return a.unidade - b.unidade;
  });

const initialState: AssemblyState = {
  pautas: [],
  presencas: {},
  votos: {},
};

type Action =
  | { type: "HYDRATE"; payload: AssemblyState }
  | { type: "ADD_PAUTA"; payload: Pauta }
  | { type: "UPDATE_PAUTA"; payload: { pautaId: string; data: Pick<Pauta, "titulo" | "descricao"> } }
  | { type: "REMOVE_PAUTA"; payload: { pautaId: string } }
  | { type: "ADD_OPTION"; payload: { pautaId: string; option: PautaOption } }
  | { type: "REMOVE_OPTION"; payload: { pautaId: string; optionId: string } }
  | { type: "SET_PRESENCA"; payload: { unitId: string; presente: boolean } }
  | { type: "SET_VOTO"; payload: { pautaId: string; unitId: string; optionId?: string } }
  | { type: "RESET" };

const assemblyReducer = (state: AssemblyState, action: Action): AssemblyState => {
  switch (action.type) {
    case "HYDRATE": {
      return {
        pautas: action.payload.pautas ?? [],
        presencas: action.payload.presencas ?? {},
        votos: action.payload.votos ?? {},
      };
    }
    case "ADD_PAUTA": {
      const pauta = action.payload;
      return {
        ...state,
        pautas: [...state.pautas, pauta],
        votos: {
          ...state.votos,
          [pauta.id]: state.votos[pauta.id] ?? {},
        },
      };
    }
    case "UPDATE_PAUTA": {
      const { pautaId, data } = action.payload;
      return {
        ...state,
        pautas: state.pautas.map((pauta) =>
          pauta.id === pautaId
            ? {
                ...pauta,
                ...("titulo" in data ? { titulo: data.titulo } : {}),
                ...("descricao" in data ? { descricao: data.descricao } : {}),
              }
            : pauta,
        ),
      };
    }
    case "REMOVE_PAUTA": {
      const { pautaId } = action.payload;
      const remainingVotes = { ...state.votos };
      delete remainingVotes[pautaId];
      return {
        ...state,
        pautas: state.pautas.filter((pauta) => pauta.id !== pautaId),
        votos: remainingVotes,
      };
    }
    case "ADD_OPTION": {
      const { pautaId, option } = action.payload;
      return {
        ...state,
        pautas: state.pautas.map((pauta) =>
          pauta.id === pautaId ? { ...pauta, opcoes: [...pauta.opcoes, option] } : pauta,
        ),
      };
    }
    case "REMOVE_OPTION": {
      const { pautaId, optionId } = action.payload;
      const updatedPautas = state.pautas.map((pauta) =>
        pauta.id === pautaId
          ? { ...pauta, opcoes: pauta.opcoes.filter((opcao) => opcao.id !== optionId) }
          : pauta,
      );

      const votosAtualizados: Record<string, VotosPorPauta> = {};
      for (const [id, registro] of Object.entries(state.votos)) {
        if (id !== pautaId) {
          votosAtualizados[id] = registro;
          continue;
        }

        const novoRegistro: VotosPorPauta = { ...registro };
        for (const [unitId, voto] of Object.entries(novoRegistro)) {
          if (voto === optionId) {
            delete novoRegistro[unitId];
          }
        }
        votosAtualizados[id] = novoRegistro;
      }

      return {
        ...state,
        pautas: updatedPautas,
        votos: votosAtualizados,
      };
    }
    case "SET_PRESENCA": {
      const { unitId, presente } = action.payload;
      const presencasAtualizadas = { ...state.presencas, [unitId]: presente };

      if (!presente) {
        const votosLimpos: Record<string, VotosPorPauta> = {};
        for (const [pautaId, registros] of Object.entries(state.votos)) {
          if (!registros) {
            continue;
          }
          const novoRegistro = { ...registros };
          delete novoRegistro[unitId];
          votosLimpos[pautaId] = novoRegistro;
        }
        return {
          ...state,
          presencas: presencasAtualizadas,
          votos: votosLimpos,
        };
      }

      return {
        ...state,
        presencas: presencasAtualizadas,
      };
    }
    case "SET_VOTO": {
      const { pautaId, unitId, optionId } = action.payload;
      const registroAnterior = state.votos[pautaId] ?? {};
      const novoRegistro: VotosPorPauta = { ...registroAnterior };

      if (!optionId) {
        delete novoRegistro[unitId];
      } else {
        novoRegistro[unitId] = optionId;
      }

      return {
        ...state,
        votos: {
          ...state.votos,
          [pautaId]: novoRegistro,
        },
      };
    }
    case "RESET": {
      return initialState;
    }
    default:
      return state;
  }
};

type AssemblyContextValue = {
  unidades: Unit[];
  pautas: Pauta[];
  presencas: AssemblyState["presencas"];
  votos: AssemblyState["votos"];
  unidadesPresentes: Unit[];
  pesoTotalPresente: number;
  adicionarPauta: (dados: { titulo: string; descricao?: string; opcoes: string[] }) => void;
  atualizarPauta: (pautaId: string, dados: Pick<Pauta, "titulo" | "descricao">) => void;
  removerPauta: (pautaId: string) => void;
  adicionarOpcao: (pautaId: string, rotulo: string) => void;
  removerOpcao: (pautaId: string, opcaoId: string) => void;
  definirPresenca: (unitId: string, presente: boolean) => void;
  registrarVoto: (pautaId: string, unitId: string, opcaoId?: string) => void;
  resetarAssembleia: () => void;
};

const AssemblyContext = createContext<AssemblyContextValue | null>(null);

const createId = (prefix: string) => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 11)}`;
};

const sanitizeOpcoes = (rotulos: string[]): PautaOption[] => {
  const vistos = new Set<string>();
  return rotulos
    .map((rotulo) => rotulo.trim())
    .filter((rotulo) => rotulo.length > 0)
    .filter((rotulo) => {
      if (vistos.has(rotulo.toLowerCase())) return false;
      vistos.add(rotulo.toLowerCase());
      return true;
    })
    .map((rotulo) => ({ id: createId("opcao"), rotulo }));
};

const isValidState = (value: unknown): value is AssemblyState => {
  if (!value || typeof value !== "object") return false;
  const data = value as AssemblyState;
  if (!Array.isArray(data.pautas) || typeof data.presencas !== "object" || typeof data.votos !== "object") {
    return false;
  }
  return true;
};

export const AssemblyProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(assemblyReducer, initialState);
  const isHydrated = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        isHydrated.current = true;
        return;
      }

      const parsed = JSON.parse(stored) as unknown;
      if (isValidState(parsed)) {
        dispatch({ type: "HYDRATE", payload: parsed });
      }
    } catch (error) {
      console.error("Falha ao restaurar estado da assembleia:", error);
    } finally {
      isHydrated.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isHydrated.current) return;
    if (typeof window === "undefined") return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Falha ao salvar estado da assembleia:", error);
    }
  }, [state]);

  const unidadesPresentes = useMemo(
    () => unidades.filter((unit) => state.presencas[unit.id]),
    [state.presencas],
  );

  const pesoTotalPresente = useMemo(
    () => unidadesPresentes.reduce((total, unit) => total + unit.peso, 0),
    [unidadesPresentes],
  );

  const adicionarPauta = useCallback(
    (dados: { titulo: string; descricao?: string; opcoes: string[] }) => {
      const opcoes = sanitizeOpcoes(dados.opcoes);
      if (opcoes.length === 0) {
        opcoes.push({ id: createId("opcao"), rotulo: "Sim" }, { id: createId("opcao"), rotulo: "Não" });
      }
      const pauta: Pauta = {
        id: createId("pauta"),
        titulo: dados.titulo.trim(),
        descricao: dados.descricao?.trim() || undefined,
        opcoes,
      };
      dispatch({ type: "ADD_PAUTA", payload: pauta });
    },
    [],
  );

  const atualizarPauta = useCallback(
    (pautaId: string, dados: Pick<Pauta, "titulo" | "descricao">) => {
      dispatch({
        type: "UPDATE_PAUTA",
        payload: {
          pautaId,
          data: {
            titulo: dados.titulo.trim(),
            descricao: dados.descricao?.trim() || undefined,
          },
        },
      });
    },
    [],
  );

  const removerPauta = useCallback((pautaId: string) => {
    dispatch({ type: "REMOVE_PAUTA", payload: { pautaId } });
  }, []);

  const adicionarOpcao = useCallback((pautaId: string, rotulo: string) => {
    const rotuloLimpo = rotulo.trim();
    if (!rotuloLimpo) return;
    dispatch({
      type: "ADD_OPTION",
      payload: {
        pautaId,
        option: { id: createId("opcao"), rotulo: rotuloLimpo },
      },
    });
  }, []);

  const removerOpcao = useCallback((pautaId: string, opcaoId: string) => {
    dispatch({ type: "REMOVE_OPTION", payload: { pautaId, optionId: opcaoId } });
  }, []);

  const definirPresenca = useCallback((unitId: string, presente: boolean) => {
    dispatch({ type: "SET_PRESENCA", payload: { unitId, presente } });
  }, []);

  const registrarVoto = useCallback((pautaId: string, unitId: string, opcaoId?: string) => {
    dispatch({ type: "SET_VOTO", payload: { pautaId, unitId, optionId: opcaoId } });
  }, []);

  const resetarAssembleia = useCallback(() => {
    dispatch({ type: "RESET" });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo<AssemblyContextValue>(
    () => ({
      unidades,
      pautas: state.pautas,
      presencas: state.presencas,
      votos: state.votos,
      unidadesPresentes,
      pesoTotalPresente,
      adicionarPauta,
      atualizarPauta,
      removerPauta,
      adicionarOpcao,
      removerOpcao,
      definirPresenca,
      registrarVoto,
      resetarAssembleia,
    }),
    [
      adicionarPauta,
      adicionarOpcao,
      atualizarPauta,
      definirPresenca,
      pesoTotalPresente,
      registrarVoto,
      removerOpcao,
      removerPauta,
      resetarAssembleia,
      state.pautas,
      state.presencas,
      state.votos,
      unidadesPresentes,
    ],
  );

  return <AssemblyContext.Provider value={value}>{children}</AssemblyContext.Provider>;
};

export const useAssembly = () => {
  const context = useContext(AssemblyContext);
  if (!context) {
    throw new Error("useAssembly deve ser utilizado dentro de um AssemblyProvider");
  }
  return context;
};

