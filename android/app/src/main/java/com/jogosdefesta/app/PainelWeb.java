package com.jogosdefesta.app;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.Bridge;

import org.json.JSONObject;

/**
 * A página do painel da TV: o mesmo app, aberto com "?tv" no endereço.
 * Os arquivos vêm de dentro do app (pelo servidor local do Capacitor), sem internet.
 */
class PainelWeb {

    private final WebView web;
    private boolean pronta = false;
    private String ultimo = null; // a mensagem mais nova (entregue quando a página abrir)

    @SuppressLint("SetJavaScriptEnabled") // só abre as páginas do próprio app
    PainelWeb(Context contexto, Bridge bridge) {
        web = new WebView(contexto);
        web.setBackgroundColor(Color.rgb(18, 10, 46));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest pedido) {
                return bridge.getLocalServer().shouldInterceptRequest(pedido);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                return true; // o painel nunca sai da própria página
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                pronta = true;
                entregar();
            }
        });
        web.loadUrl(bridge.getLocalUrl() + "/?tv=1");
    }

    WebView view() {
        return web;
    }

    /** Chamar na linha principal (UI). */
    void enviar(String dados) {
        ultimo = dados;
        entregar();
    }

    private void entregar() {
        if (!pronta || ultimo == null) return;
        web.evaluateJavascript("window.__painelDaTv && window.__painelDaTv(" + JSONObject.quote(ultimo) + ")", null);
    }

    void destruir() {
        pronta = false;
        web.destroy();
    }
}
