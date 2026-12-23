package com.jogosdefesta.app;

import android.app.ActivityOptions;
import android.content.Context;
import android.content.Intent;
import android.graphics.Point;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.Display;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.lang.ref.WeakReference;

/**
 * Plugin "SegundaTela": celular + TV juntos.
 * Quando o celular é ligado numa TV (cabo, Smart View ou DeX), abre nela o painel com o placar,
 * o tempo e de quem é a vez. O jogo, com os segredos, continua só no celular.
 *
 * Tenta primeiro a "apresentação" (PainelPresentation); se a tela recusar, abre uma janela comum
 * nela (PainelActivity). Se o próprio jogo estiver na TV (janela do DeX), o painel não abre.
 *
 * O lado JavaScript fica em src/lib/segundaTela.ts e src/lib/painel.ts.
 */
@CapacitorPlugin(name = "SegundaTela")
public class SegundaTelaPlugin extends Plugin implements DisplayManager.DisplayListener {

    private final Handler handler = new Handler(Looper.getMainLooper());
    private DisplayManager telas;
    private PainelPresentation apresentacao;
    private PainelActivity janela;
    private boolean abrindoJanela = false;
    private int telaDoPainel = -1;
    private boolean ligado = false;    // o JavaScript liga, conforme o ajuste salvo
    private boolean visivel = true;    // o jogo está na frente (e não em segundo plano)
    private boolean falhou = false;
    private String ultimo = null;      // última mensagem do jogo

    @Override
    public void load() {
        PainelActivity.dono = new WeakReference<>(this);
        telas = (DisplayManager) getContext().getSystemService(Context.DISPLAY_SERVICE);
        telas.registerDisplayListener(this, handler);
    }

    // ---------- Chamadas do JavaScript ----------

    /** Liga ou desliga o painel. Exemplo: { ligar: true } */
    @PluginMethod
    public void ligar(PluginCall call) {
        final boolean ligar = Boolean.TRUE.equals(call.getBoolean("ligar", false));
        handler.post(() -> {
            ligado = ligar;
            falhou = false;
            atualizar();
            call.resolve();
        });
    }

