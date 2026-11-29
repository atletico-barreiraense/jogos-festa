import { useState, type FormEvent } from 'react';
import Botao from '../components/Botao';
import Topo from '../components/Topo';
import type { FichaDoJogo } from '../games/tipos';

export const MIN_JOGADORES = 3;
export const MAX_JOGADORES = 15;

type Props = {
  jogadores: string[];
  aoMudar: (novos: string[]) => void;
  jogoDepois?: FichaDoJogo;   // se veio do menu querendo jogar algo
  aoVoltar: () => void;
  aoContinuar: () => void;
};

// Cadastro de jogadores: adicionar, remover e reordenar nomes.
export default function PlayersScreen({ jogadores, aoMudar, jogoDepois, aoVoltar, aoContinuar }: Props) {
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');

  const cheio = jogadores.length >= MAX_JOGADORES;
  const minimo = jogoDepois?.minJogadores ?? MIN_JOGADORES;
  const faltam = Math.max(0, minimo - jogadores.length);

  function adicionar(evento: FormEvent) {
    evento.preventDefault(); // impede a página de recarregar ao enviar o formulário
    const limpo = nome.trim().replace(/\s+/g, ' ');
    if (!limpo) return;
    if (cheio) return setErro(`O máximo é ${MAX_JOGADORES} jogadores.`);
    const repetido = jogadores.some((j) => j.toLocaleLowerCase('pt-BR') === limpo.toLocaleLowerCase('pt-BR'));
    if (repetido) return setErro(`Já existe alguém chamado "${limpo}".`);
    aoMudar([...jogadores, limpo]);
    setNome('');
    setErro('');
  }

  function remover(indice: number) {
    aoMudar(jogadores.filter((_, i) => i !== indice));
    setErro('');
  }

  return (
    <div className="tela">
      <Topo titulo="👥 Jogadores" aoVoltar={aoVoltar} />

      <form onSubmit={adicionar} style={{ display: 'flex', gap: 8 }}>
        <input
          className="campo"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder={cheio ? 'Lista cheia' : 'Nome do jogador'}
          maxLength={20}
          disabled={cheio}
          enterKeyHint="done"
          autoCapitalize="words"
        />
        <Botao type="submit" cor="verde" style={{ width: 'auto', minWidth: 72 }} disabled={cheio || !nome.trim()}>
          +
        </Botao>
      </form>

      {erro && <p className="aviso">⚠️ {erro}</p>}

      <p className="sutil">
        {jogadores.length} de {MAX_JOGADORES} jogadores
        {faltam > 0 && ` · faltam ${faltam} para jogar`}
      </p>

      <ol className="lista">
        {jogadores.map((j, i) => (
          <li key={j}>
            <span className="nome">{i + 1}. {j}</span>
            <button className="botao-remover" onClick={() => remover(i)} aria-label={`Remover ${j}`}>
              ✕
            </button>
          </li>
        ))}
      </ol>

      {jogadores.length === 0 && (
        <p className="cartao" style={{ textAlign: 'center' }}>
          Digite o nome de cada pessoa da roda. A lista fica salva para a próxima vez! 😉
        </p>
      )}

      <div className="empurra">
        {jogoDepois ? (
          <Botao cor="verde" disabled={faltam > 0} onClick={aoContinuar}>
            {jogoDepois.icone} Jogar {jogoDepois.nome}
          </Botao>
        ) : (
          <Botao onClick={aoVoltar}>Pronto</Botao>
        )}
      </div>
    </div>
  );
}
