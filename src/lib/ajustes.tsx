// ============================================================
// Ajustes gerais do app (som, vibração, jeito de revelar o papel).
// Usamos um "Context" do React: um jeito de deixar um valor
// disponível para qualquer tela, sem passar de componente em componente.
// ============================================================
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useSalvo } from './useSalvo';
import { configurarSons } from './sons';
import { carregar } from './storage';
import type { ModoNatal } from './natal';

export type Ajustes = {
  som: boolean;
  vibracao: boolean;
  revelar: 'segurar' | 'tocar';  // segurar o dedo ou tocar para ver o papel
  forcaVibracao: 'suave' | 'forte';
  dicasPrimeiraVez: boolean;     // mostrar "como jogar" na primeira vez de cada brincadeira
  tamanhoTexto: TamanhoTexto;    // letras do app todo
  natal: ModoNatal;              // pacote de Natal e Ano-Novo (opcional, começa desligado)
};

export type TamanhoTexto = 'normal' | 'grande' | 'enorme';
/** Quanto o texto cresce em cada tamanho. */
export const ESCALA_TEXTO: Record<TamanhoTexto, number> = { normal: 1, grande: 1.12, enorme: 1.25 };

/** Aplica o tamanho do texto já ao abrir o app (antes da primeira tela), sem "pulo" no tamanho. */
export function aplicarTamanhoSalvo() {
  const salvo = carregar<Partial<Ajustes>>('ajustes', {});
  document.documentElement.style.setProperty('--escala-texto', String(ESCALA_TEXTO[salvo.tamanhoTexto ?? 'normal'] ?? 1));
}

const PADRAO: Ajustes = { som: true, vibracao: true, revelar: 'segurar', forcaVibracao: 'suave', dicasPrimeiraVez: true, tamanhoTexto: 'normal', natal: 'nao' };

type ValorContexto = { ajustes: Ajustes; mudarAjustes: (parte: Partial<Ajustes>) => void };
const Contexto = createContext<ValorContexto>({ ajustes: PADRAO, mudarAjustes: () => {} });

export function AjustesProvider({ children }: { children: ReactNode }) {
  const [salvos, setSalvos] = useSalvo<Ajustes>('ajustes', PADRAO);
  const ajustes = { ...PADRAO, ...salvos }; // garante campos novos em versões futuras

  useEffect(() => { configurarSons(ajustes); }, [ajustes.som, ajustes.vibracao, ajustes.forcaVibracao]); // eslint-disable-line

  // Tamanho do texto: uma "régua" no CSS (--escala-texto) que todas as letras do app seguem
  useEffect(() => {
    const escala = ESCALA_TEXTO[ajustes.tamanhoTexto] ?? 1;
    document.documentElement.style.setProperty('--escala-texto', String(escala));
  }, [ajustes.tamanhoTexto]);

  const mudarAjustes = (parte: Partial<Ajustes>) => setSalvos({ ...ajustes, ...parte });
  return <Contexto.Provider value={{ ajustes, mudarAjustes }}>{children}</Contexto.Provider>;
}

/** Use dentro de qualquer componente: const { ajustes } = useAjustes(); */
export const useAjustes = () => useContext(Contexto);
