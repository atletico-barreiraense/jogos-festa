import { useState } from 'react';
import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import Confirmar from '../../../components/Confirmar';
import Interruptor from '../../../components/Interruptor';
import { lobisomensSugeridos, maxLobisomens, PAPEIS, quantosLobisomens } from '../logic';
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
  const aldeia = total - lobos - (config.vidente ? 1 : 0) - (config.anjo ? 1 : 0);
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
          {config.vidente && <span>🔮 1</span>}
          {config.anjo && <span>😇 1</span>}
          <span>🏡 {aldeia}</span>
        </div>
      </div>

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
        <Interruptor
          icone={PAPEIS.vidente.icone}
          titulo="Vidente"
          descricao="À noite, descobre se alguém é lobisomem."
          ligado={config.vidente}
          aoMudar={(v) => mudar({ vidente: v })}
        />
        <Interruptor
          icone={PAPEIS.anjo.icone}
          titulo="Anjo da guarda"
          descricao="À noite, protege alguém do ataque."
          ligado={config.anjo}
          aoMudar={(v) => mudar({ anjo: v })}
        />
        <Interruptor
          icone="🎭"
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
