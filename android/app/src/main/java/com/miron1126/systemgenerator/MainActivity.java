package com.miron1126.systemgenerator;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;

/**
 * System Generator для Android: игра (папка web/ репозитория) лежит в assets/www
 * и показывается во весь экран в WebView.
 *
 * Этот же код в виде байт-кода Dalvik собирает tools/build_apk.py — держите их одинаковыми.
 */
public class MainActivity extends Activity {
    private WebView web;

    /** IMMERSIVE_STICKY | LAYOUT_FULLSCREEN | LAYOUT_HIDE_NAVIGATION | LAYOUT_STABLE | FULLSCREEN | HIDE_NAVIGATION */
    private static final int IMMERSIVE = 0x1706;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView v = new WebView(this);
        web = v;
        v.setBackgroundColor(0xFF000000);
        WebSettings s = v.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // сохранение игры (localStorage)
        s.setMediaPlaybackRequiresUserGesture(false); // звуки и музыка
        s.setTextZoom(100);                           // крупный системный шрифт не ломает вёрстку
        s.setUserAgentString(s.getUserAgentString() + " SystemGenerator-Android/" + BuildConfig.VERSION_NAME);
        v.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(v);
        hideSystemUi();
        v.loadUrl("file:///android_asset/www/index.html");
    }

    @SuppressWarnings("deprecation")
    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(IMMERSIVE);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.SG&&SG.resume&&SG.resume()", null);
        }
        hideSystemUi();
    }

    @Override
    protected void onPause() {
        if (web != null) {
            // игра сохраняется и выключает звук до ухода в фон
            web.evaluateJavascript("window.SG&&SG.pause&&SG.pause()", null);
            web.onPause();
        }
        super.onPause();
    }

    /** «Назад» обрабатывает сама игра; если закрывать нечего — приложение уходит в фон. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web != null) {
            web.evaluateJavascript("(function(){try{return!!(window.SG&&SG.back&&SG.back())}catch(e){return false}})()", new Back(this));
            return;
        }
        super.onBackPressed();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    static final class Back implements ValueCallback<String> {
        final MainActivity a;

        Back(MainActivity a) {
            this.a = a;
        }

        @Override
        public void onReceiveValue(String value) {
            if (!"true".equals(value)) a.moveTaskToBack(true);
        }
    }
}
