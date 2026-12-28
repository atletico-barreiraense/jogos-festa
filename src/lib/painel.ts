// ============================================================
// 📺 Celular + TV juntos: o que o celular conta para o painel da TV.
//
// REGRA DE OURO: a TV só recebe o que está aqui, e cada tela monta à mão o que manda.
// Papéis, palavras secretas e votos nunca entram num Painel antes de serem revelados no celular.
// (Única exceção, de propósito: no Ordem das cores a turma vê a resposta e quem joga fica de costas para a TV.)
//
// Quem leva a mensagem:
//  - no app Android, o plugin SegundaTela (abre o painel na TV ligada ao celular);
//  - no navegador, um BroadcastChannel (serve para testar: abra o app em outra aba com ?tv no fim).
// ============================================================
import type { IdCor } from '../games/cores/types';

export type PessoaTv = { nome: string; emoji: string; cor: string };
export type FaixaTv = { nome: string; emoji: string; cor: string };
export type MarcaTv = 'certa' | 'errada' | 'forte' | 'apagada';
export type ItemTv = { texto: string; rotulo?: string; detalhe?: string; marca?: MarcaTv };

/** O meio da tela: o que está acontecendo agora. */
export type Painel = {
  etapa?: string;       // linha pequena no topo ("Rodada 2 de 5")
  chamada?: string;     // o que está acontecendo ("É a vez de")
  time?: FaixaTv | null;
  pessoas?: string[];   // nomes (o painel recebe junto o emoji e a cor)
  emojis?: string;      // enigma, 💥, 🥁…
  letra?: string;       // Stop
  titulo?: string;      // o texto principal
  texto?: string;
  itens?: ItemTv[];
  imagem?: string;      // desenho
  medidor?: { esquerda: string; direita: string; ponteiro?: number; alvo?: number };
  garrafas?: { ordem: IdCor[]; resposta: IdCor[] | null; rotulo: string }; // Ordem das cores (null = caixa fechada)
  festa?: boolean;      // confete
};

export type LinhaPlacar = { nome: string; pontos: string; emoji?: string; cor?: string; fora?: boolean };
export type JogoTv = { nome: string; icone: string; cor?: string };

/** Tudo o que a TV sabe. */
export type EstadoTv = {
  jogo: JogoTv | null;          // null = tela inicial
  painel: (Omit<Painel, 'pessoas'> & { pessoas?: PessoaTv[] }) | null;
  placar: LinhaPlacar[] | null;
  tempo: number | null;         // segundos que faltam
  noite: boolean;
};

const VAZIO: EstadoTv = { jogo: null, painel: null, placar: null, tempo: null, noite: false };
const CANAL = 'jogos-festa:tv';
const ESPERA = 60; // ms: junta mudanças seguidas numa mensagem só

/** A página é o painel da TV (e não o jogo)? */
export const ehPainelDaTv = (busca = typeof location === 'undefined' ? '' : location.search) => new URLSearchParams(busca).has('tv');

// ---------- Lado do celular ----------
let estado: EstadoTv = VAZIO;
let agendado = 0;
const carteiros = new Set<(dados: string) => void>();

function despachar() {
  agendado = 0;
  if (carteiros.size === 0) return;
  estado = { ...estado, noite: document.documentElement.classList.contains('modo-noite') };
  const dados = JSON.stringify(estado);
  carteiros.forEach((levar) => levar(dados));
}

/** Muda uma parte do que a TV mostra. */
export function contarParaTv(parte: Partial<EstadoTv>) {
  estado = { ...estado, ...parte };
  if (carteiros.size > 0 && !agendado) agendado = window.setTimeout(despachar, ESPERA);
}

/** Volta a TV para a tela de espera (nenhuma brincadeira aberta). */
export const limparTv = () => contarParaTv(VAZIO);

