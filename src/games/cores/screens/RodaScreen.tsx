import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { usePainel } from '../../../lib/usePainel';
import Garrafa from '../Garrafa';
import Prateleira from '../Prateleira';
import { contarCertas, corDe, textoCertas } from '../logic';
import type { Jogada, Mesa } from '../types';

type Props = { quem: string; mesa: Mesa; jogadas: Jogada[]; aoTrocar: (a: number, b: number) => void };

// Em roda: uma troca por pessoa. Todos veem tudo, menos a resposta.
export default function RodaScreen({ quem, mesa, jogadas, aoTrocar }: Props) {
  const certas = contarCertas(mesa.ordem, mesa.resposta);
  usePainel({
    etapa: `Troca ${jogadas.length + 1}`, chamada: `É a vez de ${quem}`,
    garrafas: { ordem: mesa.ordem, resposta: null, rotulo: textoCertas(certas) },
  });
  return (
    <div className="tela tela-centro">
      <div key={jogadas.length} className="vez-na-roda aparecer">
        <Avatar nome={quem} tamanho={54} />
        <div><p className="sutil">É a vez de</p><p className="gigante">{quem}</p></div>
      </div>
      <div className="cartao resultado-conferida" aria-live="polite">
        <div key={jogadas.length} className="aparecer">
          <p className="gigante">{textoCertas(certas)}</p>
          <p className="sutil">de {mesa.ordem.length} garrafas</p>
        </div>
      </div>
      <Prateleira ordem={mesa.ordem} aoTrocar={(a, b) => { tocar('revelar'); vibrar('passar'); aoTrocar(a, b); }} />
      <p className="sutil">Troque duas garrafas e passe o celular. Uma troca por vez!</p>
      {jogadas.length > 0 && (
        <section className="cartao ultimas-trocas">
          <span className="rotulo">Últimas trocas</span>
          {jogadas.slice(-4).reverse().map((j, i) => (
            <p key={jogadas.length - i}>
              <strong>{j.quem}</strong>
              <span className="par-trocado" role="img" aria-label={j.cores.map((c) => corDe(c).nome).join(' e ')}><Garrafa cor={j.cores[0]} />⇄<Garrafa cor={j.cores[1]} /></span>
              <span>{textoCertas(j.certas)}</span>
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
