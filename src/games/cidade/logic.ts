// ============================================================
// Regras do Cidade dorme (sem nada de tela: fácil de testar).
// ============================================================
import { embaralhar, sortearUm } from '../../lib/sorteio';
import type { AcoesNoite, ConfigCidade, Papel, PapelEspecial, Partida, PlacarCidade, ResultadoNoite, Saida, Time, Vencedor } from './types';

export const MIN_JOGADORES_CIDADE = 5;
/** Opção especial da votação: ninguém sai hoje. */
export const NINGUEM_SAI = '__ninguem__';

export const CONFIG_PADRAO_CIDADE: ConfigCidade = {
  lobisomens: 0,
  vidente: true,
  anjo: true,
  pavio: false,
  cupido: false,
  cumplice: false,
  coringa: false,
  fantasmas: false,
  acontecimentos: false,
  revelarPapel: true,
  tempoConversa: 180,
  votacao: 'aberta',
};

export const PAPEIS: Record<Papel, { icone: string; nome: string; time: Time }> = {
  lobisomem: { icone: '🐺', nome: 'Lobisomem', time: 'lobisomens' },
  vidente: { icone: '🔮', nome: 'Vidente', time: 'cidade' },
  anjo: { icone: '😇', nome: 'Anjo da guarda', time: 'cidade' },
  pavio: { icone: '🧨', nome: 'Pavio curto', time: 'cidade' },
  cupido: { icone: '💘', nome: 'Cupido', time: 'cidade' },
  cumplice: { icone: '🎭', nome: 'Cúmplice', time: 'lobisomens' },
  coringa: { icone: '🃏', nome: 'Coringa', time: 'coringa' },
  aldeia: { icone: '🏡', nome: 'Aldeia', time: 'cidade' },
};

/** Os papéis que dá para ligar e desligar, com a explicação curta. */
export const ESPECIAIS: { id: PapelEspecial; descricao: string }[] = [
  { id: 'vidente', descricao: 'À noite, descobre se alguém é lobisomem.' },
  { id: 'anjo', descricao: 'À noite, protege alguém do ataque.' },
  { id: 'pavio', descricao: 'À noite, marca alguém. Se sair da cidade, leva essa pessoa junto!' },
  { id: 'cupido', descricao: 'Na primeira noite, forma par com alguém. Se um sai, o outro vai junto.' },
  { id: 'cumplice', descricao: 'Ajuda os lobisomens em segredo, mas não sabe quem eles são.' },
  { id: 'coringa', descricao: 'Joga por conta própria: vence se a cidade votar para tirar o Coringa.' },
];

export const SEM_ACOES: AcoesNoite = { ataques: {}, protegido: null, visao: null, suspeitas: {}, busca: null, marca: null, par: null, sussurros: {} };

/** Os jeitos prontos de montar a cidade. "maluca" liga mais papéis conforme o tamanho do grupo. */
export function montagem(tipo: 'classica' | 'maluca', total: number): Partial<ConfigCidade> {
  const maluca = tipo === 'maluca';
  return {
    vidente: true, anjo: true, pavio: maluca, coringa: maluca && total >= 7, cupido: maluca && total >= 8, cumplice: maluca && total >= 9,
    fantasmas: maluca, acontecimentos: maluca,
  };
}

/** Quantos lobisomens combinam com o tamanho do grupo. */
export function lobisomensSugeridos(total: number): number {
  return total <= 6 ? 1 : total <= 10 ? 2 : 3;
}

/** O máximo de lobisomens: sempre menos que o resto da cidade (e no máximo 3). */
export function maxLobisomens(total: number): number {
  return Math.max(1, Math.min(3, Math.floor((total - 1) / 2)));
}

export function quantosLobisomens(config: ConfigCidade, total: number): number {
  return config.lobisomens > 0 ? Math.min(config.lobisomens, maxLobisomens(total)) : lobisomensSugeridos(total);
}

