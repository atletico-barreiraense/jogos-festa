// ============================================================
// Atualização do app (PWA).
// O app fica guardado no celular para funcionar offline. Quando
// publicamos uma versão nova, ela é baixada em segundo plano e o app
// mostra um aviso "Nova versão disponível" na tela inicial. Tocando
// em "Atualizar", a página recarrega já na versão nova.
// (Nunca recarrega sozinho: isso poderia apagar uma partida no meio!)
// ============================================================
import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { ehAppNativo } from './nativo';

let disponivel = false;
const ouvintes = new Set<(d: boolean) => void>();
let aplicar: ((recarregar?: boolean) => Promise<void>) | null = null;

const MEIA_HORA = 30 * 60 * 1000;

/** Chamado uma vez, ao abrir o app. */
export function iniciarAtualizacao() {
  // No app Android, os arquivos já vêm dentro do app: não precisa do "service worker".
  // (As atualizações do app são avisadas por verificarAppNovo, mais abaixo.)
  // Quem instalou pela Play Store recebe as versões novas por ela.
  if (ehAppNativo) return void (__DA_PLAY_STORE__ ? undefined : verificarAppNovo());
  if (!('serviceWorker' in navigator)) return;
  aplicar = registerSW({
    immediate: true,
    onNeedRefresh() {
      disponivel = true;
      ouvintes.forEach((f) => f(true));
    },
    onRegisteredSW(_url, registro) {
      if (!registro) return;
      const procurar = () => { if (navigator.onLine) void registro.update(); };
      // Procura versão nova de tempos em tempos e sempre que o app volta para a tela
      setInterval(procurar, MEIA_HORA);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') procurar(); });
    },
  });
}

// ------------------------------------------------------------
// App Android: procura no GitHub se saiu um APK mais novo.
// ------------------------------------------------------------
const PAGINA_VERSOES = 'https://github.com/atletico-barreiraense/jogos-festa/releases/latest';
const ENDERECO_DOS_APKS = 'https://github.com/atletico-barreiraense/jogos-festa/releases/download/';
let linkAppNovo: string | null = null;

/** Compara versões "0.8.0" x "0.9.1": a primeira é mais nova? */
export function ehMaisNova(a: string, b: string): boolean {
  const pa = a.replace(/^v/, '').split('.').map(Number);
  const pb = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  return false;
}

async function verificarAppNovo() {
  try {
    const resposta = await fetch('https://api.github.com/repos/atletico-barreiraense/jogos-festa/releases/latest');
    if (!resposta.ok) return;
    const versao = await resposta.json() as { tag_name: string; assets?: { name: string; browser_download_url: string }[] };
    if (typeof versao.tag_name !== 'string' || !ehMaisNova(versao.tag_name, __VERSAO__)) return;
    // Link direto para baixar o APK (ou a página de versões, se não achar)
    // 🔒 Só aceita um arquivo deste mesmo projeto
    linkAppNovo = versao.assets?.map((a) => a.browser_download_url)
      .find((url) => url.startsWith(ENDERECO_DOS_APKS) && url.endsWith('.apk')) ?? PAGINA_VERSOES;
    disponivel = true;
    ouvintes.forEach((f) => f(true));
  } catch {
    /* sem internet: tenta na próxima vez que abrir */
  }
}

/** Recarrega o app já na versão nova. */
export function atualizarAgora() {
  if (linkAppNovo) {
    // App Android: abrir um endereço de fora faz o Capacitor abrir o navegador do celular
    window.location.href = linkAppNovo;
    return;
  }
  void aplicar?.(true);
}

/** Use numa tela: const temVersaoNova = useVersaoNova(); */
export function useVersaoNova(): boolean {
  const [valor, setValor] = useState(disponivel);
  useEffect(() => {
    ouvintes.add(setValor);
    return () => { ouvintes.delete(setValor); };
  }, []);
  return valor;
}

/** No app Android, a versão nova é um APK para baixar (e não só recarregar). */
export const atualizacaoEhDownload = () => linkAppNovo !== null;

/** Versão e data deste app, para mostrar nos Ajustes. */
export const VERSAO = __VERSAO__;
export const COMMIT = __COMMIT__;
export const DATA_BUILD = __DATA_BUILD__;
