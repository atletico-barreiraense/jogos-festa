import { useEffect, useMemo, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import QuadroDesenho, { imagemDosTracos, type QuadroDesenhoRef, type Traco } from '../../../components/QuadroDesenho';
import { tocar, vibrar } from '../../../lib/sons';
import { corNoDesenho, VOLTAS_DESENHO } from '../logic';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  ordem: string[];         // quem desenha, na ordem da roda
  aoVotar: () => void;
};

// 🎨 Um desenho só, feito por todos: na sua vez, um traço na sua cor. O impostor desenha sem saber a palavra!
export default function DesenhoScreen({ ordem, aoVotar }: Props) {
  const [tracos, setTracos] = useState<Traco[]>([]);
  const [vez, setVez] = useState(0);          // conta as vezes de todas as voltas
  const [voltas, setVoltas] = useState(VOLTAS_DESENHO);
  const [meus, setMeus] = useState(0);
  const quadro = useRef<QuadroDesenhoRef>(null);
  const total = ordem.length * voltas;
  const acabou = vez >= total;

  useEffect(() => { vibrar(acabou ? 'alerta' : 'passar'); }, [vez, acabou]);

  const imagem = useMemo(() => (acabou ? imagemDosTracos(tracos) : ''), [acabou, tracos]);
  usePainel(acabou
    ? { chamada: '🎨 O desenho da turma', imagem, texto: 'Quem fez um traço estranho? 🤔' }
    : {
      etapa: `🎨 Volta ${Math.floor(vez / ordem.length) + 1} de ${voltas}`, chamada: 'Desenha agora', pessoas: [ordem[vez % ordem.length]],
      texto: 'Um traço só, sem letras!',
    });

  if (acabou) {
    return (
      <div className="tela" key="fim">
        <h2 style={{ textAlign: 'center' }}>🎨 O desenho da turma</h2>
        <img className="desenho-img aparecer" src={imagem} alt="Desenho feito por todos" />
        <div className="legenda-desenho">
          {ordem.map((n) => (
            <span key={n} className="legenda-item">
              <i style={{ background: corNoDesenho(ordem, n) }} /> {n}
            </span>
          ))}
        </div>
        <p className="sutil" style={{ textAlign: 'center' }}>Quem fez um traço estranho? 🤔</p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Botao cor="verde" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
          <Botao onClick={() => { setVoltas(voltas + 1); tocar('revelar'); }}>🔁 Mais uma volta</Botao>
        </div>
      </div>
    );
  }

  const quem = ordem[vez % ordem.length];
  const volta = Math.floor(vez / ordem.length) + 1;
  const proximo = vez + 1 < total ? ordem[(vez + 1) % ordem.length] : null;

  function passar() {
    if (!quadro.current) return;
    vibrar('confirmar');
    setTracos([...quadro.current.tracos()]);
    setMeus(0);
    setVez(vez + 1);
  }

  return (
    <div className="tela" key={`vez-${vez}`}>
      <p className="sutil" style={{ textAlign: 'center' }}>🎨 Volta {volta} de {voltas} · vez {(vez % ordem.length) + 1} de {ordem.length}</p>
      <div className="vez-desenho aparecer">
        <Avatar nome={quem} tamanho={44} />
        <strong>{quem}</strong>
        <i style={{ background: corNoDesenho(ordem, quem) }} aria-label="Cor de quem desenha" />
      </div>
      <p className="cartao" style={{ textAlign: 'center' }}>Faça <strong>um traço</strong> do desenho da palavra secreta. Sem letras!</p>
      <QuadroDesenho ref={quadro} turno={{ iniciais: tracos, cor: corNoDesenho(ordem, quem), limite: 1 }} aoMudar={setMeus} />
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" disabled={meus === 0} onClick={passar} data-sem-som>
          {proximo ? `Pronto, passar para ${proximo} ▶` : 'Terminar o desenho ✔'}
        </Botao>
        <Botao cor="fantasma" onClick={aoVotar}>🗳️ Pular para a votação</Botao>
      </div>
    </div>
  );
}
