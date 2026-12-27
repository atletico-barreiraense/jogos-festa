import { useMemo, useState } from 'react';
import Botao from '../components/Botao';
import SorteioJanela from '../components/SorteioJanela';
import { partidaGuardada } from '../components/AbrirJogo';
import FestaPendente from '../components/FestaPendente';
import type { Festa } from '../lib/festa';
import { ConviteNatal } from '../components/EscolhaNatal';
import FaixaTv from '../components/FaixaTv';
import BotaoInstalar from '../components/BotaoInstalar';
import InstalarIphone from '../components/InstalarIphone';
import { atualizacaoEhDownload, atualizarAgora, useVersaoNova } from '../lib/atualizacao';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';
import type { Perfil } from '../lib/perfis';
import { useSalvo } from '../lib/useSalvo';
import { vibrar } from '../lib/sons';
import { useTelaDeTodos } from '../lib/telona';
import { alternarFavorita, FILTROS, jogosDoMenu, type Filtro } from '../lib/menu';

type Props = {
  totalJogadores: number;   // quem joga hoje
  totalFora: number;        // quem está no grupo, mas fora hoje
  aoEscolherJogo: (jogo: FichaDoJogo) => void;
  aoAbrirJogadores: () => void;
  aoAbrirAjustes: () => void;
  perfil: Perfil;
  aoAbrirPerfis: () => void;
  aoAbrirDestaques: () => void;
  aoAbrirFesta: () => void;
  festa: Festa | null;                    // festa que parou no meio
  jogadores: string[];
  aoContinuarFesta: (f: Festa) => void;
};