/** Quantos papéis especiais cabem (sobra sempre pelo menos 1 pessoa na aldeia). */
export const vagasEspeciais = (config: ConfigCidade, total: number) => Math.max(0, total - quantosLobisomens(config, total) - 1);
export const especiaisLigados = (config: ConfigCidade): PapelEspecial[] => ESPECIAIS.map((e) => e.id).filter((id) => config[id]);

/** Sorteia os papéis e monta a partida. Ligaram mais papéis do que cabem? A sorte decide quais entram. */
export function novaPartida(jogadores: string[], config: ConfigCidade): Partida {
  const ordem = embaralhar(jogadores);
  const papeis: Record<string, Papel> = {};
  let i = 0;
  for (let k = quantosLobisomens(config, jogadores.length); k > 0; k--) papeis[ordem[i++]] = 'lobisomem';
  for (const papel of embaralhar(especiaisLigados(config)).slice(0, vagasEspeciais(config, jogadores.length))) papeis[ordem[i++]] = papel;
  for (; i < ordem.length; i++) papeis[ordem[i]] = 'aldeia';
  return {
    jogadores: [...jogadores], papeis, vivos: [...jogadores], dia: 1, ultimoProtegido: null, visoes: [], buscas: [],
    par: null, marca: null, acontecimento: null, acontecimentosUsados: [], historia: [], saidas: [],
  };
}

export const ehLobisomem = (p: Partida, nome: string) => p.papeis[nome] === 'lobisomem';
export const lobisomensVivos = (p: Partida) => p.vivos.filter((n) => ehLobisomem(p, n));

/** Com quem a pessoa forma par (ou null). */
export function parDe(p: Partida, nome: string): string | null {
  if (!p.par?.includes(nome)) return null;
  return p.par[0] === nome ? p.par[1] : p.par[0];
}

/** Quem pega o celular à noite: os vivos e, se a opção estiver ligada, os fantasmas no fim. */
export const ordemDaNoite = (p: Partida, fantasmas: boolean) => (fantasmas ? [...p.vivos, ...p.saidas.map((s) => s.nome)] : p.vivos);

/** Quem aparece na tela de escolha à noite: todos menos a própria pessoa (a mesma lista para todos os papéis). */
export function pessoasNaNoite(p: Partida, quem: string): string[] {
  return p.vivos.filter((n) => n !== quem);
}

/** Em quem cada papel pode tocar à noite (os outros aparecem apagados). */
export function alvosPossiveis(p: Partida, quem: string): string[] {
  const outros = pessoasNaNoite(p, quem);
  switch (p.papeis[quem]) {
    case 'lobisomem': return outros.filter((n) => !ehLobisomem(p, n));           // não ataca parceiros
    case 'anjo': return outros.filter((n) => n !== p.ultimoProtegido);           // não repete a noite anterior
    default: return outros;
  }
}

/** Conta votos e devolve os mais votados (empatados juntos). */
function maisVotados(votos: string[]): { nomes: string[]; votos: number } {
  const contagem = new Map<string, number>();
  for (const v of votos) contagem.set(v, (contagem.get(v) ?? 0) + 1);
  const max = Math.max(0, ...contagem.values());
  return { nomes: [...contagem].filter(([, n]) => n === max && max > 0).map(([nome]) => nome), votos: max };
}

/** Alguém sai da cidade. O par vai junto, e o Pavio curto leva quem marcou (um pode puxar o outro). */
function tirarDaCidade(p: Partida, nome: string, como: Saida['como'], marca: string | null): Partida {
  if (!p.vivos.includes(nome)) return p;
  let depois: Partida = {
    ...p,
    vivos: p.vivos.filter((n) => n !== nome),
    saidas: [...p.saidas, { nome, papel: p.papeis[nome], como, dia: p.dia }],
  };
  const par = parDe(p, nome);
  if (par) depois = tirarDaCidade(depois, par, 'par', marca);
  if (p.papeis[nome] === 'pavio' && marca) depois = tirarDaCidade(depois, marca, 'pavio', marca);
  return depois;
}

