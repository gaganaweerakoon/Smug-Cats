package com.gaganaweerakoon.smugcats;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.WindowInsetsController;
import android.view.WindowManager.LayoutParams;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

@SuppressWarnings("deprecation")
public final class GameActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private static final int OPEN = 11, SAVE = 12;
    private WebView game;
    private ValueCallback<Uri[]> picker;
    private byte[] pending;
    private int left, top, right, bottom;
    private boolean pageReady;

    private void updateSafeArea() {
        if (!pageReady) return;
        game.evaluateJavascript("(()=>{const s=document.documentElement.style,d=window.devicePixelRatio||1;" +
            "s.setProperty('--native-left',"+left+"/d+'px');" +
            "s.setProperty('--native-top',"+top+"/d+'px');" +
            "s.setProperty('--native-right',"+right+"/d+'px');" +
            "s.setProperty('--native-bottom',"+bottom+"/d+'px');" +
            "window.dispatchEvent(new Event('resize'))})()", null);
    }

    // A closed local origin gives the game persistent DOM storage and IndexedDB.
    // No network, arbitrary files, content providers or remote navigation.
    private final class LocalFiles extends WebViewClient {
        @Override public void onPageFinished(WebView view, String url) {
            pageReady = (ORIGIN + "index.html").equals(url);
            updateSafeArea();
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (url.startsWith(ORIGIN) && request.getMethod().equals("GET")) {
                String path = url.substring(ORIGIN.length());
                if (path.equals("index.html") || path.matches("assets/(heroes/|sprites/)?[a-zA-Z0-9_-]+[.](webp|avif|woff2|mp3|png|jpg)")) {
                    String mime = path.endsWith(".html") ? "text/html" :
                        path.endsWith(".woff2") ? "font/woff2" :
                        path.endsWith(".mp3") ? "audio/mpeg" :
                        path.endsWith(".jpg") ? "image/jpeg" :
                        "image/" + path.substring(path.lastIndexOf('.') + 1);
                    try {
                        return new WebResourceResponse(mime, mime.equals("text/html") ? "utf-8" : null,
                            200, "OK", Collections.singletonMap("Cache-Control","no-store"), getAssets().open(path));
                    } catch (IOException unavailable) { /* report a local 404 below */ }
                }
            }
            return new WebResourceResponse("text/plain","utf-8",404,"Not found",
                Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
        }
    }

    private void immerse() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
            return;
        }
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immerse();
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 28) {
            LayoutParams layout = getWindow().getAttributes();
            layout.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(layout);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        game = new WebView(this);
        game.setBackgroundColor(0xff071322);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new LocalFiles());
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (picker != null || pending != null) return false;
                picker = result;
                String mime = "application/json";
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(mime), OPEN);
                } catch (android.content.ActivityNotFoundException e) {
                    picker.onReceiveValue(null);
                    picker = null;
                }
                return true;
            }
        });
        game.addJavascriptInterface(new Exporter(),"SmugFiles");
        // Keep artwork edge-to-edge. Only the game's controls need cutout clearance.
        if (Build.VERSION.SDK_INT >= 28) {
            game.setOnApplyWindowInsetsListener((view, insets) -> {
                DisplayCutout cutout = insets.getDisplayCutout();
                int l = cutout == null ? 0 : cutout.getSafeInsetLeft();
                int t = cutout == null ? 0 : cutout.getSafeInsetTop();
                int r = cutout == null ? 0 : cutout.getSafeInsetRight();
                int b = cutout == null ? 0 : cutout.getSafeInsetBottom();
                if (left != l || top != t || right != r || bottom != b) {
                    left = l;
                    top = t;
                    right = r;
                    bottom = b;
                    updateSafeArea();
                }
                return view.onApplyWindowInsets(insets);
            });
        }
        setContentView(game);
        immerse();
        game.loadUrl(ORIGIN + "index.html");
    }

    public final class Exporter {
        @JavascriptInterface public void save(String name, String encoded) {
            if (name == null || !name.matches("[A-Za-z0-9_-]{1,100}[.]json") ||
                encoded == null || encoded.length() > 6000000) return;
            final byte[] bytes;
            try { bytes = Base64.decode(encoded, Base64.DEFAULT); }
            catch (IllegalArgumentException badData) { return; }
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || picker != null || pending != null) return;
                pending = bytes;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json")
                        .putExtra(Intent.EXTRA_TITLE,name), SAVE);
                } catch (android.content.ActivityNotFoundException e) {
                    pending = null;
                    notice("No document picker available.");
                }
            });
        }
    }

    private void notice(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request,result,data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (request == OPEN && picker != null) {
            picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picker = null;
        } else if (request == SAVE && pending != null) {
            final byte[] bytes = pending;
            pending = null;
            if (uri == null) return;
            final Uri destination = uri;
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(destination,"wt")) {
                    if (out == null) throw new IOException();
                    out.write(bytes);
                } catch (IOException | SecurityException error) {
                    runOnUiThread(() -> notice("Could not save this file."));
                    return;
                }
                runOnUiThread(() -> notice("File saved."));
            }).start();
        }
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("(()=>{if(typeof G==='undefined'||G.scene==='home'&&!document.getElementById('cat-studio')?.open)return false;backInGame();return true})()",
            handled -> { if (!"true".equals(handled)) moveTaskToBack(true); });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("if(typeof suspendGame==='function')suspendGame()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        immerse();
    }
    @Override protected void onDestroy() {
        if (picker != null) picker.onReceiveValue(null);
        game.removeJavascriptInterface("SmugFiles");
        game.destroy();
        super.onDestroy();
    }
}