// Tela inicial: as brincadeiras em grade, e o acesso aos jogadores e ajustes.
export default function HomeScreen({ totalJogadores, totalFora, aoEscolherJogo, aoAbrirJogadores, aoAbrirAjustes, perfil, aoAbrirPerfis, aoAbrirDestaques, aoAbrirFesta, festa, jogadores, aoContinuarFesta }: Props) {
  const naTv = useTelaDeTodos();
  const versaoNova = useVersaoNova();
  const [favoritas, setFavoritas] = useSalvo<string[]>('menu:favoritas', []);
  const [filtro, setFiltro] = useSalvo<Filtro>('menu:filtro', 'todas');
  const [recentes] = useSalvo<string[]>('menu:recentes', []);
  const filtroValido = FILTROS.some((f) => f.id === filtro) ? filtro : 'todas';
  const lista = jogosDoMenu(JOGOS, filtroValido, favoritas);
  const ultimos = recentes.map((id) => JOGOS.find((j) => j.id === id)).filter((j): j is FichaDoJogo => !!j);
  const [sorteando, setSorteando] = useState(false);
  // Brincadeiras com uma partida que parou no meio
  const paradas = useMemo(() => JOGOS.filter((j) => partidaGuardada(j.id)).map((j) => j.id), []);
  const cadastrados = totalJogadores + totalFora;
  return (
    <div className="tela">
      {versaoNova && (
        <button className="aviso-versao aparecer" onClick={atualizarAgora}>
          ✨ <span>
            <strong>{atualizacaoEhDownload() ? 'Nova versão do app!' : 'Nova versão disponível!'}</strong>{' '}
            {atualizacaoEhDownload() ? 'Toque para baixar' : 'Toque para atualizar'}
          </span> ➜
        </button>
      )}

      <FaixaTv />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img className="logo-app" src={`${import.meta.env.BASE_URL}icons/logo-vidro.svg`} alt="" width={58} height={58} />
        <div style={{ flex: 1 }}>
          <h1 style={{ textAlign: 'left', margin: 0, fontSize: '1.9rem' }}>Jogos de Festa</h1>
          <p className="sutil" style={{ fontSize: '.9rem' }}>{naTv ? 'Na tela grande: toque, use o mouse ou as setas' : 'Um celular só, passando de mão em mão'}</p>
        </div>
        <button className="botao-redondo" onClick={aoAbrirAjustes} aria-label="Ajustes">⚙️</button>
      </div>

      {/* Perfil em uso (Amigos, Família…) e os jogadores dele */}
      <div className="linha-perfil">
        <button className="faixa-perfil" onClick={aoAbrirPerfis} aria-label={`Perfil ${perfil.nome}: trocar perfil`}>
          <span className="perfil-emoji">{perfil.emoji}</span>
          <span className="perfil-texto">
            <small>Perfil</small>
            <strong>{perfil.nome}</strong>
          </span>
          <span className="sutil" aria-hidden>⇅</span>
        </button>
        {cadastrados > 0 && (
          <button className="faixa-jogadores" onClick={aoAbrirJogadores}>
            <span className="jogadores-numero">👥 <strong>{totalJogadores}</strong></span>
            <small> {totalJogadores === 1 ? 'jogador' : 'jogadores'} ✏️</small>
            {totalFora > 0 && <small>💤 {totalFora} fora hoje</small>}
          </button>
        )}
      </div>

      {/* Perfil sem ninguém cadastrado ainda */}
      {cadastrados === 0 && (
        <button className="boas-vindas aparecer" onClick={aoAbrirJogadores}>
          <span style={{ fontSize: '2.4rem' }}>👋</span>
          <span style={{ flex: 1 }}>
            <strong>Primeiro, cadastre quem vai jogar!</strong>
            <small>Os nomes ficam salvos neste perfil para as próximas vezes.</small>
          </span>
          <span aria-hidden>➜</span>
        </button>
      )}

      <ConviteNatal />

      {/* Jogar de novo: as últimas brincadeiras abertas neste perfil */}
      {ultimos.length > 0 && (
        <section className="recentes" aria-label="Jogar de novo">
          <span className="recentes-titulo">▶️ Jogar de novo</span>
          <div className="recentes-lista">
            {ultimos.map((jogo) => (
              <button key={jogo.id} className="recente" style={{ ['--cor-jogo' as string]: jogo.cor }} onClick={() => aoEscolherJogo(jogo)}>
                <span className="recente-icone">{jogo.icone}</span>
                <span>{jogo.nome}</span>
                {paradas.includes(jogo.id) && <span className="etiqueta parada">⏸️ continuar</span>}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 🎲 Não sei o que jogar · 📊 Destaques do grupo */}
      <div className="botoes-inicio">
        {totalJogadores >= 2 && festa && <FestaPendente festa={festa} jogadores={jogadores} aoContinuar={aoContinuarFesta} />}
        {totalJogadores >= 2 && !festa && (
          <button className="botao-festa" onClick={() => { vibrar('confirmar'); aoAbrirFesta(); }}>
            <span aria-hidden>🎉</span> Modo festa
          </button>
        )}
        <button className="botao-sortear" onClick={() => { vibrar('toque'); setSorteando(true); }}>
          <span aria-hidden>🎲</span> Não sei o que jogar
        </button>
        <button className="botao-destaques" onClick={aoAbrirDestaques}>
          <span aria-hidden>📊</span> Destaques
        </button>
      </div>

      {/* Filtros */}
      <div className="filtros" role="tablist" aria-label="Filtrar brincadeiras">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filtroValido === f.id}
            className={`opcao ${filtroValido === f.id ? 'ativa' : ''}`}
            onClick={() => { vibrar('leve'); setFiltro(f.id); }}
          >
            {f.nome}
          </button>
        ))}
      </div>

      {lista.length === 0 && (
        <p className="cartao" style={{ textAlign: 'center' }}>
          Nenhuma favorita ainda. Toque na ☆ de uma brincadeira para ela aparecer aqui (e sempre na frente!).
        </p>
      )}

      <div className="grade-jogos">
        {lista.map((jogo, i) => {
          const faltam = Math.max(0, jogo.minJogadores - totalJogadores);
          const favorita = favoritas.includes(jogo.id);
          return (
            <div key={jogo.id} className="cartao-mini-envoltorio">
              <button
                className="cartao-mini aparecer"
                style={{ animationDelay: `${0.05 + i * 0.04}s`, ['--cor-jogo' as string]: jogo.cor }}
                onClick={() => aoEscolherJogo(jogo)}
                aria-label={jogo.nome}
              >
                <span className="cartao-mini-icone">{jogo.icone}</span>
                <strong>{jogo.nome}</strong>
                <small className="cartao-mini-desc">{jogo.descricao}</small>
                <span className="etiquetas">
                  <span className={`etiqueta ${faltam > 0 ? 'falta' : ''}`}>
                    {faltam > 0 ? `faltam ${faltam}` : `👥 ${jogo.minJogadores}+`}
                  </span>
                  {paradas.includes(jogo.id) ? <span className="etiqueta parada">⏸️ continuar</span> : naTv ? <span className={`etiqueta ${jogo.tela === 'celular' ? '' : 'boa-na-tv'}`}>{jogo.tela === 'celular' ? '📱 melhor no celular' : '📺 boa na TV'}</span>
                    : jogo.etiqueta && <span className="etiqueta">{jogo.etiqueta}</span>}
                </span>
              </button>
              <button
                className={`estrela ${favorita ? 'ligada' : ''}`}
                aria-label={favorita ? `Tirar ${jogo.nome} das favoritas` : `Favoritar ${jogo.nome}`}
                aria-pressed={favorita}
                onClick={() => { vibrar(favorita ? 'leve' : 'confirmar'); setFavoritas(alternarFavorita(favoritas, jogo.id)); }}
              >
                {favorita ? '★' : '☆'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <BotaoInstalar />
        <InstalarIphone />
        {cadastrados > 0 && <Botao cor="branco" onClick={aoAbrirJogadores}>👥 Jogadores ({totalJogadores})</Botao>}
      </div>

      {sorteando && (
        <SorteioJanela
          totalJogadores={totalJogadores}
          ultima={recentes[0]}
          aoJogar={(jogo) => { setSorteando(false); aoEscolherJogo(jogo); }}
          aoFechar={() => setSorteando(false)}
        />
      )}
    </div>
  );
}
