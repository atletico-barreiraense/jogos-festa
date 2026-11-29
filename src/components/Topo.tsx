// Barra do topo: botão de voltar (opcional) + título.
type Props = {
  titulo: string;
  aoVoltar?: () => void;
};

export default function Topo({ titulo, aoVoltar }: Props) {
  return (
    <header className="topo">
      {aoVoltar && (
        <button className="botao-voltar" onClick={aoVoltar} aria-label="Voltar">
          ←
        </button>
      )}
      <h2 style={aoVoltar ? undefined : { marginRight: 0 }}>{titulo}</h2>
    </header>
  );
}
