import PassarCelular from '../../../components/PassarCelular';
import { useSegundaTela } from '../../../lib/segundaTela';
import { usePainel } from '../../../lib/usePainel';
import type { ConfigCores } from '../types';

type Props = { quem: string; contexto: string; config: ConfigCores; aoComecar: () => void };

// Antes de começar: quem vai jogar se vira de costas para a TV (a resposta só aparece lá depois do botão).
export default function VezScreen({ quem, contexto, config, aoComecar }: Props) {
  const tv = useSegundaTela();
  const naTv = tv.ligado && tv.aberto;
  usePainel(config.respostaNaTv
    ? { etapa: contexto, emojis: '🙈', chamada: 'De costas para a TV!', pessoas: [quem], texto: 'A resposta vai aparecer aqui. Turma: nada de dar dica!' }
    : { etapa: contexto, chamada: '📱 O celular está com', pessoas: [quem] });
  return (
    <PassarCelular nome={quem} contexto={contexto} textoBotao={naTv && config.respostaNaTv ? 'Estou de costas, começar!' : 'Começar!'} aoConfirmar={aoComecar} dica={null}>
      {config.respostaNaTv && naTv && <p className="cartao" style={{ textAlign: 'center' }}>🙈 <strong>Fique de costas para a TV!</strong> A resposta vai aparecer lá para a turma.</p>}
      {config.respostaNaTv && !naTv && tv.temTela && <p className="sutil">📺 Para a turma ver a resposta na TV, ligue o painel na tela inicial.</p>}
      <p>Descubra a ordem das {config.quantas} garrafas conferindo o mínimo de vezes.</p>
    </PassarCelular>
  );
}
