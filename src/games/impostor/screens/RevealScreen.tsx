import { Fragment, useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Botao from '../../../components/Botao';
import Avatar, { NomeComAvatar } from '../../../components/Avatar';
import { useAjustes } from '../../../lib/ajustes';
import { tocar, vibrar } from '../../../lib/sons';
import { embaralhar } from '../../../lib/sorteio';
import { usePainel } from '../../../lib/usePainel';
import type { Config, Partida, Rodadas } from '../types';

/** O que fazer com a palavra, de acordo com o tipo de rodada (igual para todos os papéis). */
const INSTRUCAO: Record<Rodadas, string> = {
  falas: 'Fale sobre ela sem entregar demais!',
  perguntas: 'Pergunte e responda sobre ela sem entregar demais!',
  mimica: 'Faça mímica dela sem falar e sem entregar demais!',
  relampago: 'Uma palavra só, bem rápido, sem entregar demais!',
  desenho: 'Desenhe ela, um traço por vez, sem entregar demais!',
};
const INSTRUCAO_PERGUNTA = 'Pense na sua resposta: você vai escrever escondido!';

type Props = {
  partida: Partida;
  dica: Config['dica'];
  rodadas: Rodadas;
  cumplices: boolean;      // impostores veem os parceiros?
  numImpostores: number;   // quantos impostores foram configurados
  aoTerminar: () => void;
};

// Passa o celular de mão em mão: cada um vê o próprio papel em segredo.
export default function RevealScreen({ partida, dica, rodadas, cumplices, numImpostores, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);

  // 🤝 Parceiros de cada impostor (calculado uma vez só por partida).
  const parceiros = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    if (!cumplices) return mapa;
    for (const imp of partida.impostores) {
      const outros = partida.impostores.filter((i) => i !== imp);
      // Rodada surpresa "todos": todo mundo é impostor; mostramos alguns parceiros
      // (é verdade: qualquer outro jogador também é impostor!).
      mapa[imp] = partida.surpresa === 'todos' ? embaralhar(outros).slice(0, numImpostores - 1) : outros;
    }
    return mapa;
  }, [partida, cumplices, numImpostores]);
  const jogador = partida.jogadores[indice];
  const ehUltimo = indice === partida.jogadores.length - 1;

  // 📺 Só de quem é a vez de ver: a carta fica no celular
  usePainel({ etapa: `Papel ${indice + 1} de ${partida.jogadores.length}`, chamada: '📱 Vendo o papel em segredo', pessoas: [jogador] });

  function proximo() {
    if (ehUltimo) aoTerminar();
    else setIndice(indice + 1);
  }

  // A "key" faz o React criar uma carta nova (e animar) para cada jogador.
  return <CartaDoJogador key={jogador} {...{ partida, dica, rodadas, jogador, indice, ehUltimo, parceiros }} aoPassar={proximo} />;
}

type PropsCarta = {
  partida: Partida;
  dica: Config['dica'];
  rodadas: Rodadas;
  jogador: string;
  indice: number;
  ehUltimo: boolean;
  parceiros: Record<string, string[]>;
  aoPassar: () => void;
};

function CartaDoJogador({ partida, dica, rodadas, jogador, indice, ehUltimo, parceiros, aoPassar }: PropsCarta) {
  const { ajustes } = useAjustes();
  const segurar = ajustes.revelar === 'segurar';
  const [virada, setVirada] = useState(false); // papel visível agora?
  const [jaViu, setJaViu] = useState(false);   // já viu pelo menos uma vez?

  // Vibração de "passe o celular" quando chega a vez de um novo jogador
  useEffect(() => { vibrar('passar'); }, []);

  function mostrar() {
    setVirada(true);
    vibrar('toque'); // a cada toque na carta (igual para todos os papéis, para não entregar nada)
    if (!jaViu) tocar('revelar');
    setJaViu(true);
  }

  // Modo "segurar": aparece ao encostar o dedo, some ao soltar.
  const eventosSegurar = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId); // continua "segurando" mesmo se o dedo escorregar
      mostrar();
    },
    onPointerUp: () => setVirada(false),
    onPointerCancel: () => setVirada(false),
  };
  // No teclado, o Enter faz o papel do dedo: apertado, mostra; soltou, esconde.
  const eventosTeclas = {
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat) return;
      if (!segurar && virada) setVirada(false); else mostrar();
    },
    onKeyUp: () => { if (segurar) setVirada(false); },
    onBlur: () => setVirada(false),
  };
  // Modo "tocar": cada toque vira a carta.
  const eventosTocar = { onClick: () => (virada ? setVirada(false) : mostrar()) };

  const parceirosDe = (j: string) => parceiros[j] ?? [];

  return (
    <div className="tela tela-centro">
      <p className="sutil">Jogador {indice + 1} de {partida.jogadores.length}</p>
      <p style={{ fontSize: '1.2rem' }}>{jaViu ? 'Este é o papel de' : 'Passe o celular para'}</p>
      <div className="nome-avatar aparecer" style={{ justifyContent: 'center' }}>
        <Avatar nome={jogador} tamanho={56} />
        <span className="gigante">{jogador}</span>
      </div>

      <div
        className={`carta ${virada ? 'virada' : ''}`}
        onContextMenu={(e) => e.preventDefault()}
        role="button"
        tabIndex={0}
        aria-label="Carta com o papel secreto"
        {...eventosTeclas}
        {...(segurar ? eventosSegurar : eventosTocar)}
      >
        <div className="carta-miolo">
          {/* Frente: o que todos podem ver */}
          <Frente jogador={jogador} segurar={segurar} />

          {/* Verso: o papel secreto */}
          <Verso partida={partida} dica={dica} rodadas={rodadas} jogador={jogador} parceiros={parceirosDe(jogador)} />

          {/* "Fantasmas" invisíveis com a frente e o verso de TODOS os jogadores:
              a carta fica com a altura do maior deles, igual para todo mundo.
              Assim ninguém descobre o papel só pelo tamanho da carta virada. */}
          {partida.jogadores.map((j) => (
            <Fragment key={j}>
              <Frente jogador={j} segurar={segurar} fantasma />
              <Verso partida={partida} dica={dica} rodadas={rodadas} jogador={j} parceiros={parceirosDe(j)} fantasma />
            </Fragment>
          ))}
        </div>
      </div>

      <div className="empurra" style={{ minHeight: 64 }}>
        {jaViu && !virada && (
          <Botao cor="verde" className="aparecer" onClick={aoPassar}>
            {ehUltimo ? '✅ Todos viram, começar!' : 'Já vi! Passar o celular ➜'}
          </Botao>
        )}
        {jaViu && virada && !segurar && (
          <Botao cor="laranja" onClick={() => setVirada(false)}>🙈 Esconder</Botao>
        )}
      </div>
    </div>
  );
}

