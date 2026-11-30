import { useState, type FormEvent } from 'react';
import Botao from './Botao';
import Janela from './Janela';
import { useVoltar } from '../lib/voltar';
import { carregar } from '../lib/storage';
import { EMOJIS_PERFIL, erroNoNome, MAX_PERFIS, type Perfil } from '../lib/perfis';

type Props = {
  perfis: Perfil[];
  ativo: string;
  aoTrocar: (id: string) => void;
  aoCriar: (nome: string, emoji: string) => void;
  aoEditar: (id: string, nome: string, emoji: string) => void;
  aoApagar: (id: string) => void;
  aoFechar: () => void;
};

type Modo = { nome: 'lista' } | { nome: 'novo' } | { nome: 'editar'; id: string } | { nome: 'apagar'; id: string };

// Janela dos perfis de grupo: trocar, criar, renomear e apagar.
export default function PerfisJanela({ perfis, ativo, aoTrocar, aoCriar, aoEditar, aoApagar, aoFechar }: Props) {
  const [modo, setModo] = useState<Modo>({ nome: 'lista' });
  const [escolhido, setEscolhido] = useState(ativo);
  const voltarParaLista = () => setModo({ nome: 'lista' });

  // Botão voltar do celular: volta para a lista, ou fecha a janela
  useVoltar(modo.nome === 'lista' ? aoFechar : voltarParaLista);

  function escolher(id: string) {
    if (id === escolhido) return;
    setEscolhido(id);
    // Espera a seleção deslizar até o perfil escolhido antes de trocar
    setTimeout(() => aoTrocar(id), 380);
  }

  if (modo.nome === 'novo' || modo.nome === 'editar') {
    const perfil = modo.nome === 'editar' ? perfis.find((p) => p.id === modo.id) : undefined;
    return (
      <Janela titulo={perfil ? 'Editar perfil' : 'Novo perfil'} aoFechar={voltarParaLista}>
        <FormularioPerfil
          perfis={perfis}
          perfil={perfil}
          aoSalvar={(nome, emoji) => {
            if (perfil) { aoEditar(perfil.id, nome, emoji); voltarParaLista(); }
            else aoCriar(nome, emoji);
          }}
          aoApagar={perfil && perfis.length > 1 ? () => setModo({ nome: 'apagar', id: perfil.id }) : undefined}
          aoVoltar={voltarParaLista}
        />
      </Janela>
    );
  }

  if (modo.nome === 'apagar') {
    const perfil = perfis.find((p) => p.id === modo.id);
    return (
      <Janela titulo="Apagar perfil?" aoFechar={voltarParaLista}>
        <p style={{ textAlign: 'center', fontSize: '1.1rem' }}>
          Apagar <strong>{perfil?.emoji} {perfil?.nome}</strong>? Os jogadores, placares e históricos dele
          serão apagados. Os outros perfis continuam iguais.
        </p>
        <Botao cor="vermelho" onClick={() => aoApagar(modo.id)}>🗑️ Sim, apagar</Botao>
        <Botao cor="branco" onClick={voltarParaLista}>Voltar</Botao>
      </Janela>
    );
  }

  return (
    <Janela titulo="👥 Perfis" aoFechar={aoFechar}>
      <p className="sutil" style={{ textAlign: 'center' }}>
        Cada perfil tem os próprios jogadores e placares. Escolha com quem vai jogar agora.
      </p>
      <div className="lista-perfis">
        {perfis.map((p) => {
          const total = carregar<unknown[]>('jogadores', [], p.id).length;
          return (
            <button key={p.id} className={`opcao ${p.id === escolhido ? 'ativa' : ''}`} onClick={() => escolher(p.id)}>
              <span className="perfil-emoji">{p.emoji}</span>
              <span className="perfil-texto">
                <strong>{p.nome}</strong>
                <small>{total === 0 ? 'sem jogadores' : `${total} ${total === 1 ? 'jogador' : 'jogadores'}`}</small>
              </span>
              {p.id === escolhido && <span aria-hidden>✔</span>}
            </button>
          );
        })}
      </div>
      <div className="linha-botoes">
        <Botao cor="fantasma" onClick={() => setModo({ nome: 'editar', id: escolhido })}>✏️ Editar</Botao>
        <Botao cor="verde" disabled={perfis.length >= MAX_PERFIS} onClick={() => setModo({ nome: 'novo' })}>➕ Novo</Botao>
      </div>
    </Janela>
  );
}

type PropsFormulario = {
  perfis: Perfil[];
  perfil?: Perfil;
  aoSalvar: (nome: string, emoji: string) => void;
  aoApagar?: () => void;
  aoVoltar: () => void;
};

function FormularioPerfil({ perfis, perfil, aoSalvar, aoApagar, aoVoltar }: PropsFormulario) {
  const [nome, setNome] = useState(perfil?.nome ?? '');
  const [emoji, setEmoji] = useState(perfil?.emoji ?? EMOJIS_PERFIL[perfis.length % EMOJIS_PERFIL.length]);
  const [erro, setErro] = useState('');

  function salvar(evento?: FormEvent) {
    evento?.preventDefault();
    const problema = erroNoNome(nome, perfis, perfil?.id);
    if (problema) return setErro(problema);
    aoSalvar(nome, emoji);
  }

  return (
    <form onSubmit={salvar} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <label className="rotulo" htmlFor="nome-perfil">Nome do perfil</label>
      <input
        id="nome-perfil"
        className="campo"
        value={nome}
        onChange={(e) => { setNome(e.target.value); setErro(''); }}
        placeholder="Ex.: Amigos, Família, Trabalho"
        maxLength={20}
        autoCapitalize="words"
        enterKeyHint="done"
      />
      {erro && <p className="aviso">⚠️ {erro}</p>}
      <span className="rotulo">Ícone</span>
      <div className="grade">
        {EMOJIS_PERFIL.map((e) => (
          <button type="button" key={e} className={e === emoji ? 'ativa' : ''} onClick={() => setEmoji(e)} aria-label={`Ícone ${e}`}>
            {e}
          </button>
        ))}
      </div>
      {!perfil && <p className="sutil">O perfil novo começa vazio: depois é só cadastrar quem vai jogar.</p>}
      {aoApagar && <Botao type="button" cor="vermelho" onClick={aoApagar}>🗑️ Apagar perfil</Botao>}
      <div className="rodape-janela">
        <Botao type="button" cor="fantasma" onClick={aoVoltar}>Voltar</Botao>
        <Botao type="submit" cor="verde">{perfil ? '✅ Salvar' : '✅ Criar'}</Botao>
      </div>
    </form>
  );
}
