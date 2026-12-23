import { useEffect, useState } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { Resposta } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  detetive: string;
  pergunta: string;
  respostas: Resposta[];   // já embaralhadas
  aoTerminar: (palpites: string[]) => void;
};

// O detetive lê cada resposta e escolhe quem escreveu (cada pessoa só pode ser escolhida uma vez).
export default function DetetiveScreen({ detetive, pergunta, respostas, aoTerminar }: Props) {
  const [vendo, setVendo] = useState(false);
  const [palpites, setPalpites] = useState<string[]>([]);
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const atual = palpites.length;
  const suspeitos = respostas.map((r) => r.autor).sort((a, b) => a.localeCompare(b));

  useEffect(() => { vibrar('passar'); }, []);

  usePainel(vendo ? {
    etapa: `🕵️ ${detetive} investiga · ${atual + 1} de ${respostas.length}`, chamada: pergunta,
    titulo: `“${respostas[atual].texto}”`, texto: 'Quem disse isso? Cara de paisagem! 😐',
  } : null);

  if (!vendo) {
    return (
      <PassarCelular
        nome={detetive}
        titulo="🕵️ Hora do detetive!"
        contexto="Todas as respostas foram escritas"
        textoBotao={`Sou ${detetive}, investigar`}
        aoConfirmar={() => { tocar('suspense'); setVendo(true); }}
        dica="Leia cada resposta em voz alta. Quem escreveu: cara de paisagem! 😐"
      />
    );
  }

  function confirmar() {
    if (!escolhido) return;
    vibrar('confirmar');
    const novos = [...palpites, escolhido];
    setEscolhido(null);
    if (novos.length >= respostas.length) aoTerminar(novos);
    else setPalpites(novos);
  }

  function voltar() {
    setEscolhido(palpites[palpites.length - 1]);
    setPalpites(palpites.slice(0, -1));
    vibrar('leve');
  }

  return (
    <div className="tela">
      <p className="sutil" style={{ textAlign: 'center' }}>🕵️ {detetive} investiga · resposta {atual + 1} de {respostas.length}</p>
      <p className="sutil" style={{ textAlign: 'center' }}>{pergunta}</p>
      <p className="item-frase aparecer" key={atual}>“{respostas[atual].texto}”</p>
      <p style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.1rem' }}>Quem disse isso?</p>
      <div className="grade-jogadores">
        {suspeitos.map((n) => {
          const jaUsado = palpites.includes(n);
          return (
            <button
              key={n}
              className={`opcao ${escolhido === n ? 'ativa' : ''}`}
              disabled={jaUsado}
              style={jaUsado ? { opacity: 0.4 } : undefined}
              onClick={() => { setEscolhido(n); vibrar('leve'); }}
            >
              <Avatar nome={n} tamanho={44} />
              <span>{n}</span>
            </button>
          );
        })}
      </div>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Botao cor="verde" disabled={!escolhido} onClick={confirmar} data-sem-som>
          {atual + 1 < respostas.length ? '✅ Próxima resposta' : '🔍 Revelar'}
        </Botao>
        {atual > 0 && <Botao cor="fantasma" onClick={voltar}>↩️ Mudar a anterior</Botao>}
      </div>
    </div>
  );
}
