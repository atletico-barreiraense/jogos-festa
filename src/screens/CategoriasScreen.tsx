import { useState, type FormEvent } from 'react';
import Botao from '../components/Botao';
import Topo from '../components/Topo';
import Confirmar from '../components/Confirmar';
import { useVoltar } from '../lib/voltar';
import { mesmoNome } from '../lib/jogadores';
import { plural } from '../lib/texto';
import {
  ICONES_CATEGORIA, MIN_PALAVRAS, MIN_PARES, novoId, paresDe, podeJogar,
  type CategoriaPersonalizada, type PalavraPersonalizada,
} from '../lib/categoriasPersonalizadas';

type Props = {
  minhas: CategoriaPersonalizada[];
  setMinhas: (lista: CategoriaPersonalizada[]) => void;
  aoVoltar: () => void;
};

// Lista das categorias criadas pelo grupo + editor de cada uma.
export default function CategoriasScreen({ minhas, setMinhas, aoVoltar }: Props) {
  const [editando, setEditando] = useState<string | null>(null); // id da categoria aberta

  const aberta = minhas.find((c) => c.id === editando);
  if (aberta) {
    return (
      <EditorCategoria
        categoria={aberta}
        aoMudar={(nova) => setMinhas(minhas.map((c) => (c.id === nova.id ? nova : c)))}
        aoApagar={() => { setMinhas(minhas.filter((c) => c.id !== aberta.id)); setEditando(null); }}
        aoFechar={() => setEditando(null)}
      />
    );
  }

  function criar() {
    const nova: CategoriaPersonalizada = { id: novoId(), nome: '', icone: '⭐', palavras: [] };
    setMinhas([...minhas, nova]);
    setEditando(nova.id);
  }

  return (
    <div className="tela">
      <Topo titulo="📝 Minhas categorias" aoVoltar={aoVoltar} />
      <p className="cartao">
        Crie listas de palavras do jeito de vocês: nomes da família, coisas da escola, piadas internas…
        Cada categoria precisa de pelo menos <strong>{MIN_PALAVRAS} palavras</strong>.
      </p>

      {minhas.length === 0 && <p className="sutil" style={{ textAlign: 'center' }}>Nenhuma categoria ainda.</p>}

      <ul className="lista">
        {minhas.map((c) => {
          const faltam = Math.max(0, MIN_PALAVRAS - c.palavras.length);
          const pares = paresDe(c).length;
          return (
            <li key={c.id} className="clicavel" tabIndex={0} onClick={() => setEditando(c.id)}>
              <span style={{ fontSize: '1.8rem' }}>{c.icone}</span>
              <span className="nome">
                {c.nome.trim() || 'Sem nome'}
                <small style={{ display: 'block', fontWeight: 400, fontSize: '.9rem', opacity: 0.85 }}>
                  {plural(c.palavras.length, 'palavra', 'palavras')}
                  {faltam > 0 ? ` · ⚠️ faltam ${faltam}` : ' · ✅ pronta'}
                  {pares >= MIN_PARES && ' · 🔀 parecida'}
                </small>
              </span>
              <span className="sutil" aria-hidden>✏️</span>
            </li>
          );
        })}
      </ul>

      <Botao cor="verde" className="empurra" onClick={criar}>➕ Criar categoria</Botao>
    </div>
  );
}

// ---------- Editor de uma categoria (salva a cada mudança) ----------
type PropsEditor = {
  categoria: CategoriaPersonalizada;
  aoMudar: (c: CategoriaPersonalizada) => void;
  aoApagar: () => void;
  aoFechar: () => void;
};

const VAZIO: PalavraPersonalizada = { palavra: '', dica: '', parecida: '' };

