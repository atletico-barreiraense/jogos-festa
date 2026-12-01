// ============================================================
// 📊 Destaques do grupo: partidas, quem mais venceu e o líder de cada brincadeira (do perfil em uso).
// ============================================================
import { useMemo } from 'react';
import Topo from '../components/Topo';
import Avatar from '../components/Avatar';
import { JOGOS } from '../games/registry';
import { lerDestaques } from '../lib/destaques';
import type { Perfil } from '../lib/perfis';

type Props = { perfil: Perfil; jogadores: string[]; aoVoltar: () => void };

const MEDALHAS = ['🥇', '🥈', '🥉'];
/** Medalha pela posição, com empate: quem tem o mesmo número leva a mesma medalha. */
const medalha = (valores: number[], i: number) => MEDALHAS[new Set(valores.filter((v) => v > valores[i])).size] ?? '';
const jogo = (id: string) => JOGOS.find((j) => j.id === id);
const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);
const vezes = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function DestaquesScreen({ perfil, jogadores, aoVoltar }: Props) {
  const d = useMemo(() => lerDestaques(jogadores), [jogadores]);
  const vazio = d.totalJogadas === 0 && d.ranking.length === 0 && d.noites === 0;
  const desde = d.jogadas ? new Date(d.jogadas.desde).toLocaleDateString('pt-BR') : null;

  return (
    <div className="tela">
      <Topo titulo="📊 Destaques" aoVoltar={aoVoltar} />
      <p className="sutil" style={{ textAlign: 'center' }}>Perfil {perfil.emoji} <strong>{perfil.nome}</strong></p>

      {vazio && (
        <div className="cartao" style={{ textAlign: 'center' }}>
          <div className="emoji-grande">🎈</div>
          <p>Ainda não tem destaques neste perfil. Joguem umas partidas e voltem aqui!</p>
        </div>
      )}

      {d.totalJogadas > 0 && (
        <section className="cartao">
          <span className="rotulo">🎮 Mais jogadas</span>
          <ol className="lista">
            {d.maisJogadas.map((m, i) => {
              const j = jogo(m.id);
              return (
                <li key={m.id}>
                  <span style={{ fontSize: '1.5rem' }}>{medalha(d.maisJogadas.map((x) => x.vezes), i)}</span>
                  <span className="nome">{j?.icone} {j?.nome ?? m.id}</span>
                  <span className="sutil">{vezes(m.vezes, 'vez', 'vezes')}</span>
                </li>
              );
            })}
          </ol>
          <p className="sutil" style={{ marginTop: 8 }}>
            {vezes(d.totalJogadas, 'brincadeira aberta', 'brincadeiras abertas')}{desde && ` desde ${desde}`}.
          </p>
        </section>
      )}

      {d.ranking.length > 0 && (
        <section className="cartao">
          <span className="rotulo">🏆 Quem mais venceu</span>
          <ol className="lista">
            {d.ranking.slice(0, 5).map((r, i) => (
              <li key={r.nome}>
                <Avatar nome={r.nome} tamanho={34} />
                <span className="nome">{medalha(d.ranking.map((x) => x.vitorias), i)} {r.nome}</span>
                <span className="pontos">{r.vitorias}</span>
              </li>
            ))}
          </ol>
          <p className="sutil" style={{ marginTop: 8 }}>Vitórias somadas de todas as brincadeiras que guardam vencedor.</p>
        </section>
      )}

      {d.rankingNoites.length > 0 && (
        <section className="cartao">
          <span className="rotulo">🎉 Noites de festa</span>
          <ol className="lista">
            {d.rankingNoites.slice(0, 5).map((r, i) => (
              <li key={r.nome}>
                <Avatar nome={r.nome} tamanho={34} />
                <span className="nome">{medalha(d.rankingNoites.map((x) => x.vitorias), i)} {r.nome}</span>
                <span className="sutil">{vezes(r.vitorias, 'noite', 'noites')}</span>
              </li>
            ))}
          </ol>
          <p className="sutil" style={{ marginTop: 8 }}>{vezes(d.noites, 'festa jogada', 'festas jogadas')} no modo festa.</p>
        </section>
      )}

      {d.lideres.length > 0 && (
        <section className="cartao">
          <span className="rotulo">👑 Líder de cada brincadeira</span>
          <ul className="lista lideres">
            {d.lideres.map((l) => {
              const j = jogo(l.id);
              return (
                <li key={l.id}>
                  <span style={{ fontSize: '1.5rem' }}>{j?.icone}</span>
                  <span className="nome">
                    <small className="sutil">{j?.nome}</small>
                    <strong>{nomes(l.nomes)}</strong>
                  </span>
                  <span className="sutil">{vezes(l.vitorias, 'vitória', 'vitórias')}</span>
                </li>
              );
            })}
          </ul>
          <p className="sutil" style={{ marginTop: 8 }}>No Impostor, conta cada partida em que a pessoa pontuou.</p>
        </section>
      )}
    </div>
  );
}
