import { useEffect, useMemo, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import type { Audio } from '../../../lib/microfone';
import { limparFrase, MAX_FRASE, SEGUNDOS_FRASE } from '../logic';
import { inverter } from '../nota';
import { BotoesOuvir, Gravador, Onda, useTocador } from '../Som';

type Props = { mestre: string; frase: string; rodada: number; totalRodadas: number; aoTrocar: () => void; aoGravar: (frase: string, original: Audio) => void };

// Quem é mestre escolhe a frase e grava, longe dos outros.
export default function MestreScreen({ mestre, frase, rodada, totalRodadas, aoTrocar, aoGravar }: Props) {
  const [vendo, setVendo] = useState(false);
  const [inventada, setInventada] = useState<string | null>(null); // null = usando a frase sorteada
  const [audio, setAudio] = useState<Audio | null>(null);
  const aoContrario = useMemo(() => audio && inverter(audio), [audio]);
  const som = useTocador();
  const escolhida = inventada === null ? frase : limparFrase(inventada);

  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    return (
      <PassarCelular
        nome={mestre}
        contexto={<>Rodada {rodada + 1} de {totalRodadas}</>}
        textoBotao={`Sou ${mestre}, gravar a frase`}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
        dica="Os outros: nada de escutar! 🙉"
      >
        <p className="cartao">🤫 Vá para um canto e grave uma frase <strong>sem ninguém ouvir</strong>.</p>
      </PassarCelular>
    );
  }

  if (audio && aoContrario) {
    return (
      <div className="tela tela-centro" data-segredo>
        <h2>A sua frase ao contrário</h2>
        <div className="cartao cartao-som">
          <Onda audio={aoContrario} tocando={som.tocando} />
          <BotoesOuvir audio={aoContrario} som={som} />
        </div>
        <p className="sutil">Os outros vão ouvir assim. Ficou boa? Volte para a roda!</p>
        <Botao cor="fantasma" className="empurra" onClick={() => { som.calar(); setAudio(null); }}>🔄 Gravar de novo</Botao>
        <Botao cor="verde" onClick={() => { som.calar(); vibrar('confirmar'); aoGravar(escolhida, audio); }}>✅ Usar esta</Botao>
      </div>
    );
  }

  return (
    <div className="tela tela-centro" data-segredo>
      <p className="sutil">🤫 {mestre}, fale esta frase para o celular:</p>
      {inventada === null ? (
        <>
          <div className="cartao tema-pensando aparecer" key={frase}><p>“{frase}”</p></div>
          <div className="botoes-ouvir">
            <Botao cor="branco" onClick={() => { vibrar('leve'); aoTrocar(); }}>🔄 Outra</Botao>
            <Botao cor="branco" onClick={() => setInventada('')}>✍️ Inventar</Botao>
          </div>
        </>
      ) : (
        <>
          <input
            className="campo"
            value={inventada}
            onChange={(e) => setInventada(e.target.value)}
            placeholder="Uma frase curta"
            maxLength={MAX_FRASE}
            enterKeyHint="done"
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            aria-label="Sua frase"
            autoFocus
          />
          <Botao cor="branco" onClick={() => setInventada(null)}>🎲 Usar uma sorteada</Botao>
        </>
      )}
      <div className="empurra">
        {escolhida
          ? <Gravador segundos={SEGUNDOS_FRASE} rotulo="Toque e fale a frase" aoGravar={setAudio} />
          : <p className="sutil">Escreva a frase para poder gravar.</p>}
      </div>
    </div>
  );
}
