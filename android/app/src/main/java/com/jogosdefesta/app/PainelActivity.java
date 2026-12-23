package com.jogosdefesta.app;

import android.app.Activity;
import android.os.Bundle;
import android.view.Display;
import android.view.WindowManager;

import com.getcapacitor.Bridge;

import java.lang.ref.WeakReference;

/**
 * O painel como uma janela comum, aberta direto na TV. É o plano B:
 * algumas telas (como a mesa de trabalho do DeX) podem recusar a "apresentação".
 */
public class PainelActivity extends Activity {

    /** Quem abriu (o plugin preenche antes de abrir a janela). */
    static WeakReference<SegundaTelaPlugin> dono = new WeakReference<>(null);

    private PainelWeb painel;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        SegundaTelaPlugin plugin = dono.get();
        Bridge bridge = plugin == null ? null : plugin.getBridge();
        if (bridge == null || !plugin.querPainel() || noCelular()) { // nunca cobre a tela do jogo
            finish();
            return;
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        painel = new PainelWeb(this, bridge);
        setContentView(painel.view());
        plugin.janelaAbriu(this);
    }

    @Override
    public void onConfigurationChanged(android.content.res.Configuration nova) {
        super.onConfigurationChanged(nova);
        if (noCelular()) finish(); // desligaram a TV: o Android traz a janela para o celular, e ela se fecha
    }

    private boolean noCelular() {
        return getWindowManager().getDefaultDisplay().getDisplayId() == Display.DEFAULT_DISPLAY;
    }

    void enviar(String dados) {
        if (painel != null) painel.enviar(dados);
    }

    @Override
    protected void onDestroy() {
        if (painel != null) painel.destruir();
        painel = null;
        SegundaTelaPlugin plugin = dono.get();
        if (plugin != null) plugin.janelaFechou(this);
        super.onDestroy();
    }
}
