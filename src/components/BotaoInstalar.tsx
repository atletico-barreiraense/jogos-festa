import { useEffect, useState } from 'react';
import Botao from './Botao';
import { ehAppNativo } from '../lib/nativo';

// O navegador (Chrome/Android) avisa quando o app pode ser instalado,
// com o evento "beforeinstallprompt". Guardamos esse aviso e mostramos
// um botão. No iPhone isso não existe: lá se instala pelo menu
// "Compartilhar > Adicionar à Tela de Início".
type EventoInstalar = Event & { prompt: () => Promise<void> };

export default function BotaoInstalar() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);

  useEffect(() => {
    const aoPoderInstalar = (e: Event) => {
      e.preventDefault(); // impede o aviso automático; usamos o nosso botão
      setEvento(e as EventoInstalar);
    };
    const aoInstalar = () => setEvento(null);
    window.addEventListener('beforeinstallprompt', aoPoderInstalar);
    window.addEventListener('appinstalled', aoInstalar);
    return () => {
      window.removeEventListener('beforeinstallprompt', aoPoderInstalar);
      window.removeEventListener('appinstalled', aoInstalar);
    };
  }, []);

  if (!evento || ehAppNativo) return null; // já instalado, navegador sem suporte ou app Android

  return (
    <Botao cor="fantasma" onClick={async () => { await evento.prompt(); setEvento(null); }}>
      📲 Instalar o app no celular
    </Botao>
  );
}
