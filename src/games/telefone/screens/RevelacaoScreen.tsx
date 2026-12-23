import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import type { Corrente } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  corrente: Corrente;
  rodada: number;
  totalRodadas: number;
  aoContinuar: () => void;
};

// A revelação: a corrente aparece passo a passo, do começo ao fim.
export default function RevelacaoScreen({ corrente, rodada, totalRodadas, aoContinuar }: Props) {
  const [mostrando, setMostrando] = useState(1);
  const fim = useRef<HTMLDivElement>(null);
  const passos = corrente.passos;
  const acabou = mostrando >= passos.length;

  useEffect(() => {
    tocar(acabou ? 'vitoria' : 'revelar');
    vibrar(acabou ? 'vitoria' : 'toque');
    // Leva a tela até o passo novo
    fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [mostrando]); // eslint-disable-line

  const passo = passos[mostrando - 1];
  usePainel({
    etapa: `🎬 ${totalRodadas > 1 ? `Corrente ${rodada + 1} · ` : ''}${mostrando} de ${passos.length}`,
    chamada: `${passo.autor} ${passo.tipo === 'desenho' ? 'desenhou' : mostrando === 1 ? 'escreveu' : 'achou que era'}`,
    ...(passo.tipo === 'desenho' ? { imagem: passo.conteudo } : { titulo: `“${passo.conteudo}”` }),
    texto: acabou && passos.length > 1 ? `Começou como “${passos[0].conteudo}” 😂` : undefined,
    festa: acabou,
  });

  return (
    <div className="tela">
      {acabou && <Confete quantidade={60} />}
      <h2 style={{ textAlign: 'center' }}>🎬 {totalRodadas > 1 ? `Corrente ${rodada + 1}` : 'A corrente'}</h2>
      <p className="sutil" style={{ textAlign: 'center' }}>Mostre a tela para todo mundo!</p>

      <div className="corrente">
        {passos.slice(0, mostrando).map((p, i) => (
          <div key={i} className={`item-corrente aparecer ${p.tipo}`}>
            <div className="item-autor">
              <Avatar nome={p.autor} tamanho={30} />
              <span><strong>{p.autor}</strong> {p.tipo === 'desenho' ? 'desenhou' : i === 0 ? 'escreveu' : 'achou que era'}</span>
            </div>
            {p.tipo === 'desenho'
              ? <img className="desenho-img" src={p.conteudo} alt={`Desenho de ${p.autor}`} />
              : <p className="item-frase">“{p.conteudo}”</p>}
          </div>
        ))}
      </div>

      <div ref={fim} className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {acabou && (
          <p className="cartao" style={{ textAlign: 'center' }}>
            Começou como <strong>“{passos[0].conteudo}”</strong>
            {passos[passos.length - 1].tipo === 'frase' && <> e terminou como <strong>“{passos[passos.length - 1].conteudo}”</strong></>}! 😂
          </p>
        )}
        {acabou ? (
          <Botao cor="verde" onClick={aoContinuar}>{rodada + 1 < totalRodadas ? '➡️ Próxima corrente' : '🏁 Terminar'}</Botao>
        ) : (
          <Botao onClick={() => setMostrando(mostrando + 1)}>👀 Ver o próximo ({mostrando + 1} de {passos.length})</Botao>
        )}
      </div>
    </div>
  );
}
