package com.jogosdefesta.app;

import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.Window;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

import java.util.Locale;

public class MainActivity extends BridgeActivity {

    // Altura das barras do sistema (em "px de CSS"), para o jogo não colocar nada embaixo delas.
    // O TatilPlugin entrega esses valores para o JavaScript.
    static float insetTopo = 0, insetBase = 0, insetEsquerda = 0, insetDireita = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Nossos plugins precisam ser registrados antes de o app começar
        registerPlugin(TatilPlugin.class);
        registerPlugin(SegundaTelaPlugin.class); // painel na TV
        super.onCreate(savedInstanceState);

        ajustarOrientacao(getResources().getConfiguration());
        telaDePontaAPonta();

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

    @Override
    public void onConfigurationChanged(Configuration nova) {
        super.onConfigurationChanged(nova);
        ajustarOrientacao(nova); // ex.: o celular foi ligado ou desligado da TV
    }

    /**
     * No celular, o jogo fica sempre em pé. No tablet, no Samsung DeX ou em outra tela
     * (monitor, TV), ele fica livre para usar a tela deitada inteira.
     */
    private void ajustarOrientacao(Configuration config) {
        boolean modoMesa = (config.uiMode & Configuration.UI_MODE_TYPE_MASK) == Configuration.UI_MODE_TYPE_DESK;
        boolean telaGrande = config.smallestScreenWidthDp >= 600;
        boolean outraTela = false;
        if (Build.VERSION.SDK_INT >= 30) {
            Display tela = getDisplay();
            outraTela = tela != null && tela.getDisplayId() != Display.DEFAULT_DISPLAY;
        }
        int desejada = (modoMesa || telaGrande || outraTela)
            ? ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
            : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
        if (getRequestedOrientation() != desejada) setRequestedOrientation(desejada);
    }

    /**
     * "Tela de ponta a ponta": o jogo é desenhado também por baixo das barras do sistema
     * (hora/bateria em cima e navegação embaixo), que ficam transparentes.
     * Assim, quando a tela do jogo muda de cor, a tela INTEIRA muda junto.
     */
    private void telaDePontaAPonta() {
        Window janela = getWindow();
        WindowCompat.setDecorFitsSystemWindows(janela, false);
        janela.setStatusBarColor(Color.TRANSPARENT);
        janela.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) {
            // Sem a "película" que o Android coloca atrás da barra de navegação
            janela.setStatusBarContrastEnforced(false);
            janela.setNavigationBarContrastEnforced(false);
        }
        // Ícones das barras em branco (o fundo do jogo é escuro/colorido)
        WindowInsetsControllerCompat controle = WindowCompat.getInsetsController(janela, janela.getDecorView());
        controle.setAppearanceLightStatusBars(false);
        controle.setAppearanceLightNavigationBars(false);

        // Mede as barras e avisa o jogo (sempre que mudarem)
        final WebView tela = getBridge().getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(tela, (v, insets) -> {
            Insets barras = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            float densidade = getResources().getDisplayMetrics().density;
            insetTopo = barras.top / densidade;
            insetBase = barras.bottom / densidade;
            insetEsquerda = barras.left / densidade;
            insetDireita = barras.right / densidade;
            enviarInsets(tela);
            return insets;
        });
    }

    /** Manda as alturas das barras para o JavaScript (se a página já estiver pronta). */
    static void enviarInsets(WebView tela) {
        String js = String.format(Locale.US,
            "window.__definirInsets && window.__definirInsets(%.1f, %.1f, %.1f, %.1f)",
            insetTopo, insetBase, insetEsquerda, insetDireita);
        tela.post(() -> tela.evaluateJavascript(js, null));
    }
}
