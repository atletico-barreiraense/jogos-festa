import { useEffect, useState } from 'react';
import { carregar, salvar } from './storage';

/**
 * Funciona igual ao useState do React, mas o valor fica salvo no aparelho.
 * Exemplo: const [jogadores, setJogadores] = useSalvo('jogadores', []);
 */
export function useSalvo<T>(chave: string, padrao: T) {
  const [valor, setValor] = useState<T>(() => carregar(chave, padrao));
  useEffect(() => { salvar(chave, valor); }, [chave, valor]);
  return [valor, setValor] as const;
}
