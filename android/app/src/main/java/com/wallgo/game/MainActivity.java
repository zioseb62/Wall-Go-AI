package com.wallgo.game;

import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import java.io.File;

public class MainActivity extends BridgeActivity {
  private int lastInjectedNavBottomDp = -1;
  private int lastInjectedStatusTopDp = -1;
  private ViewTreeObserver.OnGlobalLayoutListener navInsetLayoutListener;

  @Override
  public void onCreate(Bundle savedInstanceState) {
    purgeStaleWebViewServiceWorkersAndCache();
    super.onCreate(savedInstanceState);
    try {
      if (this.bridge != null && this.bridge.getWebView() != null) {
        this.bridge.getWebView().clearCache(true);
      }
    } catch (Exception ignored) {
    }
    attachNavigationInsetObserver();
  }

  @Override
  public void onResume() {
    super.onResume();
    syncAndroidNavigationInsets(true);
  }

  @Override
  public void onDestroy() {
    try {
      View decorView = getWindow() != null ? getWindow().getDecorView() : null;
      if (decorView != null && navInsetLayoutListener != null) {
        decorView.getViewTreeObserver().removeOnGlobalLayoutListener(navInsetLayoutListener);
        navInsetLayoutListener = null;
      }
    } catch (Exception ignored) {
    }
    super.onDestroy();
  }

  private void attachNavigationInsetObserver() {
    try {
      View decorView = getWindow() != null ? getWindow().getDecorView() : null;
      if (decorView == null) return;
      navInsetLayoutListener = () -> syncAndroidNavigationInsets(false);
      decorView.getViewTreeObserver().addOnGlobalLayoutListener(navInsetLayoutListener);
      decorView.postDelayed(() -> syncAndroidNavigationInsets(true), 150);
      decorView.postDelayed(() -> syncAndroidNavigationInsets(true), 500);
      decorView.postDelayed(() -> syncAndroidNavigationInsets(true), 1200);
    } catch (Exception ignored) {
    }
  }

  private void syncAndroidNavigationInsets(boolean force) {
    try {
      if (this.bridge == null || this.bridge.getWebView() == null) return;
      View decorView = getWindow() != null ? getWindow().getDecorView() : null;
      if (decorView == null) return;

      WindowInsetsCompat rootInsets = ViewCompat.getRootWindowInsets(decorView);
      if (rootInsets == null) return;

      boolean imeVisible = rootInsets.isVisible(WindowInsetsCompat.Type.ime());
      Insets sysInsets = rootInsets.getInsets(WindowInsetsCompat.Type.systemBars());
      Insets navInsets = rootInsets.getInsets(WindowInsetsCompat.Type.navigationBars());
      Insets gestInsets = rootInsets.getInsets(WindowInsetsCompat.Type.mandatorySystemGestures());
      Insets cutoutInsets = rootInsets.getInsets(WindowInsetsCompat.Type.displayCutout());

      int systemBottomPx = imeVisible
          ? 0
          : Math.max(
              Math.max(sysInsets.bottom, navInsets.bottom),
              Math.max(gestInsets.bottom, cutoutInsets.bottom));
      int systemTopPx = Math.max(sysInsets.top, cutoutInsets.top);

      WebView webView = this.bridge.getWebView();
      int parentBottomPadPx = 0;
      int parentTopPadPx = 0;
      if (webView.getParent() instanceof ViewGroup) {
        ViewGroup parent = (ViewGroup) webView.getParent();
        parentBottomPadPx = parent.getPaddingBottom();
        parentTopPadPx = parent.getPaddingTop();
      }

      int uncoveredBottomPx = Math.max(0, systemBottomPx - parentBottomPadPx);
      int uncoveredTopPx = Math.max(0, systemTopPx - parentTopPadPx);
      float density = getResources().getDisplayMetrics().density;
      int bottomDp = density > 0f ? (int) Math.ceil(uncoveredBottomPx / density) : 0;
      int topDp = density > 0f ? (int) Math.ceil(uncoveredTopPx / density) : 0;

      if (!force && bottomDp == lastInjectedNavBottomDp && topDp == lastInjectedStatusTopDp) return;
      lastInjectedNavBottomDp = bottomDp;
      lastInjectedStatusTopDp = topDp;

      final String js =
          "try{var s=document.documentElement.style;"
              + "s.setProperty('--android-nav-inset-bottom','"
              + bottomDp
              + "px');"
              + "s.setProperty('--android-status-inset-top','"
              + topDp
              + "px');}catch(e){}";
      webView.post(() -> {
        try {
          webView.evaluateJavascript(js, null);
        } catch (Exception ignored) {
        }
      });
    } catch (Exception ignored) {
    }
  }

  private void purgeStaleWebViewServiceWorkersAndCache() {
    try {
      File dataDir = new File(getApplicationInfo().dataDir);
      File webViewDir = new File(dataDir, "app_webview");
      boolean upgraded = isAppUpgraded();

      if (webViewDir.exists()) {
        purgeMatchingWebViewDirs(webViewDir, upgraded);
      }
      if (upgraded) {
        deleteRecursive(getCacheDir());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
          deleteRecursive(getCodeCacheDir());
        }
      }
    } catch (Exception ignored) {
    }
  }

  private boolean isAppUpgraded() {
    try {
      PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
      long currentVersionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
          ? pInfo.getLongVersionCode()
          : pInfo.versionCode;
      SharedPreferences prefs = getSharedPreferences("wallgo_native_prefs", MODE_PRIVATE);
      long lastVersionCode = prefs.getLong("last_version_code", -1L);
      if (lastVersionCode != currentVersionCode) {
        prefs.edit().putLong("last_version_code", currentVersionCode).apply();
        return true;
      }
    } catch (Exception ignored) {
    }
    return false;
  }

  private void purgeMatchingWebViewDirs(File dir, boolean includeHttpCache) {
    File[] children = dir.listFiles();
    if (children == null) return;
    for (File child : children) {
      if (!child.isDirectory()) continue;
      String name = child.getName();
      boolean isServiceWorkerDir =
          "Service Worker".equals(name) || "CacheStorage".equals(name);
      boolean isCacheDir =
          includeHttpCache &&
          ("Cache".equals(name) ||
           "Code Cache".equals(name) ||
           "GPUCache".equals(name) ||
           "ScriptCache".equals(name));
      if (isServiceWorkerDir || isCacheDir) {
        deleteRecursive(child);
      } else {
        purgeMatchingWebViewDirs(child, includeHttpCache);
      }
    }
  }

  private void deleteRecursive(File fileOrDir) {
    if (fileOrDir == null || !fileOrDir.exists()) return;
    if (fileOrDir.isDirectory()) {
      File[] children = fileOrDir.listFiles();
      if (children != null) {
        for (File child : children) {
          deleteRecursive(child);
        }
      }
    }
    fileOrDir.delete();
  }
}
