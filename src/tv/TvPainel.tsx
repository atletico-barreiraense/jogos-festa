// ============================================================
// 📺 O painel da TV: só mostra (ninguém toca nele). Os segredos ficam no celular.
// Os tamanhos seguem a altura da tela (vh), para dar para ler do sofá em qualquer TV.
// ============================================================
import { useSyncExternalStore } from 'react';
import Confete from '../components/Confete';
import Comparacao from '../games/cores/Comparacao';
import Medidor from '../games/termometro/Medidor';
import { ouvirTv, oQueATvMostra, type EstadoTv, type JogoTv, type LinhaPlacar } from '../lib/painel';
import './tv.css';

const MAX_LINHAS = 8;

export default function TvPainel() {
  const estado = useSyncExternalStore(ouvirTv, oQueATvMostra);
  const { jogo, placar } = estado;
  if (!jogo) return <Espera />;
  return (
    <main className={`tv tela ${estado.noite ? 'tv-noite' : ''}`} style={{ ['--cor-jogo' as string]: jogo.cor }}>
      <header className="tv-topo">
        <span className="tv-jogo"><span>{jogo.icone}</span> {jogo.nome}</span>
        {estado.painel?.etapa && <span className="tv-etapa">{estado.painel.etapa}</span>}
        {estado.tempo !== null && (
          <span className={`tv-tempo ${estado.tempo <= 5 ? 'acabando' : ''}`} role="timer">
            {estado.tempo <= 0 ? '⏰' : estado.tempo >= 60 ? `${Math.floor(estado.tempo / 60)}:${String(estado.tempo % 60).padStart(2, '0')}` : estado.tempo}
          </span>
        )}
      </header>
      <div className="tv-corpo">
        <Meio painel={estado.painel} jogo={jogo} />
        {placar && placar.length > 0 && <Placar linhas={placar} />}
      </div>
    </main>
  );
}

function Espera() {
  return (
    <main className="tv tela tv-espera">
      <img src={`${import.meta.env.BASE_URL}icons/logo-vidro.svg`} alt="" />
      <h1>Jogos de Festa</h1>
      <p>Escolham a brincadeira no celular 📱</p>
      <small>Os segredos ficam no celular. Aqui aparece só o que é de todos!</small>
    </main>
  );
}

function Meio({ painel, jogo }: { painel: EstadoTv['painel']; jogo: JogoTv }) {
  if (!painel) return <section className="tv-meio"><p className="tv-emojis">{jogo.icone}</p><h1 className="tv-titulo">{jogo.nome}</h1></section>;
  const { chamada, time, pessoas = [], emojis, letra, titulo, texto, itens = [], imagem, medidor, garrafas, festa } = painel;
  const comprido = (titulo?.length ?? 0) > 60;
  return (
    <section className="tv-meio" aria-live="polite">
      {festa && <Confete quantidade={60} />}
      {time && <div className="tv-time" style={{ background: time.cor }}>{time.emoji} {time.nome}</div>}
      {chamada && <p className="tv-chamada">{chamada}</p>}
      {pessoas.length > 0 && (
        <div className={`tv-pessoas ${pessoas.length > 3 ? 'muitas' : ''}`}>
          {pessoas.map((p) => (
            <div key={p.nome} className="tv-pessoa">
              <span className="tv-avatar" style={{ background: p.cor }}>{p.emoji}</span>
              <strong>{p.nome}</strong>
            </div>
          ))}
        </div>
      )}
      {letra && <div className="tv-letra">{letra}</div>}
      {emojis && <p className="tv-emojis">{emojis}</p>}
      {titulo && <h1 className={`tv-titulo ${comprido ? 'comprido' : ''}`}>{titulo}</h1>}
      {imagem && <img className="tv-imagem" src={imagem} alt="Desenho" />}
      {medidor && <Medidor escala={medidor} ponteiro={medidor.ponteiro ?? null} alvo={medidor.alvo ?? null} revelando={medidor.alvo !== undefined} />}
      {garrafas && <Comparacao {...garrafas} />}
      {itens.length > 0 && (
        <ul className={`tv-itens ${itens.length > 6 ? 'muitos' : ''}`}>
          {itens.map((i, n) => (
            <li key={`${n}-${i.texto}`} className={i.marca ?? ''}>
              {i.rotulo && <span className="tv-rotulo">{i.rotulo}</span>}
              <span className="tv-item-texto">{i.texto}</span>
              {i.detalhe && <span className="tv-detalhe">{i.detalhe}</span>}
            </li>
          ))}
        </ul>
      )}
      {texto && <p className="tv-texto">{texto}</p>}
    </section>
  );
}

function Placar({ linhas }: { linhas: LinhaPlacar[] }) {
  const sobram = linhas.length - MAX_LINHAS;
  const mostrar = sobram > 1 ? linhas.slice(0, MAX_LINHAS) : linhas;
  return (
    <aside className="tv-placar" aria-label="Placar">
      <ol>
        {mostrar.map((l) => (
          <li key={l.nome} className={l.fora ? 'fora' : ''}>
            {l.emoji && <span className="tv-avatar" style={{ background: l.cor ?? '#888' }}>{l.emoji}</span>}
            <span className="tv-nome">{l.nome}</span>
            {l.pontos && <strong>{l.pontos}</strong>}
          </li>
        ))}
      </ol>
      {sobram > 1 && <small>e mais {sobram}</small>}
    </aside>
  );
}
