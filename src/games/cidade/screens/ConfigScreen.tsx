import { useState } from 'react';
import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import Confirmar from '../../../components/Confirmar';
import Interruptor from '../../../components/Interruptor';
import { ESPECIAIS, especiaisLigados, lobisomensSugeridos, maxLobisomens, montagem, PAPEIS, quantosLobisomens, vagasEspeciais } from '../logic';
import type { ConfigCidade, PlacarCidade } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigCidade;
  placar: PlacarCidade;
  aoMudar: (c: ConfigCidade) => void;
  aoZerarPlacar: () => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const TEMPOS = [{ valor: 0, texto: 'Livre' }, { valor: 120, texto: '2 min' }, { valor: 180, texto: '3 min' }, { valor: 300, texto: '5 min' }];

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoZerarPlacar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const [confirmarZerar, setConfirmarZerar] = useState(false);
  const mudar = (parte: Partial<ConfigCidade>) => aoMudar({ ...config, ...parte });
  const total = jogadores.length;
  const lobos = quantosLobisomens(config, total);
  const ligados = especiaisLigados(config);
  const vagas = vagasEspeciais(config, total);
  const sorteiaPapeis = ligados.length > vagas; // mais papéis do que cabem: a sorte decide quais entram
  const usando = (tipo: 'classica' | 'maluca') => Object.entries(montagem(tipo, total)).every(([k, v]) => config[k as keyof ConfigCidade] === v);
  const ranking = jogadores
    .filter((j) => placar[j]?.partidas)
    .sort((a, b) => (placar[b].vitorias - placar[a].vitorias) || (placar[a].partidas - placar[b].partidas));

  return (
    <div className="tela">
      <Topo
        titulo="🐺 Cidade dorme"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🌙</div>
        <p>Há <strong>lobisomens</strong> na cidade! Descubram quem são antes que seja tarde.</p>
        <div className="resumo-papeis">
          <span>🐺 {lobos}</span>
          {ligados.map((id) => <span key={id} title={PAPEIS[id].nome}>{PAPEIS[id].icone} {sorteiaPapeis ? '?' : 1}</span>)}
          <span>🏡 {sorteiaPapeis ? 1 : total - lobos - ligados.length}</span>
        </div>
        {sorteiaPapeis && <p className="sutil">🎲 Só cabem {vagas} papéis especiais com {total} pessoas: a sorte decide quais entram.</p>}
      </div>

      <section className="cartao">
        <span className="rotulo">Jeito de jogar</span>
        <div className="escolhas">
          <button className={`escolha ${usando('classica') ? 'ativa' : ''}`} onClick={() => mudar(montagem('classica', total))}>
            <span className="escolha-icone">🌙</span>
            <strong>Clássico</strong>
            <small>Lobisomens, vidente e anjo. Bom para aprender.</small>
          </button>
          <button className={`escolha ${usando('maluca') ? 'ativa' : ''}`} onClick={() => mudar(montagem('maluca', total))}>
            <span className="escolha-icone">🎪</span>
            <strong>Cidade maluca</strong>
            <small>Mais papéis, fantasmas e surpresas todo dia.</small>
          </button>
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Lobisomens</span>
        <div className="opcoes">
          <button className={`opcao ${config.lobisomens === 0 ? 'ativa' : ''}`} onClick={() => mudar({ lobisomens: 0 })}>
            Automático ({lobisomensSugeridos(total)})
          </button>
          {Array.from({ length: maxLobisomens(total) }, (_, i) => i + 1).map((n) => (
            <button key={n} className={`opcao ${config.lobisomens === n ? 'ativa' : ''}`} onClick={() => mudar({ lobisomens: n })}>{n}</button>
          ))}
        </div>
      </section>

      <section className="cartao" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="rotulo" style={{ marginBottom: 0 }}>Papéis especiais</span>
        {ESPECIAIS.map(({ id, descricao }) => (
          <Interruptor key={id} icone={PAPEIS[id].icone} titulo={PAPEIS[id].nome} descricao={descricao} ligado={config[id]} aoMudar={(v) => mudar({ [id]: v })} />
        ))}
      </section>

      <section className="cartao" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="rotulo" style={{ marginBottom: 0 }}>Extras</span>
        <Interruptor
          icone="👻"
          titulo="Fantasmas"
          descricao="Quem sai continua jogando: à noite, sussurra um nome para a cidade."
          ligado={config.fantasmas}
          aoMudar={(v) => mudar({ fantasmas: v })}
        />
        <Interruptor
          icone="🎴"
          titulo="Acontecimentos do dia"
          descricao="Surpresas que mudam a conversa ou a votação."
          ligado={config.acontecimentos}
          aoMudar={(v) => mudar({ acontecimentos: v })}
        />
        <Interruptor
          icone="🪪"
          titulo="Mostrar o papel de quem sai"
          descricao="Desligado, ninguém sabe se acertou até o fim. Mais difícil!"
          ligado={config.revelarPapel}
          aoMudar={(v) => mudar({ revelarPapel: v })}
        />
      </section>

      <section className="cartao">
        <span className="rotulo">Votação</span>
        <div className="escolhas">
          <button className={`escolha ${config.votacao === 'aberta' ? 'ativa' : ''}`} onClick={() => mudar({ votacao: 'aberta' })}>
            <span className="escolha-icone">👉</span>
            <strong>Aberta</strong>
            <small>Todos apontam juntos e alguém marca no celular.</small>
          </button>
          <button className={`escolha ${config.votacao === 'secreta' ? 'ativa' : ''}`} onClick={() => mudar({ votacao: 'secreta' })}>
            <span className="escolha-icone">🤫</span>
            <strong>Secreta</strong>
            <small>O celular passa e cada um vota escondido.</small>
          </button>
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Tempo de conversa (de dia)</span>
        <div className="opcoes">
          {TEMPOS.map((t) => (
            <button key={t.valor} className={`opcao ${config.tempoConversa === t.valor ? 'ativa' : ''}`} onClick={() => mudar({ tempoConversa: t.valor })}>
              {t.texto}
            </button>
          ))}
        </div>
      </section>

      {ranking.length > 0 && (
        <section className="cartao">
          <span className="rotulo">🏆 Vitórias</span>
          <ol className="lista">
            {ranking.map((nome) => (
              <li key={nome}>
                <Avatar nome={nome} tamanho={34} />
                <span className="nome">{nome}</span>
                <span className="sutil" style={{ fontSize: '.85rem' }}>{placar[nome].partidas} jogo{placar[nome].partidas === 1 ? '' : 's'}</span>
                <span className="pontos">{placar[nome].vitorias} 🏆</span>
              </li>
            ))}
          </ol>
          <Botao cor="fantasma" style={{ marginTop: 10 }} onClick={() => setConfirmarZerar(true)}>🗑️ Zerar vitórias</Botao>
        </section>
      )}

      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>🌙 Começar a noite</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>

      {confirmarZerar && (
        <Confirmar
          titulo="🗑️ Zerar vitórias?"
          mensagem="As vitórias do Cidade dorme deste perfil voltam para zero."
          textoSim="Sim, zerar"
          aoConfirmar={() => { aoZerarPlacar(); setConfirmarZerar(false); }}
          aoCancelar={() => setConfirmarZerar(false)}
        />
      )}
    </div>
  );
}
