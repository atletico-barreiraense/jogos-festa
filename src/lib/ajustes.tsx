// ============================================================
// Ajustes gerais do app (som, vibração, jeito de revelar o papel).
// Usamos um "Context" do React: um jeito de deixar um valor
// disponível para qualquer tela, sem passar de componente em componente.
// ============================================================
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useSalvo } from './useSalvo';
import { configurarSons } from './sons';

export type Ajustes = {
  som: boolean;
  vibracao: boolean;
  revelar: 'segurar' | 'tocar';  // segurar o dedo ou tocar para ver o papel
  forcaVibracao: 'suave' | 'forte';
  dicasPrimeiraVez: boolean;     // mostrar "como jogar" na primeira vez de cada brincadeira
};

const PADRAO: Ajustes = { som: true, vibracao: true, revelar: 'segurar', forcaVibracao: 'suave', dicasPrimeiraVez: true };

type ValorContexto = { ajustes: Ajustes; mudarAjustes: (parte: Partial<Ajustes>) => void };
const Contexto = createContext<ValorContexto>({ ajustes: PADRAO, mudarAjustes: () => {} });

export function AjustesProvider({ children }: { children: ReactNode }) {
  const [salvos, setSalvos] = useSalvo<Ajustes>('ajustes', PADRAO);
  const ajustes = { ...PADRAO, ...salvos }; // garante campos novos em versões futuras

  useEffect(() => { configurarSons(ajustes); }, [ajustes.som, ajustes.vibracao, ajustes.forcaVibracao]); // eslint-disable-line

  const mudarAjustes = (parte: Partial<Ajustes>) => setSalvos({ ...ajustes, ...parte });
  return <Contexto.Provider value={{ ajustes, mudarAjustes }}>{children}</Contexto.Provider>;
}

/** Use dentro de qualquer componente: const { ajustes } = useAjustes(); */
export const useAjustes = () => useContext(Contexto);
