import { vibrar } from '../lib/sons';

// Linha com ícone, título, descrição e um botão de liga/desliga.
type Props = {
  icone: string;
  titulo: string;
  descricao: string;
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
  desativado?: boolean;  // não dá para ligar agora
  motivo?: string;       // por que está desativado
};

export default function Interruptor({ icone, titulo, descricao, ligado, aoMudar, desativado, motivo }: Props) {
  const ativo = ligado && !desativado;
  return (
    <button
      className="ajuste"
      role="switch"
      aria-checked={ativo}
      disabled={desativado}
      style={desativado ? { opacity: 0.55 } : undefined}
      onClick={() => { vibrar('leve'); aoMudar(!ligado); }}
    >
      <span style={{ fontSize: '1.8rem' }}>{icone}</span>
      <span className="texto">
        {titulo}
        <small>{desativado && motivo ? `🔒 ${motivo}` : descricao}</small>
      </span>
      <span className={`interruptor ${ativo ? 'ligado' : ''}`} />
    </button>
  );
}