/** Resolve a noite: quem foi atacado, se o anjo salvou, e atualiza a partida. */
export function resolverNoite(
  p: Partida,
  acoes: AcoesNoite,
  sortear: <T>(lista: readonly T[]) => T = sortearUm,
): { partida: Partida; resultado: ResultadoNoite } {
  // Lobisomens empataram na escolha? A sorte decide entre os mais votados.
  const { nomes } = maisVotados(Object.values(acoes.ataques));
  const atacado = nomes.length ? sortear(nomes) : null;
  const salvo = atacado !== null && acoes.protegido === atacado;
  const morre = atacado !== null && !salvo;

  const olhar = (alvo: string | null, antes: Partida['visoes']) =>
    (alvo ? [...antes, { alvo, ehLobisomem: ehLobisomem(p, alvo), dia: p.dia }] : antes);
  const suspeita = maisVotados(Object.values(acoes.suspeitas));
  const maisSuspeito = suspeita.nomes.length === 1 && suspeita.votos >= 2 ? { nome: suspeita.nomes[0], votos: suspeita.votos } : null;

  // O par formado nesta noite só passa a valer de manhã: por isso ele entra depois das saídas
  const saiu = morre ? tirarDaCidade(p, atacado, 'ataque', acoes.marca) : p;
  const partida: Partida = {
    ...saiu,
    ultimoProtegido: acoes.protegido,
    visoes: olhar(acoes.visao, p.visoes),
    buscas: olhar(acoes.busca, p.buscas),
    par: p.par ?? acoes.par,
    marca: acoes.marca,
    historia: [...p.historia, { dia: p.dia, atacado, salvo, acoes }],
  };

  // 👻 Os fantasmas sussurram dois nomes: o mais escolhido por eles e outro qualquer, misturados
  const vistos = maisVotados(Object.values(acoes.sussurros).filter((n) => partida.vivos.includes(n))).nomes;
  const suspeito = vistos.length ? sortear(vistos) : null;
  const outros = partida.vivos.filter((n) => n !== suspeito);
  const sussurro = suspeito && outros.length >= 2 ? (embaralhar([suspeito, sortear(outros)]) as [string, string]) : null;

  return { partida, resultado: { atacado, salvo, maisSuspeito, saidas: partida.saidas.slice(p.saidas.length), sussurro } };
}

/** Apura a votação do dia. Empate (ou "ninguém sai" mais votado) = ninguém sai. */
export function apurarVotos(votos: Record<string, string>): { eliminado: string | null; contagem: [string, number][] } {
  const lista = Object.values(votos);
  const contagem = new Map<string, number>();
  for (const v of lista) contagem.set(v, (contagem.get(v) ?? 0) + 1);
  const ordenada = [...contagem].sort((a, b) => b[1] - a[1]);
  const { nomes } = maisVotados(lista);
  const eliminado = nomes.length === 1 && nomes[0] !== NINGUEM_SAI ? nomes[0] : null;
  return { eliminado, contagem: ordenada };
}

/** Tira alguém da cidade pela votação e passa para o próximo dia. */
export function eliminarNaVotacao(p: Partida, eliminado: string | null): Partida {
  const depois = eliminado ? tirarDaCidade(p, eliminado, 'votacao', p.marca) : p;
  return { ...depois, dia: p.dia + 1, acontecimento: null };
}

/** Alguém já venceu? O Coringa, se foi votado; a cidade, sem lobisomens; os lobisomens, quando ficam em número igual ao resto. */
export function vencedor(p: Partida): Vencedor | null {
  if (p.saidas.some((s) => s.como === 'votacao' && s.papel === 'coringa')) return 'coringa';
  const lobos = lobisomensVivos(p).length;
  if (lobos === 0) return 'cidade';
  if (lobos >= p.vivos.length - lobos) return 'lobisomens';
  return null;
}

