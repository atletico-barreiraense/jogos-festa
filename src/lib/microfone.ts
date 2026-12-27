// ============================================================
// 🎙️ Microfone: grava um pedacinho de som e toca de volta.
// O som fica só na memória, enquanto a brincadeira precisa dele: não é salvo nem enviado.
// O microfone só fica aberto enquanto a pessoa está gravando.
// ============================================================
import { aparelhoDeSom } from './sons';

/** Um som na memória: as "amostras" (de -1 a 1) e quantas delas cabem em 1 segundo. */
export type Audio = { amostras: Float32Array; taxa: number };

export type FalhaMicrofone = 'negado' | 'sem-microfone' | 'falhou';
export class ErroMicrofone extends Error {
  constructor(public motivo: FalhaMicrofone) { super(motivo); }
}

export type Gravacao = {
  parar: () => void;       // terminou de falar
  cancelar: () => void;    // saiu da tela: joga fora
  pronto: Promise<Audio>;  // o som gravado
};

export const temMicrofone = () =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

// O iPhone separa "tocar" de "gravar". Avisando o que vamos fazer, o som sai pelo alto-falante de baixo
// (e não pelo do ouvido), e toca mesmo com a chavinha do silencioso ligada.
type SessaoDeAudio = 'auto' | 'playback' | 'play-and-record';
function sessao(tipo: SessaoDeAudio) {
  try {
    const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (s) s.type = tipo;
  } catch { /* só o iPhone tem isso */ }
}

/** Ao sair da brincadeira: devolve o som do celular ao normal. */
export const soltarSom = () => sessao('auto');

function motivoDe(erro: unknown): FalhaMicrofone {
  const nome = (erro as DOMException)?.name;
  if (nome === 'NotAllowedError' || nome === 'SecurityError') return 'negado';
  if (nome === 'NotFoundError' || nome === 'OverconstrainedError') return 'sem-microfone';
  return 'falhou';
}

/** Abre o microfone e começa a gravar. Para sozinho depois de "maxSegundos". */
export async function gravar(maxSegundos: number, aoNivel?: (nivel: number) => void): Promise<Gravacao> {
  if (!temMicrofone()) throw new ErroMicrofone('sem-microfone');
  const som = aparelhoDeSom();
  if (!som) throw new ErroMicrofone('falhou');

  sessao('play-and-record');
  let fluxo: MediaStream;
  try {
    // Sem cancelar eco: com ele ligado, muitos celulares mudam para o "volume de ligação"
    fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
  } catch (erro) {
    sessao('playback');
    throw new ErroMicrofone(motivoDe(erro));
  }

  const fechar: (() => void)[] = [() => fluxo.getTracks().forEach((t) => t.stop()), () => sessao('playback')];
  const fecharTudo = () => { for (const f of fechar.splice(0)) f(); };
  try {
    const gravador = new MediaRecorder(fluxo);
    const partes: Blob[] = [];
    gravador.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };

    // O volume da voz, para a bolinha crescer enquanto a pessoa fala
    if (aoNivel) {
      const fonte = som.createMediaStreamSource(fluxo);
      const medidor = som.createAnalyser();
      medidor.fftSize = 1024;
      fonte.connect(medidor);
      const dados = new Uint8Array(medidor.fftSize);
      const relogio = setInterval(() => {
        medidor.getByteTimeDomainData(dados);
        let soma = 0;
        for (const d of dados) soma += ((d - 128) / 128) ** 2;
        aoNivel(Math.min(1, Math.sqrt(soma / dados.length) * 5));
      }, 60);
      fechar.push(() => { clearInterval(relogio); fonte.disconnect(); });
    }

    let cancelada = false;
    const pronto = new Promise<Audio>((ok, erro) => {
      const falhou = () => { fecharTudo(); erro(new ErroMicrofone('falhou')); };
      gravador.onerror = falhou;
      gravador.onstop = async () => {
        fecharTudo();
        if (cancelada) return; // ninguém está esperando
        try {
          const dados = await new Blob(partes, { type: gravador.mimeType }).arrayBuffer();
          const lido = await som.decodeAudioData(dados);
          ok({ amostras: lido.getChannelData(0).slice(), taxa: lido.sampleRate });
        } catch { falhou(); }
      };
    });
    pronto.catch(() => {}); // quem usa trata; evita aviso se a tela já fechou

    const parar = () => { if (gravador.state !== 'inactive') gravador.stop(); };
    const limite = setTimeout(parar, maxSegundos * 1000);
    // Entrou uma ligação ou trocou de app: para de gravar
    const saiu = () => { if (document.hidden) parar(); };
    document.addEventListener('visibilitychange', saiu);
    fechar.push(() => { clearTimeout(limite); document.removeEventListener('visibilitychange', saiu); });

    gravador.start();
    return { parar, cancelar: () => { cancelada = true; parar(); fecharTudo(); }, pronto };
  } catch {
    fecharTudo();
    throw new ErroMicrofone('falhou');
  }
}

/** Toca um som gravado. "velocidade" menor que 1 = mais devagar. Devolve como parar. */
export function tocarGravacao(audio: Audio, velocidade: number, aoTerminar: () => void): () => void {
  const som = aparelhoDeSom();
  if (!som || audio.amostras.length === 0) { aoTerminar(); return () => {}; }
  sessao('playback');
  const caixa = som.createBuffer(1, audio.amostras.length, audio.taxa);
  caixa.getChannelData(0).set(audio.amostras);
  const fonte = som.createBufferSource();
  fonte.buffer = caixa;
  fonte.playbackRate.value = velocidade;
  fonte.connect(som.destination);
  fonte.onended = () => { fonte.disconnect(); aoTerminar(); };
  fonte.start();
  return () => { try { fonte.stop(); } catch { /* já tinha parado */ } };
}
