// ============================================================
// 📺 Painel na TV ligada ao celular (só no app Android).
// O lado Android fica em SegundaTelaPlugin.java: ele descobre a TV (cabo, Smart View ou DeX),
// abre o painel nela e entrega as mensagens do painel.ts.
// ============================================================
import { useSyncExternalStore } from 'react';
import { registerPlugin } from '@capacitor/core';
import { ehAppNativo } from './nativo';
import { ligarCarteiro } from './painel';
import { carregar, salvar } from './storage';

export type SituacaoTv = {
  temTela: boolean;   // tem uma TV ou monitor ligado
  aberto: boolean;    // o painel está aparecendo nela
  appNaTv: boolean;   // o próprio jogo está numa tela que todos veem (TV, monitor, DeX): o painel não abre
  falhou: boolean;    // a TV não aceitou o painel
};

interface PluginSegundaTela {
  ligar(opcoes: { ligar: boolean }): Promise<void>;
  enviar(opcoes: { dados: string }): Promise<void>;
  situacao(): Promise<SituacaoTv>;
  addListener(evento: 'mudou', aviso: (s: SituacaoTv) => void): Promise<unknown>;
}
const SegundaTela = registerPlugin<PluginSegundaTela>('SegundaTela');

type Valor = SituacaoTv & { ligado: boolean };
let valor: Valor = { temTela: false, aberto: false, appNaTv: false, falhou: false, ligado: true };
const ouvintes = new Set<() => void>();
function mudar(parte: Partial<Valor>) {
  valor = { ...valor, ...parte };
  ouvintes.forEach((avisar) => avisar());
}

/** Chamado uma vez, ao abrir o app. */
export function iniciarSegundaTela() {
  if (!ehAppNativo) return;
  mudar({ ligado: carregar<boolean>('tv:painel', true) });
  void SegundaTela.addListener('mudou', (s) => mudar(s));
  void SegundaTela.situacao().then(mudar).catch(() => {});
  void SegundaTela.ligar({ ligar: valor.ligado }).catch(() => {});
  ligarCarteiro((dados) => { void SegundaTela.enviar({ dados }).catch(() => {}); });
}

export function ligarPainelNaTv(ligar: boolean) {
  salvar('tv:painel', ligar);
  mudar({ ligado: ligar });
  void SegundaTela.ligar({ ligar }).catch(() => {});
}

export const useSegundaTela = (): Valor => useSyncExternalStore(
  (avisar) => { ouvintes.add(avisar); return () => { ouvintes.delete(avisar); }; },
  () => valor,
);