/** Atualiza o placar: todo mundo jogou uma partida; o time vencedor ganha uma vitória. */
export function registrarPartida(placar: PlacarCidade, p: Partida, quemVenceu: Vencedor): PlacarCidade {
  const novo = { ...placar };
  for (const nome of p.jogadores) {
    const atual = novo[nome] ?? { vitorias: 0, partidas: 0 };
    const venceu = PAPEIS[p.papeis[nome]].time === quemVenceu;
    novo[nome] = { vitorias: atual.vitorias + (venceu ? 1 : 0), partidas: atual.partidas + 1 };
  }
  return novo;
}

/** Alguém mudou de nome: o placar acompanha. */
export function renomearPlacar(placar: PlacarCidade, antigo: string, novo: string): PlacarCidade {
  if (!(antigo in placar)) return placar;
  const { [antigo]: dados, ...resto } = placar;
  return { ...resto, [novo]: dados };
}

// ---------- 📜 A história da partida (para o fim) ----------

/** O que aconteceu, noite por noite e dia por dia, em frases curtas. */
export function contarHistoria(p: Partida): { titulo: string; linhas: string[] }[] {
  const dono = (papel: Papel) => p.jogadores.find((n) => p.papeis[n] === papel) ?? '';
  const foiJunto = (s: Saida) => (s.como === 'par' ? `💘 ${s.nome} foi junto: formava par` : `🧨 ${s.nome} foi junto: estava na mira do Pavio curto`);
  return p.historia.flatMap(({ dia, atacado, salvo, acoes }) => {
    // As saídas do dia vêm em ordem: as da noite primeiro; a partir da votação, as do dia
    const doDia = p.saidas.filter((s) => s.dia === dia);
    const voto = doDia.findIndex((s) => s.como === 'votacao');
    const daNoite = voto === -1 ? doDia : doDia.slice(0, voto);
    const deDia = voto === -1 ? [] : doDia.slice(voto);

    const noite: string[] = [];
    if (acoes.par) noite.push(`💘 ${acoes.par[0]} formou par com ${acoes.par[1]}`);
    if (acoes.visao) noite.push(`🔮 ${dono('vidente')} olhou ${acoes.visao}: ${ehLobisomem(p, acoes.visao) ? 'lobisomem!' : 'não é lobisomem'}`);
    if (acoes.busca) noite.push(`🎭 ${dono('cumplice')} procurou a matilha em ${acoes.busca}${ehLobisomem(p, acoes.busca) ? ' e achou!' : ''}`);
    if (acoes.protegido) noite.push(`😇 ${dono('anjo')} protegeu ${acoes.protegido}`);
    if (acoes.marca) noite.push(`🧨 ${dono('pavio')} marcou ${acoes.marca}`);
    if (atacado) noite.push(salvo ? `🐺 A matilha atacou ${atacado}, mas o anjo salvou` : `🐺 A matilha atacou ${atacado}`);
    noite.push(...daNoite.filter((s) => s.como !== 'ataque').map(foiJunto));

    const partes = [{ titulo: `🌙 Noite ${dia}`, linhas: noite }];
    if (deDia.length) partes.push({ titulo: `☀️ Dia ${dia}`, linhas: deDia.map((s) => (s.como === 'votacao' ? `🗳️ A cidade tirou ${s.nome} (${PAPEIS[s.papel].icone} ${PAPEIS[s.papel].nome})` : foiJunto(s))) });
    return partes;
  });
}

/** 👃 Quem, sem ter poder nenhum, mais desconfiou da pessoa certa. */
export function melhorFaro(p: Partida): { nomes: string[]; acertos: number } | null {
  const certos = p.historia.flatMap(({ acoes }) => Object.entries(acoes.suspeitas)).filter(([, alvo]) => ehLobisomem(p, alvo)).map(([quem]) => quem);
  const { nomes, votos } = maisVotados(certos);
  return votos > 0 ? { nomes, acertos: votos } : null;
}
