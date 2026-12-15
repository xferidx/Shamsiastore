package io.github.xferidx.shamsia;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.net.NetworkRequest;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import android.os.CancellationSignal;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import org.json.JSONObject;

/**
 * Shamsia Store 2.0: a native app shell around the Shamsia Store web app.
 *
 * What the app adds over the website:
 *  - Offline mode: the site files and the Firebase libraries ship inside the APK, every file the
 *    app downloads is kept on the phone, and Firestore keeps its own offline copy of the catalog,
 *    so the calculator, comparison, datasheet library and awards open with no internet.
 *  - A native offline banner, the Android share sheet for products and the app,
 *    launcher shortcuts (Calculator, Compare, Awards) and native file picking for dealer photos.
 *  - WhatsApp, phone, maps, email and outside links open in their own apps.
 */
public class MainActivity extends Activity {

    static final String HOST = "xferidx.github.io";
    static final String BASE = "https://xferidx.github.io/Shamsiastore/";
    static final String START = BASE + "?src=app";
    static final String FB_CDN = "https://www.gstatic.com/firebasejs/";
    static final int FILE_REQ = 7;

    WebView web;
    TextView banner;
    ValueCallback<Uri[]> fileCb;
    ConnectivityManager cm;
    ConnectivityManager.NetworkCallback netCb;
    final Handler ui = new Handler(Looper.getMainLooper());
    volatile boolean online = true;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        online = checkOnline();

