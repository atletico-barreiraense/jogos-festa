import { useState } from 'react';
import Botao from '../../../components/Botao';
import type { Config, Partida } from '../types';

type Props = {
  partida: Partida;
  dica: Config['dica'];
  aoTerminar: () => void;
  aoSair: () => void;
};

// Passa o celular de mão em mão: cada um vê o próprio papel em segredo.
export default function RevealScreen({ partida, dica, aoTerminar, aoSair }: Props) {
  const [indice, setIndice] = useState(0);       // de quem é a vez
  const [mostrando, setMostrando] = useState(false); // o papel está visível?

  const jogador = partida.jogadores[indice];
  const ehUltimo = indice === partida.jogadores.length - 1;

  function esconderEPassar() {
    setMostrando(false);
    if (ehUltimo) aoTerminar();
    else setIndice(indice + 1);
  }

  // Tela neutra: ninguém vê nada até a pessoa certa tocar.
  if (!mostrando) {
    return (
      <div className="tela tela-centro">
        <p className="sutil">Jogador {indice + 1} de {partida.jogadores.length}</p>
        <div className="emoji-grande">📱</div>
        <p style={{ fontSize: '1.3rem' }}>Passe o celular para</p>
        <p className="gigante">{jogador}</p>
        <p className="sutil">Não deixe ninguém espiar! 👀</p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Botao onClick={() => setMostrando(true)}>Sou {jogador}, ver meu papel</Botao>
          <Botao cor="fantasma" onClick={aoSair}>Cancelar partida</Botao>
        </div>
      </div>
    );
  }

  const ehImpostor = partida.impostores.includes(jogador);
  return (
    <div className="tela tela-centro">
      <p className="sutil">{jogador}, seu papel é:</p>
      {ehImpostor ? (
        <div className="papel impostor">
          <div className="emoji-grande">🤫</div>
          <p className="gigante">Você é o IMPOSTOR</p>
          {dica === 'categoria' && <p>Categoria: <strong>{partida.categoria.icone} {partida.categoria.nome}</strong></p>}
          {dica === 'palavra' && <p>Dica: <strong>"{partida.palavra.dica}"</strong></p>}
          <p className="sutil">Disfarce e tente descobrir a palavra!</p>
        </div>
      ) : (
        <div className="papel">
          <p className="sutil">{partida.categoria.icone} {partida.categoria.nome}</p>
          <p className="gigante">{partida.palavra.palavra}</p>
          <p className="sutil">Fale sobre ela sem entregar demais!</p>
        </div>
      )}
      <Botao cor="laranja" className="empurra" onClick={esconderEPassar}>
        🙈 Esconder {ehUltimo ? 'e começar' : 'e passar'}
      </Botao>
    </div>
  );
}
