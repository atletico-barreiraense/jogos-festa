import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Timer from '../../../components/Timer';
import { tocar, vibrar } from '../../../lib/sons';
import type { Carta, Tipo } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  rodada: number;
  totalRodadas: number;
  jogadores: string[];
  escolhido: string;            // quem a garrafa vai apontar (já sorteado)
  obrigadoDesafio: boolean;     // escolheu verdade 2 vezes seguidas
  pausado: boolean;
  sortear: (tipo: Tipo) => Carta;
  aoTerminar: (tipo: Tipo, cumpriu: boolean) => void;
};

type Etapa = 'girar' | 'girando' | 'escolher' | 'carta';
const TEMPO_GIRO = 2600;

// Um turno: girar a garrafa -> escolher verdade ou desafio -> carta -> cumpriu ou arregou.
export default function TurnoScreen({ rodada, totalRodadas, jogadores, escolhido, obrigadoDesafio, pausado, sortear, aoTerminar }: Props) {
  const [etapa, setEtapa] = useState<Etapa>('girar');
  const [giro, setGiro] = useState(0);
  const [carta, setCarta] = useState<Carta | null>(null);
  const [cronometro, setCronometro] = useState(false);

  // Ângulo de cada jogador na roda (0° = em cima)
  const angulo = (i: number) => (360 / jogadores.length) * i;

  function girar() {
    const alvo = angulo(jogadores.indexOf(escolhido));
    setGiro(360 * 5 + alvo); // 5 voltas e para no escolhido
    setEtapa('girando');
    tocar('suspense');
    vibrar('suspense');
  }

  useEffect(() => {
    if (etapa !== 'girando') return;
    const id = setTimeout(() => {
      tocar('revelar');
      vibrar('passar');
      setEtapa('escolher');
    }, TEMPO_GIRO);
    return () => clearTimeout(id);
  }, [etapa]);

  function escolher(tipo: Tipo) {
    setCarta(sortear(tipo));
    setEtapa('carta');
    tocar('revelar');
  }

  const rodadaTv = `Rodada ${rodada} de ${totalRodadas}`;
  usePainel(
    etapa === 'girar' ? { etapa: rodadaTv, emojis: '🍾', titulo: 'Quem a garrafa vai escolher?' }
      : etapa === 'girando' ? { etapa: rodadaTv, emojis: '🍾', titulo: 'Girando…' }
        : etapa === 'escolher' ? { etapa: rodadaTv, pessoas: [escolhido], titulo: 'Verdade ou desafio?', texto: obrigadoDesafio ? '🎯 Já foram 2 verdades seguidas: agora é desafio!' : undefined }
          : carta && { etapa: rodadaTv, chamada: `${carta.tipo === 'verdade' ? '🗣️ Verdade' : '🎯 Desafio'} para ${escolhido}`, titulo: carta.texto },
  );

  // ---------- A garrafa ----------
  if (etapa === 'girar' || etapa === 'girando') {
    return (
      <div className="tela tela-centro">
        <p className="sutil">Rodada {rodada} de {totalRodadas}</p>
        <div className="roda">
          {jogadores.map((j, i) => (
            <div
              key={j}
              className={`roda-jogador ${etapa === 'girando' ? '' : ''}`}
              style={{ transform: `rotate(${angulo(i)}deg) translateY(calc(var(--raio-roda) * -1)) rotate(${-angulo(i)}deg)` }}
            >
              <Avatar nome={j} tamanho={44} />
              <small>{j}</small>
            </div>
          ))}
          <div className="garrafa" style={{ transform: `rotate(${giro}deg)`, transition: etapa === 'girando' ? `transform ${TEMPO_GIRO}ms cubic-bezier(.15,.6,.2,1)` : 'none' }}>
            {/* Garrafa desenhada (o emoji 🍾 muda de celular para celular; esta aponta sempre para cima) */}
            <span className="garrafa-desenho" aria-hidden>
              <span className="garrafa-gargalo" />
              <span className="garrafa-corpo"><span className="garrafa-rotulo" /></span>
            </span>
          </div>
        </div>
        <button className="botao-passar empurra" onClick={girar} disabled={etapa === 'girando'} data-sem-som>
          {etapa === 'girando' ? 'Girando…' : '🍾 Girar a garrafa'}
        </button>
      </div>
    );
  }

  // ---------- Verdade ou desafio? ----------
  if (etapa === 'escolher') {
    return (
      <div className="tela tela-centro">
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Avatar nome={escolhido} tamanho={96} />
          <p className="gigante">{escolhido}</p>
        </div>
        <p style={{ fontSize: '1.4rem' }}>Verdade ou desafio?</p>
        {obrigadoDesafio && <p className="aviso">🎯 Já foram 2 verdades seguidas: agora é desafio!</p>}
        <div className="escolhas empurra" style={{ width: '100%' }}>
          <button className="escolha escolha-verdade" disabled={obrigadoDesafio} onClick={() => escolher('verdade')} style={obrigadoDesafio ? { opacity: 0.4 } : undefined}>
            <span className="escolha-icone">🗣️</span>
            <strong style={{ fontSize: '1.4rem' }}>Verdade</strong>
          </button>
          <button className="escolha escolha-desafio" onClick={() => escolher('desafio')}>
            <span className="escolha-icone">🎯</span>
            <strong style={{ fontSize: '1.4rem' }}>Desafio</strong>
          </button>
        </div>
      </div>
    );
  }

  // ---------- A carta ----------
  return (
    <div className="tela tela-centro">
      <div className="nome-avatar" style={{ justifyContent: 'center' }}>
        <Avatar nome={escolhido} tamanho={40} /> <strong style={{ fontSize: '1.3rem' }}>{escolhido}</strong>
      </div>
      {carta && (
        <div className={`carta-vd aparecer ${carta.tipo}`}>
          <p className="carta-vd-tipo">{carta.tipo === 'verdade' ? '🗣️ Verdade' : '🎯 Desafio'}</p>
          <p className="carta-vd-texto">{carta.texto}</p>
        </div>
      )}
      {carta?.segundos && (
        cronometro ? (
          <Timer segundos={carta.segundos} pausadoDeFora={pausado} />
        ) : (
          <button className="opcao" style={{ flex: 'none' }} onClick={() => setCronometro(true)}>⏱️ Iniciar cronômetro ({carta.segundos} s)</button>
        )
      )}
      <div className="linha-botoes empurra" style={{ width: '100%' }}>
        <Botao cor="vermelho" data-sem-som onClick={() => { tocar('derrota'); vibrar('errou'); aoTerminar(carta!.tipo, false); }}>🐔 Arregou</Botao>
        <Botao cor="verde" data-sem-som onClick={() => { tocar('acerto'); vibrar('confirmar'); aoTerminar(carta!.tipo, true); }}>✅ Cumpriu</Botao>
      </div>
    </div>
  );
}
