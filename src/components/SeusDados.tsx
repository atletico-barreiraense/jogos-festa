import { useState } from 'react';
import Botao from './Botao';
import Janela from './Janela';
import Confirmar from './Confirmar';
import { aplicarBackup, apagarTudo, gerarBackup, lerBackup, type LeituraBackup } from '../lib/backup';

type Aberta = null | 'copiado' | 'mostrar' | 'restaurar' | 'confirmar-restaurar' | 'confirmar-apagar';

// Seção "Seus dados" dos Ajustes: backup, restaurar e apagar tudo.
export default function SeusDados() {
  const [aberta, setAberta] = useState<Aberta>(null);
  const [texto, setTexto] = useState('');
  const [leitura, setLeitura] = useState<LeituraBackup | null>(null);

  async function copiar() {
    const backup = gerarBackup();
    try {
      await navigator.clipboard.writeText(backup);
      setAberta('copiado');
    } catch {
      // Sem permissão para copiar: mostra o texto para copiar à mão
      setTexto(backup);
      setAberta('mostrar');
    }
  }

  async function compartilhar() {
    try {
      await navigator.share({ title: 'Backup do Jogos de Festa', text: gerarBackup() });
    } catch {
      /* cancelou */
    }
  }

  function conferir() {
    const r = lerBackup(texto);
    setLeitura(r);
    if (r.ok) setAberta('confirmar-restaurar');
  }

  return (
    <section className="cartao">
      <span className="rotulo">💾 Seus dados</span>
      <p className="sutil" style={{ marginBottom: 10 }}>
        Jogadores, placares, históricos, categorias e times ficam só neste aparelho.
        Use o backup para levar tudo para o app, o site ou outro celular.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Botao cor="branco" onClick={copiar}>📤 Copiar backup</Botao>
        {typeof navigator.share === 'function' && <Botao cor="fantasma" onClick={compartilhar}>📨 Enviar backup (WhatsApp, e-mail…)</Botao>}
        <Botao cor="fantasma" onClick={() => { setTexto(''); setLeitura(null); setAberta('restaurar'); }}>📥 Restaurar backup</Botao>
        <button className="opcao" style={{ flex: 'none' }} onClick={() => setAberta('confirmar-apagar')}>🗑️ Apagar todos os dados</button>
      </div>

      {aberta === 'copiado' && (
        <Janela titulo="✅ Backup copiado!" aoFechar={() => setAberta(null)}>
          <p style={{ textAlign: 'center' }}>
            Agora, no outro lugar (app, site ou outro celular), vá em <strong>⚙️ Ajustes → 📥 Restaurar backup</strong> e cole.
          </p>
          <Botao onClick={() => setAberta(null)}>Entendi!</Botao>
        </Janela>
      )}

      {aberta === 'mostrar' && (
        <Janela titulo="📤 Seu backup" aoFechar={() => setAberta(null)}>
          <p>Selecione todo o texto abaixo e copie:</p>
          <textarea className="campo" readOnly value={texto} rows={6} onFocus={(e) => e.currentTarget.select()} style={{ fontSize: '.8rem' }} />
          <Botao onClick={() => setAberta(null)}>Pronto</Botao>
        </Janela>
      )}

      {aberta === 'restaurar' && (
        <Janela titulo="📥 Restaurar backup" aoFechar={() => setAberta(null)}>
          <p>Cole aqui o texto do backup:</p>
          <textarea
            className="campo"
            value={texto}
            onChange={(e) => { setTexto(e.target.value); setLeitura(null); }}
            rows={6}
            placeholder='{"tipo":"jogos-de-festa-backup", …}'
            style={{ fontSize: '.8rem' }}
            aria-label="Texto do backup"
          />
          {leitura && !leitura.ok && <p className="aviso">⚠️ {leitura.erro}</p>}
          <Botao cor="verde" disabled={!texto.trim()} onClick={conferir}>Conferir backup</Botao>
          <Botao cor="branco" onClick={() => setAberta(null)}>Cancelar</Botao>
        </Janela>
      )}

      {aberta === 'confirmar-restaurar' && leitura?.ok && (
        <Confirmar
          titulo="📥 Restaurar?"
          mensagem={`Backup com ${leitura.jogadores} ${leitura.jogadores === 1 ? 'jogador' : 'jogadores'}${
            leitura.criadoEm ? `, de ${new Date(leitura.criadoEm).toLocaleDateString('pt-BR')}` : ''
          }. Os dados atuais deste aparelho serão trocados pelos do backup.`}
          textoSim="Sim, restaurar"
          aoConfirmar={() => {
            if (aplicarBackup(leitura.dados)) return location.reload();
            setLeitura({ ok: false, erro: 'Não coube neste aparelho. Nada mudou: seus dados continuam aqui.' });
            setAberta('restaurar');
          }}
          aoCancelar={() => setAberta('restaurar')}
        />
      )}

      {aberta === 'confirmar-apagar' && (
        <Confirmar
          titulo="🗑️ Apagar tudo?"
          mensagem="Jogadores, placares, históricos, categorias e times deste aparelho serão apagados. Não dá para desfazer (a não ser que você tenha um backup)."
          textoSim="Sim, apagar tudo"
          aoConfirmar={() => { apagarTudo(); location.reload(); }}
          aoCancelar={() => setAberta(null)}
        />
      )}
    </section>
  );
}
