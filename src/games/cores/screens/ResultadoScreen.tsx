import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { usePainel } from '../../../lib/usePainel';
import Comparacao from '../Comparacao';
import { textoTempo } from '../logic';
import type { Mesa, ResultadoCores } from '../types';

type Props = { mesa: Mesa; resultado: ResultadoCores; contexto: string; ultima: boolean; aoContinuar: () => void };

export default function ResultadoScreen({ mesa, resultado, contexto, ultima, aoContinuar }: Props) {
  const { quem, acertou, certas, conferidas, segundos } = resultado;
  const resumo = acertou ? `Conferiu ${conferidas}× em ${textoTempo(segundos)}` : `${certas} de ${mesa.resposta.length} no lugar certo`;
  useEffect(() => { if (acertou) { tocar('vitoria'); vibrar('vitoria'); } }, []); // eslint-disable-line
  usePainel({
    etapa: contexto, festa: acertou, titulo: acertou ? `${quem} completou! 🎉` : '⏰ O tempo acabou!',
    garrafas: { ordem: mesa.ordem, resposta: mesa.resposta, rotulo: `📱 ${quem}` }, texto: resumo,
  });
  return (
    <div className="tela tela-centro">
      {acertou && <Confete />}
      <div className="emoji-grande aparecer">{acertou ? '🎉' : '⏰'}</div>
      <h1>{acertou ? `${quem} completou!` : 'O tempo acabou!'}</h1>
      <p>{resumo}</p>
      <div className="cartao" style={{ width: '100%' }}><Comparacao ordem={mesa.ordem} resposta={mesa.resposta} rotulo={`📱 ${quem}`} /></div>
      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{ultima ? '🏆 Ver quem venceu' : 'Próxima pessoa ➜'}</Botao>
    </div>
  );
}
