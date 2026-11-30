package com.jogosdefesta.app;

import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Nosso plugin precisa ser registrado antes de o app começar
        registerPlugin(TatilPlugin.class);
        super.onCreate(savedInstanceState);

        // Botão "voltar" do Android: repassa para o jogo, como num navegador.
        // O jogo decide o que fazer (abrir a pausa, fechar uma janela, voltar uma tela…).
        // Se o jogo não tiver para onde voltar (tela inicial), o app vai para segundo plano.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView tela = getBridge().getWebView();
                if (tela.canGoBack()) {
                    tela.goBack();
                } else {
                    moveTaskToBack(true);
                }
            }
        });
    }
}
