package com.jogosdefesta.app;

import android.app.Presentation;
import android.content.Context;
import android.os.Bundle;
import android.view.Display;
import android.view.WindowManager;

import com.getcapacitor.Bridge;

/** O painel como "apresentação": o jeito do Android de mostrar outra coisa numa segunda tela. */
class PainelPresentation extends Presentation {

    private final Bridge bridge;
    private PainelWeb painel;
    private String primeira;

    PainelPresentation(Context contexto, Display tela, Bridge bridge, String primeira) {
        super(contexto, tela, android.R.style.Theme_Black_NoTitleBar_Fullscreen);
        this.bridge = bridge;
        this.primeira = primeira;
        setCancelable(false);
    }

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        // O teclado e os toques continuam indo para o jogo, no celular
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
            | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
            | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        painel = new PainelWeb(getContext(), bridge);
        setContentView(painel.view());
        if (primeira != null) painel.enviar(primeira);
        primeira = null;
    }

    void enviar(String dados) {
        if (painel != null) painel.enviar(dados);
    }

    void destruir() {
        if (painel != null) painel.destruir();
        painel = null;
    }
}
