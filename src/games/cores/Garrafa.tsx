import { corDe } from './logic';
import type { IdCor } from './types';

/** Uma garrafa colorida. Sem cor = garrafa misteriosa (a resposta escondida). */
export default function Garrafa({ cor }: { cor: IdCor | null }) {
  const c = cor && corDe(cor);
  return (
    <svg className={`cor-garrafa ${c ? '' : 'misteriosa'}`} viewBox="0 0 60 150" aria-hidden="true">
      <path className="corpo" d="M20 20h20v7c0 7 16 12 16 28v81c0 7-5 11-11 11H15c-6 0-11-4-11-11V55c0-16 16-21 16-28z" fill={c ? c.cor : undefined} />
      <path d="M12 58c0-9 6-14 11-18v96h-6c-3 0-5-2-5-5z" fill="#fff" opacity=".28" />
      <rect x="16" y="3" width="28" height="19" rx="5" fill="#fff" stroke="rgba(28,19,54,.25)" />
      <text x="31" y="105" textAnchor="middle" fontSize="30" fontWeight="900" fill={c ? (c.escuro ? 'rgba(28,19,54,.75)' : 'rgba(255,255,255,.9)') : '#fff'}>{c ? c.simbolo : '?'}</text>
    </svg>
  );
}
