export type RawUnit = {
  secao: string | null;
  unidade: number | null;
  peso: number | null;
};

export type Unit = {
  id: string;
  secao: string;
  unidade: number;
  peso: number;
};

export type PautaOption = {
  id: string;
  rotulo: string;
};

export type Pauta = {
  id: string;
  titulo: string;
  descricao?: string;
  opcoes: PautaOption[];
};

export type VotosPorPauta = Record<string, string | undefined>;

export type AssemblyState = {
  pautas: Pauta[];
  presencas: Record<string, boolean | undefined>;
  votos: Record<string, VotosPorPauta>;
};

