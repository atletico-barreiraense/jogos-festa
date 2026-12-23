import { vibrar } from '../lib/sons';
import { ligarPainelNaTv, useSegundaTela } from '../lib/segundaTela';

/** 📺 Aparece na tela inicial quando o celular está ligado numa TV: liga e desliga o painel. */
export default function FaixaTv() {
  const tv = useSegundaTela();
  if (!tv.temTela) return null;
  const funcionando = tv.ligado && tv.aberto;
  return (
    <button className="aviso-versao faixa-tv aparecer" aria-pressed={tv.ligado} onClick={() => { vibrar('confirmar'); ligarPainelNaTv(!tv.ligado); }}>
      📺 <span>
        <strong>{funcionando ? 'Celular + TV juntos!' : tv.ligado && tv.falhou ? 'A TV não aceitou o painel' : 'TV conectada'}</strong>{' '}
        {funcionando ? 'Segredos aqui, placar na TV. Toque para desligar'
          : tv.ligado && tv.falhou ? 'Toque para desligar e tente de novo'
            : tv.ligado ? 'Abrindo o painel…' : 'Toque para mostrar o placar nela'}
      </span>
    </button>
  );
}