/** Liga um jeito de levar as mensagens. Ele já recebe o que está valendo. */
export function ligarCarteiro(levar: (dados: string) => void): () => void {
  carteiros.add(levar);
  contarParaTv({});
  return () => { carteiros.delete(levar); };
}

/** Navegador: responde a um painel aberto em outra aba ou janela. */
export function iniciarCanalDoNavegador() {
  if (typeof BroadcastChannel === 'undefined') return;
  const canal = new BroadcastChannel(CANAL);
  let ligado = false;
  canal.onmessage = (e) => {
    if (e.data !== 'oi') return;
    if (!ligado) { ligado = true; ligarCarteiro((dados) => canal.postMessage(dados)); }
    else contarParaTv({});
  };
  canal.postMessage('voltei'); // o app recarregou: painéis abertos se apresentam de novo
}

// ---------- Lado da TV ----------
let recebido: EstadoTv = VAZIO;
const ouvintes = new Set<() => void>();

export function receberNaTv(dados: string) {
  try {
    recebido = { ...VAZIO, ...(JSON.parse(dados) as EstadoTv) };
    ouvintes.forEach((avisar) => avisar());
  } catch { /* mensagem estranha: fica com a anterior */ }
}

export const oQueATvMostra = () => recebido;
export function ouvirTv(avisar: () => void) {
  ouvintes.add(avisar);
  return () => { ouvintes.delete(avisar); };
}

/** Prepara a página da TV para receber as mensagens (do Android ou de outra aba). */
export function iniciarPainelDaTv() {
  (window as unknown as { __painelDaTv: typeof receberNaTv }).__painelDaTv = receberNaTv; // chamado pelo SegundaTelaPlugin.java
  if (typeof BroadcastChannel === 'undefined') return;
  const canal = new BroadcastChannel(CANAL);
  canal.onmessage = (e) => {
    if (e.data === 'voltei') canal.postMessage('oi');
    else if (typeof e.data === 'string' && e.data !== 'oi') receberNaTv(e.data);
  };
  canal.postMessage('oi');
}

// ---------- Placar ----------
/** Pessoas em ordem de pontos. */
export const placarDePessoas = (jogadores: string[], pontos: Record<string, number>): LinhaPlacar[] =>
  [...jogadores].sort((a, b) => (pontos[b] ?? 0) - (pontos[a] ?? 0)).map((nome) => ({ nome, pontos: String(pontos[nome] ?? 0) }));

/** Times (ou participantes do Quiz) em ordem de pontos. */
export const placarDeTimes = (times: FaixaTv[], pontos: number[], deQuanto?: number): LinhaPlacar[] =>
  times.map((t, i) => ({ nome: t.nome, emoji: t.emoji, cor: t.cor, valor: pontos[i] ?? 0 }))
    .sort((a, b) => b.valor - a.valor)
    .map(({ valor, ...t }) => ({ ...t, pontos: deQuanto ? `${valor}/${deQuanto}` : String(valor) }));

/** Vidas, na ordem da roda. */
export const placarDeVidas = (jogadores: string[], vidas: Record<string, number>): LinhaPlacar[] =>
  jogadores.map((nome) => ({ nome, pontos: (vidas[nome] ?? 0) > 0 ? '❤️'.repeat(vidas[nome]) : '💀', fora: (vidas[nome] ?? 0) <= 0 }));

/** O fim de uma partida em times. */
export const painelDosTimes = (times: FaixaTv[], vencedores: number[]): Painel => ({
  emojis: vencedores.length ? '🏆' : '🤝',
  titulo: vencedores.length === 0 ? 'Ninguém pontuou desta vez'
    : `${vencedores.length > 1 ? 'Empate: times' : 'Venceu o time'} ${vencedores.map((i) => `${times[i].emoji} ${times[i].nome}`).join(' e ')}!`,
  festa: vencedores.length > 0,
});

/** O resultado de cada palavra no resumo da vez. */
export const SELO_TV = { acertou: '✅', pulou: '⏭️', proibida: '🚨', tempo: '⏰' };
