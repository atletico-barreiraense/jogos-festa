import Botao from './Botao';
import Janela from './Janela';

// Pergunta de "tem certeza?" com dois botões grandes.
type Props = {
  titulo: string;
  mensagem: string;
  textoSim: string;
  aoConfirmar: () => void;
  aoCancelar: () => void;
};

export default function Confirmar({ titulo, mensagem, textoSim, aoConfirmar, aoCancelar }: Props) {
  return (
    <Janela titulo={titulo} aoFechar={aoCancelar}>
      <p style={{ textAlign: 'center', fontSize: '1.15rem' }}>{mensagem}</p>
      <Botao cor="vermelho" onClick={aoConfirmar}>{textoSim}</Botao>
      <Botao cor="branco" onClick={aoCancelar}>Voltar</Botao>
    </Janela>
  );
}
