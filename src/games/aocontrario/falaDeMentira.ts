// Uma "fala" de mentira para os testes: sílabas com vogais de verdade (as frequências de cada vogal),
// feitas por conta. "voz" muda a altura e o tamanho da voz (1 = grave, 1.12 = mais aguda).
import type { Audio } from '../../lib/microfone';

const VOGAIS: Record<string, [number, number, number]> = {
  a: [750, 1250, 2500], e: [450, 1950, 2600], i: [290, 2250, 3000], o: [470, 850, 2450], u: [320, 750, 2300],
};

/** Ex.: falar('a-i-o-e'): uma sílaba por vogal; o traço é uma pausa curta. */
export function falar(texto: string, { voz = 1, ritmo = 1, volume = 0.3, taxa = 16000 } = {}): Audio {
  const partes: number[] = [];
  const silencio = (s: number) => { for (let i = 0; i < s * taxa; i++) partes.push(0); };
  silencio(0.2);
  let sorte = 7;
  const chiado = () => { sorte = (sorte * 1103515245 + 12345) % 2147483648; return sorte / 1073741824 - 1; };
  for (const letra of texto) {
    const formantes = VOGAIS[letra];
    if (!formantes) { silencio(0.05 * ritmo); continue; }
    for (let i = 0; i < 0.04 * taxa * ritmo; i++) partes.push(chiado() * volume * 0.25); // a consoante
    const total = Math.round(0.2 * taxa * ritmo);
    for (let i = 0; i < total; i++) {
      const t = i / taxa, base = 130 * voz * voz * (1 + 0.1 * Math.sin((Math.PI * i) / total));
      let x = 0;
      for (let h = 1; h * base < 4500; h++) {
        const f = h * base;
        const forca = formantes.reduce((s, alvo, k) => s + Math.exp(-(((f - alvo * voz) / (90 + 50 * k)) ** 2)) / (k + 1), 0.01);
        x += forca * Math.sin(2 * Math.PI * f * t);
      }
      partes.push(x * volume * 0.5 * Math.sin((Math.PI * i) / total));
    }
  }
  silencio(0.2);
  return { taxa, amostras: Float32Array.from(partes) };
}
