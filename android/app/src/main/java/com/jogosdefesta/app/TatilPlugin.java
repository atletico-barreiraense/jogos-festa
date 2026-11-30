package com.jogosdefesta.app;

import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

/**
 * Plugin "Tatil": dá ao jogo acesso a duas coisas que só um app de verdade tem.
 *
 * 1) Resposta tátil do sistema (haptic feedback): o mesmo "toquinho" do teclado
 *    e dos gestos do Android. Diferente da vibração comum, funciona no modo
 *    silencioso (se a "resposta ao toque" estiver ligada nas configurações).
 *
 * 2) Manter a tela acesa durante a partida.
 *
 * 3) Informar a altura das barras do sistema e esconder as barras (tela cheia).
 *
 * O lado JavaScript fica em src/lib/nativo.ts.
 */
@CapacitorPlugin(name = "Tatil")
public class TatilPlugin extends Plugin {

    private final Handler handler = new Handler(Looper.getMainLooper());

    /** Traduz o nome do efeito (vindo do JavaScript) para a constante do Android. */
    private int constante(String efeito) {
        switch (efeito) {
            case "tick": // o mais leve de todos
                return Build.VERSION.SDK_INT >= 21 ? HapticFeedbackConstants.CLOCK_TICK : HapticFeedbackConstants.KEYBOARD_TAP;
            case "tecla": // como uma tecla do sistema
                return HapticFeedbackConstants.VIRTUAL_KEY;
            case "forte": // como segurar o dedo num ícone
                return HapticFeedbackConstants.LONG_PRESS;
            case "confirmar":
                return Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
            case "rejeitar":
                return Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
            case "tap":
            default: // como o teclado
                return HapticFeedbackConstants.KEYBOARD_TAP;
        }
    }

    /**
     * Toca uma sequência de efeitos.
     * Exemplo vindo do JavaScript: { passos: [ {efeito: "tap"}, {efeito: "tap", espera: 120} ] }
     * "espera" = milissegundos depois do passo anterior.
     */
    @PluginMethod
    public void tocar(PluginCall call) {
        JSArray passos = call.getArray("passos");
        if (passos == null) {
            call.reject("faltou a lista de passos");
            return;
        }
        final View tela = getBridge().getWebView();
        handler.removeCallbacksAndMessages(null); // uma sequência nova cancela a anterior
        long quando = 0;
        try {
            for (int i = 0; i < passos.length(); i++) {
                JSONObject passo = passos.getJSONObject(i);
                quando += Math.max(0, passo.optLong("espera", 0));
                final int efeito = constante(passo.optString("efeito", "tap"));
                handler.postDelayed(() -> tela.performHapticFeedback(efeito), quando);
            }
        } catch (Exception e) {
            call.reject("passos inválidos");
            return;
        }
        call.resolve();
    }

    /** Liga ou desliga "manter a tela acesa". Exemplo: { ligar: true } */
    @PluginMethod
    public void telaAcesa(PluginCall call) {
        final boolean ligar = Boolean.TRUE.equals(call.getBoolean("ligar", false));
        getActivity().runOnUiThread(() -> {
            if (ligar) {
                getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
        call.resolve();
    }

    /** Devolve a altura das barras do sistema (em px de CSS). */
    @PluginMethod
    public void obterInsets(PluginCall call) {
        JSObject r = new JSObject();
        r.put("topo", MainActivity.insetTopo);
        r.put("base", MainActivity.insetBase);
        r.put("esquerda", MainActivity.insetEsquerda);
        r.put("direita", MainActivity.insetDireita);
        call.resolve(r);
    }

    /**
     * Tela cheia: esconde as barras do sistema (elas voltam ao deslizar da borda).
     * Exemplo: { ligar: true }
     */
    @PluginMethod
    public void telaCheia(PluginCall call) {
        final boolean ligar = Boolean.TRUE.equals(call.getBoolean("ligar", false));
        getActivity().runOnUiThread(() -> {
            WindowInsetsControllerCompat controle =
                WindowCompat.getInsetsController(getActivity().getWindow(), getActivity().getWindow().getDecorView());
            if (ligar) {
                controle.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controle.hide(WindowInsetsCompat.Type.systemBars());
            } else {
                controle.show(WindowInsetsCompat.Type.systemBars());
            }
        });
        call.resolve();
    }
}
