import { useState, type FormEvent } from 'react';
import Botao from '../components/Botao';
import Topo from '../components/Topo';
import Janela from '../components/Janela';
import Confirmar from '../components/Confirmar';
import { AvatarDesenho } from '../components/Avatar';
import { CORES, EMOJIS, mesmoNome, novoJogador, type Jogador } from '../lib/jogadores';
import type { FichaDoJogo } from '../games/tipos';
import type { Perfil } from '../lib/perfis';
import { vibrar } from '../lib/sons';

export const MIN_JOGADORES = 3;
export const MAX_JOGADORES = 15;

type Props = {
  perfil?: Perfil;
  jogadores: Jogador[];
  aoMudar: (novos: Jogador[]) => void;
  aoRenomear: (antigo: string, novo: string) => void; // atualiza placar/histórico
  jogoDepois?: FichaDoJogo;   // se veio do menu querendo jogar algo
  aoVoltar: () => void;
  aoContinuar: () => void;
  fora: string[];                              // 💤 no grupo, mas não joga hoje
  aoAlternarPresenca: (nome: string) => void;
  aoTodosVoltarem: () => void;
};

// Cadastro de jogadores: adicionar, editar (nome, emoji, cor), remover e reordenar.
export default function PlayersScreen({ perfil, jogadores, aoMudar, aoRenomear, jogoDepois, aoVoltar, aoContinuar, fora, aoAlternarPresenca, aoTodosVoltarem }: Props) {
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');
  const [editando, setEditando] = useState<number | null>(null); // índice do jogador aberto
  const [organizando, setOrganizando] = useState(false);
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);

  const cheio = jogadores.length >= MAX_JOGADORES;
  const minimo = jogoDepois?.minJogadores ?? MIN_JOGADORES;
  const faltam = Math.max(0, minimo - (jogadores.length - fora.length));

  function adicionar(evento: FormEvent) {
    evento.preventDefault(); // impede a página de recarregar ao enviar o formulário
    const limpo = nome.trim().replace(/\s+/g, ' ');
    if (!limpo) return;
    if (cheio) return setErro(`O máximo é ${MAX_JOGADORES} jogadores.`);
    if (jogadores.some((j) => mesmoNome(j.nome, limpo))) return setErro(`Já existe alguém chamado "${limpo}".`);
    aoMudar([...jogadores, novoJogador(limpo, jogadores)]);
    setNome('');
    setErro('');
  }

  // Troca o jogador de posição com o vizinho (direcao: -1 sobe, +1 desce)
  function mover(indice: number, direcao: -1 | 1) {
    const novos = [...jogadores];
    const destino = indice + direcao;
    [novos[indice], novos[destino]] = [novos[destino], novos[indice]];
    aoMudar(novos);
  }

  function salvarEdicao(indice: number, editado: Jogador) {
    const antigo = jogadores[indice];
    aoMudar(jogadores.map((j, i) => (i === indice ? editado : j)));
    if (antigo.nome !== editado.nome) aoRenomear(antigo.nome, editado.nome);
    setEditando(null);
  }

  function remover(indice: number) {
    aoMudar(jogadores.filter((_, i) => i !== indice));
    setEditando(null);
  }

  return (
    <div className="tela">
      <Topo titulo="👥 Jogadores" aoVoltar={aoVoltar} />
      {perfil && <p className="sutil" style={{ textAlign: 'center', marginTop: -6 }}>Perfil {perfil.emoji} <strong>{perfil.nome}</strong></p>}

      <form onSubmit={adicionar} style={{ display: 'flex', gap: 8 }}>
        <input
          className="campo"
          value={nome}
          onChange={(e) => { setNome(e.target.value); setErro(''); }}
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

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <p className="sutil" style={{ flex: 1 }}>
          {fora.length > 0 ? `Hoje jogam ${jogadores.length - fora.length} de ${jogadores.length}` : `${jogadores.length} de ${MAX_JOGADORES}`}
          {faltam > 0 && ` · faltam ${faltam} para jogar`}
        </p>
        {jogadores.length > 1 && (
          <button className={`opcao ${organizando ? 'ativa' : ''}`} style={{ flex: 'none' }} onClick={() => setOrganizando(!organizando)}>
            {organizando ? '✔ Pronto' : '↕️ Organizar'}
          </button>
        )}
      </div>

      {organizando && <p className="sutil">Coloque na ordem em que vocês estão sentados na roda.</p>}

      <ol className="lista">
        {jogadores.map((j, i) => (
          <li key={j.nome} className={`${organizando ? '' : 'clicavel'} ${fora.includes(j.nome) ? 'fora-hoje' : ''}`} tabIndex={organizando ? undefined : 0} onClick={organizando ? undefined : () => setEditando(i)}>
            <AvatarDesenho emoji={j.emoji} cor={j.cor} tamanho={42} />
            <span className="nome">{j.nome}</span>
            {organizando ? (
              <>
                <button className="botao-mini" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${j.nome}`}>⬆</button>
                <button className="botao-mini" onClick={() => mover(i, 1)} disabled={i === jogadores.length - 1} aria-label={`Descer ${j.nome}`}>⬇</button>
              </>
            ) : (
              <>
                <span className="sutil" aria-hidden>✏️</span>
                <button
                  className="botao-presenca"
                  aria-pressed={!fora.includes(j.nome)}
                  aria-label={`${j.nome} joga hoje`}
                  onClick={(e) => { e.stopPropagation(); vibrar('leve'); aoAlternarPresenca(j.nome); }}
                >
                  {fora.includes(j.nome) ? '💤 Fora' : '✅ Joga'}
                </button>
              </>
            )}
          </li>
        ))}
      </ol>

      {jogadores.length === 0 ? (
        <p className="cartao" style={{ textAlign: 'center' }}>
          Digite o nome de cada pessoa da roda. A lista fica salva para a próxima vez! 😉
        </p>
      ) : (
        !organizando && (
          <p className="sutil" style={{ textAlign: 'center' }}>
            Toque num jogador para mudar nome, emoji ou cor. Alguém não vai jogar hoje? Toque em <strong>✅ Joga</strong>:
            a pessoa continua no grupo, com os pontos dela, e volta sozinha depois de 12 horas.
          </p>
        )
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {jogoDepois ? (
          <Botao cor="verde" disabled={faltam > 0} onClick={aoContinuar}>
            {jogoDepois.icone} Jogar {jogoDepois.nome}
          </Botao>
        ) : (
          <Botao onClick={aoVoltar}>Pronto</Botao>
        )}
        {fora.length > 0 && <Botao cor="fantasma" onClick={aoTodosVoltarem}>✅ Todo mundo joga</Botao>}
        {jogadores.length > 0 && (
          <Botao cor="fantasma" onClick={() => setConfirmarLimpar(true)}>🧹 Limpar lista</Botao>
        )}
      </div>

      {editando !== null && jogadores[editando] && (
        <EditarJogador
          jogador={jogadores[editando]}
          outros={jogadores.filter((_, i) => i !== editando)}
          aoSalvar={(j) => salvarEdicao(editando, j)}
          aoRemover={() => remover(editando)}
          aoFechar={() => setEditando(null)}
        />
      )}

      {confirmarLimpar && (
        <Confirmar
          titulo="🧹 Limpar lista?"
          mensagem="Todos os jogadores saem da lista. O placar continua salvo."
          textoSim="Sim, limpar"
          aoConfirmar={() => { aoMudar([]); setConfirmarLimpar(false); }}
          aoCancelar={() => setConfirmarLimpar(false)}
        />
      )}
    </div>
  );
}

// ---------- Janela de editar um jogador ----------
type PropsEditar = {
  jogador: Jogador;
  outros: Jogador[];
  aoSalvar: (j: Jogador) => void;
  aoRemover: () => void;
  aoFechar: () => void;
};

function EditarJogador({ jogador, outros, aoSalvar, aoRemover, aoFechar }: PropsEditar) {
  const [rascunho, setRascunho] = useState(jogador);
  const nomeLimpo = rascunho.nome.trim().replace(/\s+/g, ' ');
  const repetido = outros.some((j) => mesmoNome(j.nome, nomeLimpo));
  const emUso = (emoji: string) => outros.some((j) => j.emoji === emoji);

  return (
    <Janela titulo="✏️ Editar jogador" aoFechar={aoFechar}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <AvatarDesenho emoji={rascunho.emoji} cor={rascunho.cor} tamanho={84} />
      </div>

      <input
        className="campo"
        value={rascunho.nome}
        onChange={(e) => setRascunho({ ...rascunho, nome: e.target.value })}
        maxLength={20}
        autoCapitalize="words"
        aria-label="Nome"
      />
      {repetido && <p className="aviso">⚠️ Já existe alguém com esse nome.</p>}

      <span className="rotulo">Emoji</span>
      <div className="grade">
        {EMOJIS.map((e) => (
          <button
            key={e}
            className={rascunho.emoji === e ? 'ativa' : ''}
            style={emUso(e) && rascunho.emoji !== e ? { opacity: 0.35 } : undefined}
            onClick={() => setRascunho({ ...rascunho, emoji: e })}
          >
            {e}
          </button>
        ))}
      </div>

      <span className="rotulo">Cor</span>
      <div className="grade">
        {CORES.map((c) => (
          <button key={c} className={rascunho.cor === c ? 'ativa' : ''} onClick={() => setRascunho({ ...rascunho, cor: c })} aria-label={`Cor ${c}`}>
            <span className="bolinha-cor" style={{ background: c }} />
          </button>
        ))}
      </div>

      {/* Botões presos no fim da janela, sempre visíveis */}
      <div className="rodape-janela">
        <Botao cor="verde" disabled={!nomeLimpo || repetido} onClick={() => aoSalvar({ ...rascunho, nome: nomeLimpo })}>
          ✅ Salvar
        </Botao>
        <Botao cor="vermelho" onClick={aoRemover}>🗑️ Remover</Botao>
      </div>
    </Janela>
  );
}
