import { useEffect, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import type { Audio } from '../../../lib/microfone';
import { TENTATIVAS } from '../logic';
import { BotoesOuvir, Gravador, Onda, useTocador } from '../Som';

type Props = { quem: string; indice: number; total: number; aoContrario: Audio; aoImitar: (gravado: Audio | null) => void };

// A vez de imitar: ouve quantas vezes quiser e grava. O resultado desvirado só aparece no fim da rodada.
export default function ImitarScreen({ quem, indice, total, aoContrario, aoImitar }: Props) {
  const [vendo, setVendo] = useState(false);
  const [gravado, setGravado] = useState<Audio | null>(null);
  const [usadas, setUsadas] = useState(0);
  const [gravando, setGravando] = useState(false); // gravando, não dá para tocar a frase (o microfone pegaria o som dela)
  const som = useTocador();
  // Um pouco mais que a frase, para dar tempo de respirar
  const segundos = Math.ceil((aoContrario.amostras.length / aoContrario.taxa) * 1.5 + 1.5);

  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    return (
      <PassarCelular
        nome={quem}
        contexto={<>Imitação {indice + 1} de {total}</>}
        textoBotao={`Sou ${quem}, imitar`}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
        dica="Pode ouvir quantas vezes quiser 👂"
      />
    );
  }

  return (
    <div className="tela tela-centro">
      <h2>{gravado ? 'Ficou parecido?' : `${quem}, imite este som!`}</h2>
      <div className="cartao cartao-som">
        <span className="rotulo">👂 A frase ao contrário</span>
        <Onda audio={aoContrario} tocando={som.tocando} />
        <BotoesOuvir audio={aoContrario} som={som} travado={gravando} />
      </div>
      {gravado ? (
        <>
          <div className="cartao cartao-som aparecer">
            <span className="rotulo">🦜 A sua imitação</span>
            <Onda audio={gravado} tocando={som.tocando} />
            <BotoesOuvir audio={gravado} som={som} texto="Ouvir a minha" />
          </div>
          {usadas < TENTATIVAS
            ? <Botao cor="fantasma" className="empurra" onClick={() => { som.calar(); setGravado(null); }}>🔄 Gravar de novo (mais {TENTATIVAS - usadas})</Botao>
            : <p className="sutil empurra">Essa foi a última tentativa.</p>}
          <Botao cor="verde" onClick={() => { som.calar(); aoImitar(gravado); }}>✅ Pronto</Botao>
        </>
      ) : (
        <div className="empurra" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div onClickCapture={som.calar}>
            <Gravador segundos={segundos} rotulo="Toque e imite o som" aoOcupar={setGravando} aoGravar={(a) => { setGravado(a); setUsadas(usadas + 1); }} />
          </div>
          {usadas === 0 && <Botao cor="fantasma" disabled={gravando} onClick={() => { som.calar(); aoImitar(null); }}>🙈 Não quero imitar</Botao>}
        </div>
      )}
    </div>
  );
}
