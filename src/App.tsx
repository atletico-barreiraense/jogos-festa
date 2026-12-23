// ============================================================
// O "maestro" do app: guarda a lista de jogadores e decide
// qual tela aparece agora.
// ============================================================
import { Suspense, useEffect, useMemo, useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import PlayersScreen from './screens/PlayersScreen';
import AjustesScreen from './screens/AjustesScreen';
import DestaquesScreen from './screens/DestaquesScreen';
import FestaScreen from './screens/FestaScreen';
import { festaParaContinuar, novaFesta, renomearNaFesta, renomearNasNoites, type Festa, type Noite } from './lib/festa';
import { registrarJogada, type Jogadas } from './lib/destaques';
import { useSalvo } from './lib/useSalvo';
import { AjustesProvider, useAjustes } from './lib/ajustes';
import { tocar } from './lib/sons';
import { useVoltar } from './lib/voltar';
import type { FichaDoJogo } from './games/tipos';
import { JOGOS, preCarregarJogos } from './games/registry';
import ProtecaoErro from './components/ProtecaoErro';
import AbrirJogo, { partidaGuardada } from './components/AbrirJogo';
import { trocarNome } from './lib/partida';
import { alternarPresenca, NINGUEM_FORA, quemEstaFora, type Ausentes } from './lib/presenca';
import { JogadoresProvider } from './components/Avatar';
import { migrarJogadores, type Jogador } from './lib/jogadores';
import { apagarDadosDoPerfil, carregar, perfilAtivo, salvar, usarPerfil } from './lib/storage';
import { registrarRecente } from './lib/menu';
import { criarPerfil, editarPerfil, perfisValidos, PERFIS_PADRAO, removerPerfil, type Perfil } from './lib/perfis';
import PerfisJanela from './components/PerfisJanela';
import PrimeiraVez from './components/PrimeiraVez';

// As telas possíveis. "jogo" leva junto qual brincadeira foi escolhida.
type Tela =
  | { nome: 'inicio' }
  | { nome: 'ajustes' }
  | { nome: 'destaques' }
  | { nome: 'festa' }
  | { nome: 'jogadores'; depois?: FichaDoJogo }
  | { nome: 'jogo'; jogo: FichaDoJogo; festa?: boolean };

export default function App() {
  // Perfis de grupo (Amigos, Família…). O perfil em uso decide quais jogadores e placares aparecem.
  const [perfisSalvos, setPerfis] = useSalvo<unknown>('perfis', PERFIS_PADRAO);
  const perfis = useMemo(() => perfisValidos(perfisSalvos), [perfisSalvos]);
  const [ativo, setAtivo] = useState(() => {
    const lista = perfisValidos(carregar<unknown>('perfis', PERFIS_PADRAO));
    const id = lista.some((p) => p.id === perfilAtivo()) ? perfilAtivo() : lista[0].id;
    usarPerfil(id);
    return id;
  });
  const [abrirJogadores, setAbrirJogadores] = useState(false); // perfil novo: já abre o cadastro

  function trocar(id: string, cadastrar = false) {
    usarPerfil(id);
    setAbrirJogadores(cadastrar);
    setAtivo(id);
  }

  function apagar(id: string) {
    const restantes = removerPerfil(perfis, id);
    if (restantes.length === perfis.length) return;
    if (id === ativo) trocar(restantes[0].id);
    apagarDadosDoPerfil(id);
    setPerfis(restantes);
  }

  const perfil = perfis.find((p) => p.id === ativo) ?? perfis[0];

  return (
    <AjustesProvider>
      {/* A "key" faz o app recomeçar do zero ao trocar de perfil (carrega os dados do perfil novo) */}
      <Telas
        key={ativo}
        perfil={perfil}
        perfis={perfis}
        comecarNosJogadores={abrirJogadores}
        aoTrocarPerfil={(id) => trocar(id)}
        aoCriarPerfil={(nome, emoji) => {
          const { perfis: novos, novo } = criarPerfil(perfis, nome, emoji);
          setPerfis(novos);
          trocar(novo.id, true);
        }}
        aoEditarPerfil={(id, nome, emoji) => setPerfis(editarPerfil(perfis, id, nome, emoji))}
        aoApagarPerfil={apagar}
      />
    </AjustesProvider>
  );
}

type PropsTelas = {
  perfil: Perfil;
  perfis: Perfil[];
  comecarNosJogadores: boolean;
  aoTrocarPerfil: (id: string) => void;
  aoCriarPerfil: (nome: string, emoji: string) => void;
  aoEditarPerfil: (id: string, nome: string, emoji: string) => void;
  aoApagarPerfil: (id: string) => void;
};

function Telas({ perfil, perfis, comecarNosJogadores, aoTrocarPerfil, aoCriarPerfil, aoEditarPerfil, aoApagarPerfil }: PropsTelas) {
  // O que está salvo pode estar no formato antigo (só nomes): migrarJogadores converte.
  const [salvos, setJogadores] = useSalvo<unknown>('jogadores', []);
  const jogadores = useMemo(() => migrarJogadores(salvos), [salvos]);
  const [tela, setTela] = useState<Tela>(comecarNosJogadores ? { nome: 'jogadores' } : { nome: 'inicio' });
  // 💤 Quem está no grupo mas não joga hoje. As brincadeiras só recebem os "nomes" de quem joga.
  const [ausentes, setAusentes] = useSalvo<Ausentes>('ausentes', NINGUEM_FORA);
  const fora = useMemo(() => quemEstaFora(ausentes, jogadores), [ausentes, jogadores, tela]); // eslint-disable-line
  const nomes = useMemo(() => jogadores.map((j) => j.nome).filter((n) => !fora.includes(n)), [jogadores, fora]);
  const mudarFora = (lista: string[]) => setAusentes({ nomes: lista, quando: Date.now() });
  const [verPerfis, setVerPerfis] = useState(false);
  const { ajustes, mudarAjustes } = useAjustes();
  // Brincadeiras que este perfil já abriu (para mostrar "como jogar" só na primeira vez)
  const [vistas, setVistas] = useSalvo<string[]>('menu:tutoriais', []);
  const irParaInicio = () => setTela({ nome: 'inicio' });
  // 🎉 Modo festa em andamento (null = sem festa). Fica guardado: se o app fechar, dá para continuar.
  const [festa, setFesta] = useSalvo<Festa | null>('festa:andamento', null);
  const pendente = useMemo(() => festaParaContinuar(festa, JOGOS.map((j) => j.id)), [festa]);
  const continuarFesta = (f: Festa) => { setFesta(f); setTela({ nome: 'festa' }); };
  const abrirFesta = () => { setFesta(novaFesta()); setTela({ nome: 'festa' }); };
  // Saiu de uma brincadeira da festa: hora de marcar quem ganhou
  const voltarParaFesta = () => {
    setFesta((f) => (f ? { ...f, fase: 'resultado' } : f));
    setTela({ nome: 'festa' });
  };

  // Botão voltar do celular nas telas simples. (Os jogos cuidam do próprio voltar.)
  useVoltar(tela.nome === 'ajustes' || tela.nome === 'jogadores' || tela.nome === 'destaques' ? irParaInicio : null);

  // Um "clique" baixinho em todo botão tocado.
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button:not([data-sem-som])')) tocar('toque');
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);

  // Depois que o app abre, baixa as brincadeiras em segundo plano
  useEffect(() => { preCarregarJogos(); }, []);

  // Guarda a brincadeira aberta em "Jogar de novo" (por perfil)
  useEffect(() => {
    if (tela.nome !== 'jogo') return;
    salvar('menu:recentes', registrarRecente(carregar<string[]>('menu:recentes', []), tela.jogo.id));
    salvar('menu:jogadas', registrarJogada(carregar<Jogadas | null>('menu:jogadas', null), tela.jogo.id)); // para os Destaques
  }, [tela]);

  // Volta para o topo da página a cada troca de tela.
  useEffect(() => { window.scrollTo(0, 0); }, [tela]);

  function escolherJogo(jogo: FichaDoJogo) {
    // Sem jogadores suficientes? Vai primeiro para o cadastro.
    // (Uma partida que parou no meio já tem os próprios jogadores.)
    if (nomes.length < jogo.minJogadores && !partidaGuardada(jogo.id)) {
      setTela({ nome: 'jogadores', depois: jogo });
    } else {
      setTela({ nome: 'jogo', jogo });
    }
  }

  // Avisa todos os jogos que alguém mudou de nome (para manter os pontos da pessoa).
  function renomear(antigo: string, novo: string) {
    for (const jogo of JOGOS) jogo.aoRenomearJogador?.(antigo, novo);
    for (const jogo of JOGOS) {
      const partida = partidaGuardada(jogo.id);
      if (partida) salvar(`${jogo.id}:partida`, trocarNome(partida, antigo, novo));
    }
    if (fora.includes(antigo)) mudarFora(fora.map((n) => (n === antigo ? novo : n)));
    if (pendente) setFesta(renomearNaFesta(pendente, antigo, novo));
    salvar('festa:noites', renomearNasNoites(carregar<Noite[]>('festa:noites', []), antigo, novo));
  }

  return (
    <JogadoresProvider jogadores={jogadores}>
    <main className="app">
      {tela.nome === 'inicio' && (
        <HomeScreen
          totalJogadores={nomes.length}
          totalFora={fora.length}
          aoEscolherJogo={escolherJogo}
          aoAbrirJogadores={() => setTela({ nome: 'jogadores' })}
          aoAbrirAjustes={() => setTela({ nome: 'ajustes' })}
          perfil={perfil}
          aoAbrirPerfis={() => setVerPerfis(true)}
          aoAbrirDestaques={() => setTela({ nome: 'destaques' })}
          aoAbrirFesta={abrirFesta}
          festa={pendente}
          jogadores={nomes}
          aoContinuarFesta={continuarFesta}
        />
      )}

      {tela.nome === 'festa' && festa && (
        <FestaScreen
          festa={festa}
          jogadores={nomes}
          aoMudar={setFesta}
          aoJogar={(jogo) => { setFesta({ ...festa, fase: 'jogando', interrompida: false }); setTela({ nome: 'jogo', jogo, festa: true }); }}
          aoSair={() => { setFesta(null); irParaInicio(); }}
          aoNovaFesta={abrirFesta}
          aoPausar={irParaInicio}
        />
      )}

      {tela.nome === 'destaques' && <DestaquesScreen perfil={perfil} jogadores={jogadores.map((j) => j.nome)} aoVoltar={irParaInicio} />}

      {tela.nome === 'inicio' && verPerfis && (
        <PerfisJanela
          perfis={perfis}
          ativo={perfil.id}
          aoTrocar={aoTrocarPerfil}
          aoCriar={aoCriarPerfil}
          aoEditar={aoEditarPerfil}
          aoApagar={(id) => { aoApagarPerfil(id); setVerPerfis(false); }}
          aoFechar={() => setVerPerfis(false)}
        />
      )}

      {tela.nome === 'ajustes' && <AjustesScreen aoVoltar={irParaInicio} />}

      {tela.nome === 'jogadores' && (
        <PlayersScreen
          perfil={perfil}
          jogadores={jogadores}
          aoMudar={(novos: Jogador[]) => {
            setJogadores(novos);
            // Quem saiu do grupo também sai da lista de "fora hoje"
            const ficam = fora.filter((n) => novos.some((j) => j.nome === n));
            if (ficam.length !== fora.length) mudarFora(ficam);
          }}
          fora={fora}
          aoAlternarPresenca={(nome) => mudarFora(alternarPresenca(fora, nome))}
          aoTodosVoltarem={() => mudarFora([])}
          aoRenomear={renomear}
          jogoDepois={tela.depois}
          aoVoltar={irParaInicio}
          aoContinuar={() => tela.depois && setTela({ nome: 'jogo', jogo: tela.depois })}
        />
      )}

      {tela.nome === 'jogo' && (
        // Se algo der errado dentro de uma brincadeira, mostra a tela de "Ops!" com volta ao início
        <ProtecaoErro key={tela.jogo.id} aoVoltar={tela.festa ? voltarParaFesta : irParaInicio}>
          <Suspense fallback={<Carregando />}>
            <AbrirJogo
              jogo={tela.jogo}
              jogadores={nomes}
              aoSair={tela.festa ? voltarParaFesta : irParaInicio}
              aoFaltarGente={() => setTela({ nome: 'jogadores', depois: tela.jogo })}
            />
          </Suspense>
        </ProtecaoErro>
      )}

      {tela.nome === 'jogo' && ajustes.dicasPrimeiraVez && tela.jogo.comoJogar && !vistas.includes(tela.jogo.id) && (
        <PrimeiraVez
          jogo={tela.jogo}
          aoFechar={() => setVistas([...vistas, tela.jogo.id])}
          aoDesligarDicas={() => { setVistas([...vistas, tela.jogo.id]); mudarAjustes({ dicasPrimeiraVez: false }); }}
        />
      )}
    </main>
    </JogadoresProvider>
  );
}

// Enquanto uma brincadeira carrega (quase sempre é instantâneo)
function Carregando() {
  return (
    <div className="tela tela-centro carregando">
      <div className="emoji-grande balancar">🎲</div>
      <p>Carregando…</p>
    </div>
  );
}
