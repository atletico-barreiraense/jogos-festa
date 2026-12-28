import Garrafa from './Garrafa';
import { contarCertas, corDe } from './logic';
import type { IdCor } from './types';

type Props = { ordem: IdCor[]; resposta: IdCor[] | null; rotulo?: string };

/** As duas fileiras, uma em cima da outra: a de quem joga e a resposta (ou a caixa fechada). Usada na TV e no resultado. */
export default function Comparacao({ ordem, resposta, rotulo = 'Quem está jogando' }: Props) {
  const colunas = { gridTemplateColumns: `repeat(${ordem.length}, 1fr)` };
  return (
    <div className="comparacao" style={{ ['--garrafas' as string]: ordem.length }}>
      <p className="comparacao-rotulo">{rotulo}</p>
      <div className="fileira" style={colunas} role="img" aria-label={`Ordem de agora: ${ordem.map((c) => corDe(c).nome).join(', ')}`}>
        {ordem.map((c, i) => (
          <span key={i} className={resposta && resposta[i] === c ? 'certa' : ''} data-cor={c}>
            <span key={c} className="garrafa-chegou"><Garrafa cor={c} /></span>
          </span>
        ))}
      </div>
      <div className="fileira marcas-fileira" style={colunas} aria-hidden="true">
        {ordem.map((c, i) => <span key={i}>{resposta && resposta[i] === c ? '✅' : ''}</span>)}
      </div>
      <div className="fileira caixa" style={colunas} role="img" aria-label={resposta ? `Resposta: ${resposta.map((c) => corDe(c).nome).join(', ')}` : 'Resposta escondida'}>
        {ordem.map((_, i) => <span key={i}><Garrafa cor={resposta ? resposta[i] : null} /></span>)}
      </div>
      <p className="comparacao-rotulo">{resposta ? `🎯 Resposta · ${contarCertas(ordem, resposta)} de ${ordem.length} no lugar` : '🔒 Resposta escondida'}</p>
    </div>
  );
}