// ---------- Frente da carta (igual para todos) ----------
function Frente({ jogador, segurar, fantasma = false }: { jogador: string; segurar: boolean; fantasma?: boolean }) {
  return (
    <div className={`carta-face carta-frente ${fantasma ? 'carta-fantasma' : ''}`} aria-hidden={fantasma || undefined}>
      <div className="emoji-grande pulsando">{segurar ? '✋' : '👆'}</div>
      <p style={{ fontSize: '1.4rem', fontWeight: 800 }}>
        {segurar ? 'Segure aqui para ver seu papel' : 'Toque para ver seu papel'}
      </p>
      <p>Só {jogador} pode olhar! 👀</p>
    </div>
  );
}

// ---------- Verso da carta: o papel secreto de um jogador ----------
type PropsVerso = {
  partida: Partida;
  dica: Config['dica'];
  rodadas: Rodadas;
  jogador: string;
  parceiros: string[];
  fantasma?: boolean; // cópia invisível, só para medir a altura
};

function Verso({ partida, dica, rodadas, jogador, parceiros, fantasma = false }: PropsVerso) {
  const ehImpostor = partida.impostores.includes(jogador);
  // No modo "palavra parecida" o impostor vê uma carta normal, só que com outra palavra.
  const impostorDisfarcado = ehImpostor && partida.modo !== 'classico';
  const ehPergunta = partida.modo === 'pergunta';
  const instrucao = ehPergunta ? INSTRUCAO_PERGUNTA : INSTRUCAO[rodadas];
  const classeTexto = ehPergunta ? 'gigante carta-pergunta' : 'gigante';
  const ehPalhaco = partida.palhaco === jogador;
  const ehTestemunha = partida.testemunha === jogador;
  const classe = `carta-face carta-verso ${fantasma ? 'carta-fantasma' : ''}`;

  return (
    ehImpostor && !impostorDisfarcado ? (
      <div className={`${classe} impostor`}>
        <div className="emoji-grande">🤫</div>
        <p className="gigante">Você é o IMPOSTOR</p>
        {dica === 'categoria' && <p>Categoria: <strong>{partida.categoria.icone} {partida.categoria.nome}</strong></p>}
        {dica === 'palavra' && <p>Dica: <strong>"{partida.palavra.dica}"</strong></p>}
        {parceiros.length > 0 && (
          <div className="quadro-parceiros">
            <p>🤝 {parceiros.length > 1 ? 'Seus parceiros de crime:' : 'Seu parceiro de crime:'}</p>
            <div className="parceiros">
              {parceiros.map((n) => <NomeComAvatar key={n} nome={n} tamanho={34} />)}
            </div>
            <p className="sutil">Ajudem um ao outro sem dar bandeira!</p>
          </div>
        )}
        <p className="sutil">Disfarce e tente descobrir a palavra!</p>
      </div>
    ) : ehPalhaco ? (
      <div className={classe}>
        <div className="emoji-grande">🤡</div>
        <p style={{ fontSize: '1.6rem', fontWeight: 800 }}>Você é o PALHAÇO</p>
        <p className="sutil">{partida.categoria.icone} {partida.categoria.nome}</p>
        <p className="gigante">{partida.palavra.palavra}</p>
        <p className="sutil">Você sabe a palavra, mas <strong>ganha se for votado</strong>. Pareça suspeito sem exagerar!</p>
      </div>
    ) : impostorDisfarcado ? (
      <div className={classe}>
        <p className="sutil">{partida.categoria.icone} {partida.categoria.nome}</p>
        <p className={classeTexto}>{partida.palavraImpostor}</p>
        <p className="sutil">{instrucao}</p>
      </div>
    ) : (
      <div className={classe}>
        <p className="sutil">{partida.categoria.icone} {partida.categoria.nome}</p>
        <p className={classeTexto}>{partida.palavra.palavra}</p>
        {ehTestemunha && (
          <div className="quadro-parceiros">
            <p>🔍 Você é a <strong>TESTEMUNHA</strong>. O impostor é:</p>
            <div className="parceiros">
              {partida.impostores.map((n) => <NomeComAvatar key={n} nome={n} tamanho={34} />)}
            </div>
            <p className="sutil">Ajude o grupo sem se entregar: se o impostor descobrir você, ele vence!</p>
          </div>
        )}
        <p className="sutil">{instrucao}</p>
      </div>
    )
  );
}
