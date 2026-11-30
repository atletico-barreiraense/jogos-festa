import { useState, type PointerEvent } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { useAjustes } from '../../../lib/ajustes';
import { tocar, vibrar } from '../../../lib/sons';
import type { Config, Partida } from '../types';

type Props = {
  partida: Partida;
  dica: Config['dica'];
  aoTerminar: () => void;
};

// Passa o celular de mão em mão: cada um vê o próprio papel em segredo.
export default function RevealScreen({ partida, dica, aoTerminar }: Props) {
  const [indice, setIndice] = useState(0);
  const jogador = partida.jogadores[indice];
  const ehUltimo = indice === partida.jogadores.length - 1;

  function proximo() {
    if (ehUltimo) aoTerminar();
    else setIndice(indice + 1);
  }

  // A "key" faz o React criar uma carta nova (e animar) para cada jogador.
  return <CartaDoJogador key={jogador} {...{ partida, dica, jogador, indice, ehUltimo }} aoPassar={proximo} />;
}

type PropsCarta = {
  partida: Partida;
  dica: Config['dica'];
  jogador: string;
  indice: number;
  ehUltimo: boolean;
  aoPassar: () => void;
};

function CartaDoJogador({ partida, dica, jogador, indice, ehUltimo, aoPassar }: PropsCarta) {
  const { ajustes } = useAjustes();
  const segurar = ajustes.revelar === 'segurar';
  const [virada, setVirada] = useState(false); // papel visível agora?
  const [jaViu, setJaViu] = useState(false);   // já viu pelo menos uma vez?

  function mostrar() {
    setVirada(true);
    if (!jaViu) {
      tocar('revelar');
      vibrar(40);
    }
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
  // Modo "tocar": cada toque vira a carta.
  const eventosTocar = { onClick: () => (virada ? setVirada(false) : mostrar()) };

  const ehImpostor = partida.impostores.includes(jogador);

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
        {...(segurar ? eventosSegurar : eventosTocar)}
      >
        <div className="carta-miolo">
          {/* Frente: o que todos podem ver */}
          <div className="carta-face carta-frente">
            <div className="emoji-grande pulsando">{segurar ? '✋' : '👆'}</div>
            <p style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              {segurar ? 'Segure aqui para ver seu papel' : 'Toque para ver seu papel'}
            </p>
            <p>Só {jogador} pode olhar! 👀</p>
          </div>

          {/* Verso: o papel secreto */}
          {ehImpostor ? (
            <div className="carta-face carta-verso impostor">
              <div className="emoji-grande">🤫</div>
              <p className="gigante">Você é o IMPOSTOR</p>
              {dica === 'categoria' && <p>Categoria: <strong>{partida.categoria.icone} {partida.categoria.nome}</strong></p>}
              {dica === 'palavra' && <p>Dica: <strong>"{partida.palavra.dica}"</strong></p>}
              <p className="sutil">Disfarce e tente descobrir a palavra!</p>
            </div>
          ) : (
            <div className="carta-face carta-verso">
              <p className="sutil">{partida.categoria.icone} {partida.categoria.nome}</p>
              <p className="gigante">{partida.palavra.palavra}</p>
              <p className="sutil">Fale sobre ela sem entregar demais!</p>
            </div>
          )}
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
