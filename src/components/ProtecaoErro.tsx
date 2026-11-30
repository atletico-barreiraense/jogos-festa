// ============================================================
// Proteção contra erros inesperados: em vez de uma tela branca,
// mostra uma mensagem amigável e um jeito de voltar a jogar.
// (No React, só um componente "de classe" consegue pegar erros
// que acontecem enquanto as telas são desenhadas.)
// ============================================================
import { Component, type ReactNode } from 'react';
import { COMMIT, VERSAO } from '../lib/atualizacao';

type Props = {
  children: ReactNode;
  aoVoltar?: () => void;   // ex.: voltar para o início
};

type Estado = { erro: Error | null; copiado: boolean };

export default class ProtecaoErro extends Component<Props, Estado> {
  state: Estado = { erro: null, copiado: false };

  static getDerivedStateFromError(erro: Error): Partial<Estado> {
    return { erro };
  }

  private detalhes() {
    const e = this.state.erro;
    return `Jogos de Festa ${VERSAO} (${COMMIT})\n${navigator.userAgent}\n\n${e?.name}: ${e?.message}\n${e?.stack ?? ''}`;
  }

  private voltar = () => {
    this.setState({ erro: null, copiado: false });
    this.props.aoVoltar?.();
  };

  render() {
    const { erro, copiado } = this.state;
    if (!erro) return this.props.children;

    // Arquivo de uma brincadeira que não carregou (ex.: sem internet logo depois de atualizar)
    const naoCarregou = /dynamically imported module|Loading chunk|Failed to fetch/i.test(erro.message);

    return (
      <div className="tela tela-centro">
        <div className="emoji-grande balancar">😵</div>
        <h1>Ops! Algo deu errado</h1>
        <p style={{ fontSize: '1.1rem' }}>
          {naoCarregou
            ? 'Não deu para abrir esta brincadeira. Confira a internet e tente de novo.'
            : 'Aconteceu um erro inesperado. Seus jogadores e placares continuam salvos.'}
        </p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
          {this.props.aoVoltar && <button className="botao verde" onClick={this.voltar}>🏠 Voltar ao início</button>}
          <button className="botao branco" onClick={() => location.reload()}>🔄 Recarregar o app</button>
          <button
            className="botao fantasma"
            onClick={() => {
              void navigator.clipboard?.writeText(this.detalhes()).then(() => this.setState({ copiado: true }));
            }}
          >
            {copiado ? '✅ Copiado! Mande para quem cuida do app' : '📋 Copiar detalhes do erro'}
          </button>
        </div>
      </div>
    );
  }
}
