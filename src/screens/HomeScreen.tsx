import Botao from '../components/Botao';
import BotaoInstalar from '../components/BotaoInstalar';
import { atualizacaoEhDownload, atualizarAgora, useVersaoNova } from '../lib/atualizacao';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';
import type { Perfil } from '../lib/perfis';

type Props = {
  totalJogadores: number;
  aoEscolherJogo: (jogo: FichaDoJogo) => void;
  aoAbrirJogadores: () => void;
  aoAbrirAjustes: () => void;
  perfil: Perfil;
  aoAbrirPerfis: () => void;
};

// Tela inicial: as brincadeiras em grade, e o acesso aos jogadores e ajustes.
export default function HomeScreen({ totalJogadores, aoEscolherJogo, aoAbrirJogadores, aoAbrirAjustes, perfil, aoAbrirPerfis }: Props) {
  const versaoNova = useVersaoNova();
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

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img className="logo-app" src={`${import.meta.env.BASE_URL}icons/logo-vidro.svg`} alt="" width={58} height={58} />
        <div style={{ flex: 1 }}>
          <h1 style={{ textAlign: 'left', margin: 0, fontSize: '1.9rem' }}>Jogos de Festa</h1>
          <p className="sutil" style={{ fontSize: '.9rem' }}>Um celular só, passando de mão em mão</p>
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
        {totalJogadores > 0 && (
          <button className="faixa-jogadores" onClick={aoAbrirJogadores}>
            👥 <strong>{totalJogadores} {totalJogadores === 1 ? 'jogador' : 'jogadores'}</strong>
            <span className="sutil" style={{ marginLeft: 'auto' }} aria-hidden>✏️</span>
          </button>
        )}
      </div>

      {/* Perfil sem ninguém cadastrado ainda */}
      {totalJogadores === 0 && (
        <button className="boas-vindas aparecer" onClick={aoAbrirJogadores}>
          <span style={{ fontSize: '2.4rem' }}>👋</span>
          <span style={{ flex: 1 }}>
            <strong>Primeiro, cadastre quem vai jogar!</strong>
            <small>Os nomes ficam salvos neste perfil para as próximas vezes.</small>
          </span>
          <span aria-hidden>➜</span>
        </button>
      )}

      <div className="grade-jogos">
        {JOGOS.map((jogo, i) => {
          const faltam = Math.max(0, jogo.minJogadores - totalJogadores);
          return (
            <button
              key={jogo.id}
              className="cartao-mini aparecer"
              style={{ animationDelay: `${0.05 + i * 0.05}s`, ['--cor-jogo' as string]: jogo.cor }}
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
                {jogo.etiqueta && <span className="etiqueta">{jogo.etiqueta}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <BotaoInstalar />
        {totalJogadores > 0 && <Botao cor="branco" onClick={aoAbrirJogadores}>👥 Jogadores ({totalJogadores})</Botao>}
      </div>
    </div>
  );
}
