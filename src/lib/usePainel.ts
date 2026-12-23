// ============================================================
// 📺 Ganchos que as brincadeiras usam para contar à TV o que está acontecendo.
//   usePainel({ chamada: 'É a vez de', pessoas: ['Ana'] })  -> o meio da tela
//   usePlacarNaTv(placarDePessoas(jogadores, pontos))       -> o placar do lado
//   useTempoNaTv(restante)                                  -> o cronômetro
// Só mande o que a turma inteira já pode ver! (null = não muda nada)
// O último painel continua na TV até outro chegar: enquanto alguém vê o papel, a TV segue mostrando de quem é a vez.
// ============================================================
import { useEffect } from 'react';
import { useTodosJogadores } from '../components/Avatar';
import { contarParaTv, type LinhaPlacar, type Painel } from './painel';

export function usePainel(painel: Painel | null) {
  const todos = useTodosJogadores();
  const chave = painel && JSON.stringify(painel);
  useEffect(() => {
    if (!painel) return;
    const pessoas = painel.pessoas?.map((nome) => {
      const j = todos.find((x) => x.nome === nome);
      return { nome, emoji: j?.emoji ?? '🙂', cor: j?.cor ?? '#888' };
    });
    contarParaTv({ painel: { ...painel, pessoas } });
  }, [chave]); // eslint-disable-line
}

export function usePlacarNaTv(linhas: LinhaPlacar[] | null) {
  const todos = useTodosJogadores();
  const chave = JSON.stringify(linhas);
  useEffect(() => {
    contarParaTv({
      placar: linhas?.map((l) => {
        const j = todos.find((x) => x.nome === l.nome);
        return { emoji: j?.emoji, cor: j?.cor, ...l };
      }) ?? null,
    });
  }, [chave]); // eslint-disable-line
}

export function useTempoNaTv(restante: number | null) {
  useEffect(() => { contarParaTv({ tempo: restante }); }, [restante]);
  useEffect(() => () => contarParaTv({ tempo: null }), []);
}

/** Na configuração da brincadeira, a TV mostra o nome dela e quem vai jogar. */
export function useEntradaNaTv(naConfiguracao: boolean, jogadores: string[]) {
  usePainel(naConfiguracao ? { chamada: 'Preparando a partida no celular…', pessoas: jogadores } : null);
}