function EditorCategoria({ categoria, aoMudar, aoApagar, aoFechar }: PropsEditor) {
  const [rascunho, setRascunho] = useState<PalavraPersonalizada>(VAZIO);
  const [indiceEditando, setIndiceEditando] = useState<number | null>(null);
  const [erro, setErro] = useState('');
  const [confirmarApagar, setConfirmarApagar] = useState(false);

  // Botão voltar do celular fecha o editor (e não sai do jogo)
  useVoltar(aoFechar);

  const mudar = (parte: Partial<CategoriaPersonalizada>) => aoMudar({ ...categoria, ...parte });
  const limpar = (t?: string) => (t ?? '').trim().replace(/\s+/g, ' ');

  function salvarPalavra(e: FormEvent) {
    e.preventDefault();
    const palavra = limpar(rascunho.palavra);
    if (!palavra) return;
    const repetida = categoria.palavras.some((p, i) => i !== indiceEditando && mesmoNome(p.palavra, palavra));
    if (repetida) return setErro(`"${palavra}" já está na lista.`);
    const parecida = limpar(rascunho.parecida);
    if (parecida && mesmoNome(parecida, palavra)) return setErro('A palavra parecida precisa ser diferente.');

    const nova: PalavraPersonalizada = { palavra, dica: limpar(rascunho.dica) || undefined, parecida: parecida || undefined };
    const palavras = indiceEditando === null
      ? [...categoria.palavras, nova]
      : categoria.palavras.map((p, i) => (i === indiceEditando ? nova : p));
    mudar({ palavras });
    setRascunho(VAZIO);
    setIndiceEditando(null);
    setErro('');
  }

  function editarPalavra(i: number) {
    const p = categoria.palavras[i];
    setRascunho({ palavra: p.palavra, dica: p.dica ?? '', parecida: p.parecida ?? '' });
    setIndiceEditando(i);
    setErro('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const faltam = Math.max(0, MIN_PALAVRAS - categoria.palavras.length);
  const pares = paresDe(categoria).length;

  return (
    <div className="tela">
      <Topo titulo={categoria.nome.trim() ? `${categoria.icone} ${categoria.nome.trim()}` : '✏️ Nova categoria'} aoVoltar={aoFechar} />

      <section className="cartao">
        <span className="rotulo">Nome</span>
        <input
          className="campo"
          value={categoria.nome}
          onChange={(e) => mudar({ nome: e.target.value })}
          placeholder="Ex.: Família, Escola, Viagem…"
          maxLength={24}
          autoCapitalize="words"
        />
        <span className="rotulo" style={{ marginTop: 12 }}>Ícone</span>
        <div className="grade">
          {ICONES_CATEGORIA.map((i) => (
            <button key={i} className={categoria.icone === i ? 'ativa' : ''} onClick={() => mudar({ icone: i })}>{i}</button>
          ))}
        </div>
      </section>

      <form className="cartao" onSubmit={salvarPalavra} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="rotulo" style={{ marginBottom: 0 }}>{indiceEditando === null ? '➕ Nova palavra' : '✏️ Editar palavra'}</span>
        <input className="campo" value={rascunho.palavra} onChange={(e) => { setRascunho({ ...rascunho, palavra: e.target.value }); setErro(''); }}
          placeholder="Palavra (ex.: Vovó Lia)" maxLength={30} autoCapitalize="sentences" aria-label="Palavra" />
        <input className="campo" value={rascunho.dica} onChange={(e) => setRascunho({ ...rascunho, dica: e.target.value })}
          placeholder="💡 Dica vaga (opcional)" maxLength={40} aria-label="Dica" style={{ minHeight: 48, fontSize: '1rem' }} />
        <input className="campo" value={rascunho.parecida} onChange={(e) => setRascunho({ ...rascunho, parecida: e.target.value })}
          placeholder="🔀 Palavra parecida (opcional)" maxLength={30} aria-label="Palavra parecida" style={{ minHeight: 48, fontSize: '1rem' }} />
        {erro && <p className="aviso">⚠️ {erro}</p>}
        <div className="linha-botoes">
          {indiceEditando !== null && (
            <Botao type="button" cor="fantasma" onClick={() => { setRascunho(VAZIO); setIndiceEditando(null); }}>Cancelar</Botao>
          )}
          <Botao type="submit" cor="verde" disabled={!rascunho.palavra.trim()}>
            {indiceEditando === null ? 'Adicionar' : 'Salvar'}
          </Botao>
        </div>
        <p className="sutil" style={{ fontSize: '.85rem' }}>
          A <strong>dica</strong> aparece para o impostor (sem dica, ele recebe o nome da categoria).
          A <strong>palavra parecida</strong> é usada no modo 🔀 Palavra parecida.
        </p>
      </form>

      <p className="aviso" style={{ textAlign: 'center' }}>
        {faltam > 0 ? `⚠️ Faltam ${plural(faltam, 'palavra', 'palavras')} para poder jogar` : '✅ Pronta para jogar!'}
        <br />
        <small>🔀 {plural(pares, 'par', 'pares')} para o modo Palavra parecida {pares < MIN_PARES && `(mínimo ${MIN_PARES})`}</small>
      </p>

      <ul className="lista">
        {categoria.palavras.map((p, i) => (
          <li key={p.palavra} className="clicavel" tabIndex={0} onClick={() => editarPalavra(i)}>
            <span className="nome">
              {p.palavra}
              {(p.dica || p.parecida) && (
                <small style={{ display: 'block', fontWeight: 400, fontSize: '.85rem', opacity: 0.85 }}>
                  {p.dica && `💡 ${p.dica}`}{p.dica && p.parecida && ' · '}{p.parecida && `🔀 ${p.parecida}`}
                </small>
              )}
            </span>
            <button
              className="botao-remover"
              onClick={(e) => { e.stopPropagation(); mudar({ palavras: categoria.palavras.filter((_, j) => j !== i) }); }}
              aria-label={`Remover ${p.palavra}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao onClick={aoFechar}>{podeJogar(categoria) ? '✅ Pronto' : 'Voltar'}</Botao>
        <Botao cor="fantasma" onClick={() => setConfirmarApagar(true)}>🗑️ Apagar categoria</Botao>
      </div>

      {confirmarApagar && (
        <Confirmar
          titulo="🗑️ Apagar categoria?"
          mensagem={`A categoria "${categoria.nome.trim() || 'sem nome'}" e suas palavras serão apagadas.`}
          textoSim="Sim, apagar"
          aoConfirmar={aoApagar}
          aoCancelar={() => setConfirmarApagar(false)}
        />
      )}
    </div>
  );
}
