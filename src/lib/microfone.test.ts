import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Um aparelho de som e um microfone de mentira, só para conferir quem pode tocar e quando
class Fonte { buffer = null; playbackRate = { value: 1 }; onended: (() => void) | null = null; tocou = false; connect() {} disconnect() {} start() { this.tocou = true; } stop() { this.onended?.(); } }
let fontes: Fonte[];
class Gravador { state = 'inactive'; mimeType = ''; ondataavailable = null; onerror = null; onstop: (() => void) | null = null; start() { this.state = 'recording'; } stop() { this.state = 'inactive'; this.onstop?.(); } }
const som = { amostras: new Float32Array(100), taxa: 16000 };

beforeEach(() => {
  vi.resetModules();
  fontes = [];
  vi.stubGlobal('AudioContext', class {
    state = 'running'; destination = {};
    createBuffer() { return { getChannelData: () => new Float32Array(100) }; }
    createBufferSource() { const f = new Fonte(); fontes.push(f); return f; }
  });
  vi.stubGlobal('MediaRecorder', Gravador);
  vi.stubGlobal('document', { hidden: false, addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } });
});
afterEach(() => vi.unstubAllGlobals());

describe('microfone', () => {
  it('gravando, nenhum som toca; ao parar, volta a tocar', async () => {
    const { gravar, tocarGravacao } = await import('./microfone');
    const terminou = vi.fn();
    tocarGravacao(som, 1, terminou);
    expect(fontes[0].tocou).toBe(true);

    const abrindo = gravar(5);
    expect(terminou, 'começar a gravar cala o que estava tocando').toHaveBeenCalledOnce();
    tocarGravacao(som, 1, () => {});
    const g = await abrindo;
    tocarGravacao(som, 0.65, () => {});
    expect(fontes, 'nem abrindo o microfone, nem gravando').toHaveLength(1);

    g.cancelar();
    tocarGravacao(som, 1, () => {});
    expect(fontes).toHaveLength(2);
  });
  it('sem permissão, avisa o motivo e não deixa o som travado', async () => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', 'NotAllowedError'); };
    const { gravar, tocarGravacao } = await import('./microfone');
    await expect(gravar(5)).rejects.toMatchObject({ motivo: 'negado' });
    tocarGravacao(som, 1, () => {});
    expect(fontes[0].tocou).toBe(true);
  });
});
