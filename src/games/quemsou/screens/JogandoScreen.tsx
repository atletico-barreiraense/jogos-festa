import NaTesta, { type JogadaTesta } from '../../../components/NaTesta';
import type { Carta } from '../types';

type Props = {
  cartas: Carta[];
  tempo: number;
  pausado: boolean;
  aoPausar: () => void;
  aoTerminar: (jogadas: JogadaTesta<Carta>[]) => void;
};

// O celular na testa, com uma palavra de cada vez.
export default function JogandoScreen(props: Props) {
  return (
    <NaTesta {...props} rotulo={(c) => `${c.icone} ${c.categoria}`}>
      {(c) => <p className="testa-palavra">{c.palavra}</p>}
    </NaTesta>
  );
}