        FrameLayout root = new FrameLayout(this);
        // Android 15 draws apps edge to edge; keep the page clear of the status and navigation bars.
        root.setFitsSystemWindows(true);
        root.setBackgroundColor(getResources().getColor(R.color.primary));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        banner = new TextView(this);
        banner.setText(getString(R.string.offline_banner));
        banner.setTextColor(Color.WHITE);
        banner.setTypeface(Typeface.DEFAULT_BOLD);
        banner.setTextSize(13);
        banner.setGravity(Gravity.CENTER);
        int pad = (int) (8 * getResources().getDisplayMetrics().density);
        banner.setPadding(pad, pad, pad, pad);
        banner.setBackgroundColor(0xEE8A5A00);
        banner.setVisibility(online ? View.GONE : View.VISIBLE);
        FrameLayout.LayoutParams bl = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        bl.gravity = Gravity.TOP;
        root.addView(banner, bl);
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " ShamsiaApp/" + BuildConfig.VERSION_NAME);

        web.addJavascriptInterface(new Bridge(), "ShamsiaApp");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());

        registerNet();

        if (saved != null && web.restoreState(saved) != null) return;
        web.loadUrl(urlFromIntent(getIntent()));
    }

    // ---------- intents and shortcuts ----------

    String urlFromIntent(Intent i) {
        Uri d = i != null ? i.getData() : null;
        if (d != null && isOurs(d)) {
            String frag = d.getFragment();
            return START + (frag != null && frag.length() > 0 ? "#" + frag : "");
        }
        return START;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent.getData() != null) web.loadUrl(urlFromIntent(intent));
    }

    static boolean isOurs(Uri u) {
        String path = u.getPath() == null ? "" : u.getPath();
        return "https".equals(u.getScheme()) && HOST.equalsIgnoreCase(u.getHost())
                && path.startsWith("/Shamsiastore");
    }

    // ---------- connectivity ----------

    boolean checkOnline() {
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                Network n = cm.getActiveNetwork();
                NetworkCapabilities c = n == null ? null : cm.getNetworkCapabilities(n);
                return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
            }
            NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    void registerNet() {
        netCb = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(Network n) { refreshNet(); }
            @Override public void onLost(Network n) { refreshNet(); }
        };
        try {
            cm.registerNetworkCallback(new NetworkRequest.Builder()
                    .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build(), netCb);
        } catch (Exception ignored) { }
    }

    void refreshNet() {
        ui.postDelayed(new Runnable() {
            @Override public void run() {
                boolean was = online;
                online = checkOnline();
                banner.setVisibility(online ? View.GONE : View.VISIBLE);
                web.evaluateJavascript("window.dispatchEvent(new Event('" + (online ? "online" : "offline") + "'))", null);
                if (online && !was) Toast.makeText(MainActivity.this, R.string.back_online, Toast.LENGTH_SHORT).show();
            }
        }, 300);
    }

    // ---------- offline file store ----------

    /** Maps a URL the page asks for to a key under assets/site/ and the offline store, or null. */
    static String keyFor(Uri u) {
        String url = u.getScheme() + "://" + u.getHost() + (u.getPath() == null ? "" : u.getPath());
        if (url.startsWith(BASE)) {
            String k = url.substring(BASE.length());
            if (k.isEmpty()) k = "index.html";
            return k.contains("..") ? null : k;
        }
        if (url.startsWith(FB_CDN)) {
            String k = url.substring(FB_CDN.length());
            int slash = k.indexOf('/');
            if (slash < 0 || k.contains("..")) return null;
            return "firebasejs/" + k.substring(slash + 1);
        }
        return null;
    }

    File storeFile(String key) {
        File dir = new File(getFilesDir(), "site");
        return new File(dir, key.replace('/', '_'));
    }

    static String mime(String key) {
        String k = key.toLowerCase(Locale.ROOT);
        if (k.endsWith(".html")) return "text/html";
        if (k.endsWith(".js")) return "application/javascript";
        if (k.endsWith(".css")) return "text/css";
        if (k.endsWith(".json") || k.endsWith(".webmanifest")) return "application/json";
        if (k.endsWith(".png")) return "image/png";
        if (k.endsWith(".webp")) return "image/webp";
        if (k.endsWith(".jpg") || k.endsWith(".jpeg")) return "image/jpeg";
        if (k.endsWith(".svg")) return "image/svg+xml";
        if (k.endsWith(".ico")) return "image/x-icon";
        if (k.endsWith(".pdf")) return "application/pdf";
        return "application/octet-stream";
    }

    static boolean isText(String mime) {
        return mime.startsWith("text/") || mime.endsWith("javascript") || mime.endsWith("json") || mime.endsWith("xml");
    }

    static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) out.write(b, 0, n);
        in.close();
        return out.toByteArray();
    }

    /** Downloads a file, asking the server to skip it when the saved copy is still current. */
    byte[] fromNetwork(String url, String key) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(15000);
            c.setUseCaches(false);
            File tag = new File(storeFile(key).getPath() + ".etag");
            if (tag.exists() && storeFile(key).exists()) {
                c.setRequestProperty("If-None-Match", new String(readAll(new FileInputStream(tag)), StandardCharsets.UTF_8));
            }
            int code = c.getResponseCode();
            if (code == 304) return fromStore(key);
            if (code != 200) return null;
            byte[] data = readAll(c.getInputStream());
            save(key, data);
            String etag = c.getHeaderField("ETag");
            if (etag != null) {
                FileOutputStream o = new FileOutputStream(tag);
                o.write(etag.getBytes(StandardCharsets.UTF_8));
                o.close();
            } else {
                tag.delete();
            }
            return data;
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    byte[] fromStore(String key) {
        File f = storeFile(key);
        try {
            return f.exists() ? readAll(new FileInputStream(f)) : null;
        } catch (IOException e) {
            return null;
        }
    }

    void save(String key, byte[] data) {
        File f = storeFile(key);
        File tmp = new File(f.getPath() + ".tmp");
        try {
            f.getParentFile().mkdirs();
            FileOutputStream o = new FileOutputStream(tmp);
            o.write(data);
            o.close();
            if (!tmp.renameTo(f)) tmp.delete();
        } catch (IOException ignored) {
            tmp.delete();
        }
    }

    byte[] fromBundle(String key) {
        try {
            AssetManager am = getAssets();
            return readAll(am.open("site/" + key));
        } catch (IOException e) {
            return null;
        }
    }

    /** Turns on Firestore's offline copy inside the app only, so the catalog and dealers show offline. */
    static byte[] patchIndex(byte[] html) {
        String s = new String(html, StandardCharsets.UTF_8);
        String marker = "db.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(_){}";
        if (s.contains(marker) && !s.contains("enablePersistence")) {
            s = s.replace(marker, marker
                    + "try{db.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(_){}");
        }
        return s.getBytes(StandardCharsets.UTF_8);
    }

    WebResourceResponse serve(Uri u) {
        String key = keyFor(u);
        if (key == null) return null;
        String url = u.toString();
        int hash = url.indexOf('#');
        if (hash >= 0) url = url.substring(0, hash);

        // Firebase files never change for a version and images rarely do: use the saved copy first.
        // Pages and scripts of the site: ask the network first so updates show at once.
        boolean fixed = key.startsWith("firebasejs/") || mime(key).startsWith("image/");
        byte[] data = null;
        if (fixed) {
            data = fromStore(key);
            if (data == null) data = fromBundle(key);
        }
        if (data == null && online) data = fromNetwork(url, key);
        if (data == null) data = fromStore(key);
        if (data == null) data = fromBundle(key);
        if (data == null) return null;
        if (key.equals("index.html")) data = patchIndex(data);

        String m = mime(key);
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        h.put("Access-Control-Allow-Origin", "*");
        return new WebResourceResponse(m, isText(m) ? "utf-8" : null, 200, "OK", h,
                new ByteArrayInputStream(data));
    }

    // ---------- WebView clients ----------

    class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            if (!"GET".equalsIgnoreCase(req.getMethod())) return null;
            try {
                return serve(req.getUrl());
            } catch (Exception e) {
                return null;
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            return route(req.getUrl());
        }

        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return route(Uri.parse(url));
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            view.evaluateJavascript(APP_JS, null);
        }
    }

    /** True when the link should leave the app. */
    boolean route(Uri u) {
        if (isOurs(u)) return false;
        String host = u.getHost() == null ? "" : u.getHost();
        String path = u.getPath() == null ? "" : u.getPath();
        if (host.equals("accounts.google.com") || path.startsWith("/__/auth/")) {
            // Google blocks its sign-in inside apps, so dealers finish it in the browser.
            Toast.makeText(this, R.string.google_in_browser, Toast.LENGTH_LONG).show();
            openOutside(Uri.parse(BASE + "#login"));
            return true;
        }
        openOutside(u);
        return true;
    }

    void openOutside(Uri u) {
        try {
            Intent i;
            if ("intent".equals(u.getScheme())) {
                i = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME);
                i.addCategory(Intent.CATEGORY_BROWSABLE);
                i.setComponent(null);
                i.setSelector(null);
            } else {
                i = new Intent(Intent.ACTION_VIEW, u);
            }
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) { }
    }

    class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            try {
                startActivityForResult(p.createIntent(), FILE_REQ);
            } catch (Exception e) {
                fileCb = null;
                return false;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == FILE_REQ && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            fileCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    // ---------- page <-> app bridge ----------

    class Bridge {
        @JavascriptInterface
        public void share(String title, String text, String url) {
            final String body = ((text == null ? "" : text) + "\n" + (url == null ? "" : url)).trim();
            final String subj = title == null ? "" : title;
            ui.post(new Runnable() {
                @Override public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_SUBJECT, subj);
                    i.putExtra(Intent.EXTRA_TEXT, body);
                    try {
                        startActivity(Intent.createChooser(i, getString(R.string.share_title)));
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public boolean isOnline() { return online; }

        @JavascriptInterface
        public String version() { return BuildConfig.VERSION_NAME; }

        /** True when this build can sign in with Google natively (a web client ID is set). */
        @JavascriptInterface
        public boolean hasGoogle() { return BuildConfig.GOOGLE_WEB_CLIENT_ID.length() > 0; }

        /** Shows Android's Google account picker; the result goes to window.__gTok(idToken, error). */
        @JavascriptInterface
        public void googleSignIn() {
            ui.post(new Runnable() { @Override public void run() { startGoogle(); } });
        }
    }

    // ---------- native Google sign-in ----------
    // Google blocks its web sign-in inside WebViews, so the app asks Android for a Google ID token
    // (Credential Manager) and the page signs in to Firebase with it (signInWithCredential).

    void startGoogle() {
        try {
            GetSignInWithGoogleOption opt = new GetSignInWithGoogleOption.Builder(BuildConfig.GOOGLE_WEB_CLIENT_ID).build();
            GetCredentialRequest req = new GetCredentialRequest.Builder().addCredentialOption(opt).build();
            CredentialManager.create(this).getCredentialAsync(this, req, new CancellationSignal(),
                new java.util.concurrent.Executor() { @Override public void execute(Runnable r) { ui.post(r); } },
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override public void onResult(GetCredentialResponse res) {
                        Credential c = res.getCredential();
                        if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                            try {
                                sendGoogle(GoogleIdTokenCredential.createFrom(c.getData()).getIdToken(), null);
                            } catch (Exception e) { sendGoogle(null, "parse: " + e.getMessage()); }
                        } else sendGoogle(null, "unexpected credential");
                    }
                    @Override public void onError(GetCredentialException e) {
                        String m = e.getMessage() == null ? "" : e.getMessage();
                        // A plain "user cancelled" stays quiet; anything else (like "[16] Account reauth failed") is shown.
                        sendGoogle(null, e instanceof GetCredentialCancellationException && !m.contains("[") ? "cancel" : e.getType() + ": " + m);
                    }
                });
        } catch (Exception e) {
            sendGoogle(null, e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    void sendGoogle(String token, String err) {
        String js = "window.__gTok&&window.__gTok(" + (token == null ? "null" : JSONObject.quote(token)) + ","
                + (err == null ? "null" : JSONObject.quote(err)) + ")";
        web.evaluateJavascript(js, null);
    }

    /**
     * Runs after each page load: gives the page navigator.share through the Android share sheet,
     * and adds a share button on product pages and on the home page.
     */
    static final String APP_JS =
        "(function(){if(window.__shamsiaApp)return;window.__shamsiaApp=1;" +
        "var B='" + BASE + "';" +
        "navigator.share=function(d){d=d||{};ShamsiaApp.share(d.title||document.title,d.text||'',d.url||'');return Promise.resolve()};" +
        "var st=document.createElement('style');st.textContent='#shAppBtn{position:fixed;left:14px;bottom:86px;z-index:9999;width:48px;height:48px;border-radius:50%;border:0;background:#0b6b4f;color:#fff;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.3)}';document.head.appendChild(st);" +
        "var b=document.createElement('button');b.id='shAppBtn';b.setAttribute('aria-label','Share');b.textContent='\\u21AA';document.body.appendChild(b);" +
        "function ar(){return (document.documentElement.lang||'ar').indexOf('en')!==0}" +
        "function upd(){var h=location.hash.slice(1);b.style.display=(h.indexOf('p-')===0||h===''||h==='home'||h==='awards'||h==='invawards'||h==='calculator')?'block':'none'}" +
        "b.onclick=function(){var h=location.hash.slice(1);var t=(document.querySelector('h1,h2')||{}).textContent||document.title;" +
        "if(h.indexOf('p-')===0)ShamsiaApp.share(t,ar()?'شوف هذا المنتج على شمسيا ستور':'See this product on Shamsia Store',B+'#'+h);" +
        "else ShamsiaApp.share('Shamsia Store',ar()?'شمسيا ستور: حاسبة الطاقة الشمسية ومقارنة البطاريات والانفرترات في العراق':'Shamsia Store: solar calculator and battery and inverter comparison for Iraq',B+(h?'#'+h:''))};" +
        "addEventListener('hashchange',upd);upd();})();";

    // ---------- lifecycle ----------

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        try { if (netCb != null) cm.unregisterNetworkCallback(netCb); } catch (Exception ignored) { }
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
