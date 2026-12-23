import PassarCelular from '../../../components/PassarCelular';
import { useNaTv } from '../../../components/AbrirJogo';
import PlacarTimes from '../../../components/PlacarTimes';
import { pontosDosTimes, type Time } from '../../../lib/times';
import type { Jeito } from '../types';

type Props = {
  jeito: Jeito;
  times: Time[] | null;        // null = cada um por si
  time: Time | null;           // o time da vez
  jogadores: string[];
  totais: Record<string, number>;
  ator: string;                // na testa: quem adivinha; na mão: quem explica
  fiscal: string | null;
  rodada: number;
  totalRodadas: number;
  aoComecar: () => void;
};

// Antes de cada vez: de quem é e o que fazer com o celular.
export default function VezScreen({ jeito, times, time, jogadores, totais, ator, fiscal, rodada, totalRodadas, aoComecar }: Props) {
  const naTv = useNaTv();
  const temPontos = Object.values(totais).some((t) => t !== 0);
  return (
    <PassarCelular
      nome={ator}
      contexto={`Rodada ${rodada} de ${totalRodadas}`}
      antes={times && time && <>
        <PlacarTimes times={times} pontos={pontosDosTimes(times, totais)} />
        <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>
      </>}
      titulo={jeito === 'testa' ? '🙈 Quem adivinha:' : '🗣️ Quem explica:'}
      dica={!times && temPontos ? `Placar: ${jogadores.map((j) => `${j} ${totais[j] ?? 0}`).join(' · ')}` : null}
      textoBotao={`${jeito === 'testa' ? '🙈' : '🗣️'} Sou ${ator}, vamos lá!`}
      aoConfirmar={aoComecar}
    >
      <div className="cartao" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {jeito === 'testa' ? <>
          {naTv
            ? <p>🙈 Fique <strong>de costas para a tela</strong>, sem olhar.</p>
            : <p>🙈 Coloque o celular <strong>na testa, deitado de lado</strong>, sem olhar a tela.</p>}
          <p>🗣️ {time ? <>O <strong>Time {time.emoji} {time.nome}</strong> explica</> : <>Os <strong>amigos</strong> explicam</>} sem dizer as 🚫 proibidas.</p>
          {naTv
            ? <p>✅ Quem explica marca <strong>Acertou</strong> ou <strong>Pular</strong>: com o toque, o mouse ou as setas → e ←.</p>
            : <p>⬇️ <strong>Abaixe a cabeça</strong> quando acertar. ⬆️ <strong>Levante</strong> para pular.</p>}
          <p>🚨 Alguém falou uma proibida? {time ? 'O outro time toca' : 'Qualquer amigo toca'} em <strong>Falou!</strong></p>
        </> : <>
          {naTv
            ? <p>✋ Só você{fiscal && ' e o fiscal'} olha{fiscal && 'm'} a tela. <strong>O resto fica de costas!</strong></p>
            : <p>✋ Segure o celular <strong>virado só para você</strong> e explique a palavra.</p>}
          <p>👉 Acertaram? <strong>Arraste a carta para a direita.</strong></p>
          <p>👈 Muito difícil? <strong>Arraste para a esquerda.</strong></p>
          {fiscal
            ? <p>🚨 Fiscal: <strong className="fiscal">{fiscal}</strong> olha a tela junto.</p>
            : <p>🚨 Escapou uma proibida? Toque em <strong>Falei uma proibida</strong>.</p>}
        </>}
      </div>
    </PassarCelular>
  );
}