    /** O que a TV deve mostrar (texto JSON montado em painel.ts). */
    @PluginMethod
    public void enviar(PluginCall call) {
        final String dados = call.getString("dados");
        handler.post(() -> {
            ultimo = dados;
            if (dados != null) {
                if (apresentacao != null) apresentacao.enviar(dados);
                if (janela != null) janela.enviar(dados);
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void situacao(PluginCall call) {
        handler.post(() -> call.resolve(montarSituacao()));
    }

    // ---------- Abrir e fechar ----------

    private boolean jogoNaTv() {
        return telaDoJogo() != Display.DEFAULT_DISPLAY;
    }

    @SuppressWarnings("deprecation") // getDefaultDisplay: funciona em todas as versões que o app aceita
    private int telaDoJogo() {
        return getActivity().getWindowManager().getDefaultDisplay().getDisplayId();
    }

    /** A TV ou o monitor ligado ao celular (ou null). */
    private Display acharTv() {
        for (Display d : telas.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) {
            if (d.getDisplayId() != Display.DEFAULT_DISPLAY && d.isValid()) return d;
        }
        // Telas que não se dizem "de apresentação": só valem as grandes e deitadas
        // (assim a telinha de fora dos celulares dobráveis não conta).
        for (Display d : telas.getDisplays()) {
            if (d.getDisplayId() == Display.DEFAULT_DISPLAY || !d.isValid()) continue;
            if ((d.getFlags() & Display.FLAG_PRIVATE) != 0) continue;
            Point tamanho = new Point();
            d.getRealSize(tamanho);
            if (tamanho.x >= 1200 && tamanho.x > tamanho.y) return d;
        }
        return null;
    }

    /** Deixa o painel do jeito que deveria estar agora: aberto na TV certa, ou fechado. */
    private void atualizar() {
        if (getActivity() == null || getActivity().isFinishing()) return;
        Display tv = jogoNaTv() ? null : acharTv();
        if (tv == null) falhou = false;
        boolean aberto = apresentacao != null || janela != null || abrindoJanela;
        if (aberto && (tv == null || !ligado || tv.getDisplayId() != telaDoPainel)) {
            fechar();
            aberto = false;
        }
        // Em segundo plano, a apresentação sai da TV (a janela comum é independente e pode ficar)
        if (!visivel && apresentacao != null) {
            fechar();
            aberto = false;
        }
        if (tv != null && ligado && visivel && !aberto && !falhou) abrir(tv);
        avisar();
    }

    private void abrir(Display tv) {
        telaDoPainel = tv.getDisplayId();
        try {
            apresentacao = new PainelPresentation(getActivity(), tv, getBridge(), ultimo);
            apresentacao.setOnDismissListener((d) -> {
                PainelPresentation p = (PainelPresentation) d;
                p.destruir();
                if (apresentacao == p) { // a TV foi desligada
                    apresentacao = null;
                    handler.post(this::atualizar);
                }
            });
            apresentacao.show();
            return;
        } catch (RuntimeException e) { // ex.: InvalidDisplayException
            if (apresentacao != null) apresentacao.destruir();
            apresentacao = null;
        }
        // Plano B: uma janela comum, aberta direto na TV
        if (Build.VERSION.SDK_INT < 26) {
            falhou = true;
            return;
        }
        try {
            Intent intent = new Intent(getActivity(), PainelActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ActivityOptions opcoes = ActivityOptions.makeBasic();
            opcoes.setLaunchDisplayId(telaDoPainel);
            abrindoJanela = true;
            getActivity().startActivity(intent, opcoes.toBundle());
            handler.postDelayed(conferirJanela, 5000);
        } catch (RuntimeException e) { // ex.: SecurityException
            abrindoJanela = false;
            falhou = true;
        }
    }

    /** A janela não apareceu? Avisa no celular, em vez de ficar tentando. */
    private final Runnable conferirJanela = () -> {
        if (!abrindoJanela) return;
        abrindoJanela = false;
        falhou = true;
        avisar();
    };

    private void fechar() {
        PainelPresentation p = apresentacao;
        apresentacao = null;
        if (p != null) p.dismiss();
        handler.removeCallbacks(conferirJanela);
        abrindoJanela = false;
        PainelActivity j = janela;
        janela = null;
        if (j != null) j.finish();
        telaDoPainel = -1;
    }

    // ---------- A janela comum avisa quando abre e fecha ----------

    boolean querPainel() {
        return ligado && abrindoJanela;
    }

    void janelaAbriu(PainelActivity nova) {
        handler.removeCallbacks(conferirJanela);
        abrindoJanela = false;
        janela = nova;
        if (ultimo != null) nova.enviar(ultimo);
        avisar();
    }

    void janelaFechou(PainelActivity antiga) {
        if (janela != antiga) return;
        janela = null;
        // Fechada pela pessoa na TV: não insiste (dá para religar pelo app)
        falhou = !jogoNaTv() && acharTv() != null;
        handler.post(this::atualizar);
    }

    // ---------- Avisos para o jogo ----------

    private JSObject montarSituacao() {
        boolean naTv = jogoNaTv();
        JSObject r = new JSObject();
        r.put("temTela", !naTv && acharTv() != null);
        r.put("aberto", apresentacao != null || janela != null);
        r.put("appNaTv", naTv);
        r.put("falhou", falhou);
        return r;
    }

    private void avisar() {
        notifyListeners("mudou", montarSituacao());
    }

    // ---------- Mudanças no aparelho ----------

    @Override
    public void onDisplayAdded(int id) {
        falhou = false;
        handler.postDelayed(this::atualizar, 800); // a TV leva um instante para ficar pronta
    }

    @Override
    public void onDisplayRemoved(int id) {
        atualizar();
    }

    @Override
    public void onDisplayChanged(int id) {
        // Muda também com o brilho e a rotação: nada a fazer aqui
    }

    @Override
    protected void handleOnStart() {
        visivel = true;
        handler.post(this::atualizar);
    }

    @Override
    protected void handleOnStop() {
        visivel = false;
        handler.post(this::atualizar);
    }

    @Override
    protected void handleOnDestroy() {
        telas.unregisterDisplayListener(this);
        handler.removeCallbacksAndMessages(null);
        fechar();
    }
}
