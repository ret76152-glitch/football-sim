/* FOOTBALL SIM — запуск приложения */

(function (FS) {
  "use strict";
  function boot() {
    try {
      FS.UI.boot();
    } catch (err) {
      console.error(err);
      const box = document.getElementById("boot-actions");
      if (box) {
        box.innerHTML = '<div class="notice warn" style="text-align:left"><b>Не удалось загрузить игру.</b><br>' +
          FS.esc(err && err.message ? err.message : String(err)) +
          '<br><span class="tiny">Проверьте, что все файлы проекта загружены и браузер поддерживает JavaScript.</span></div>';
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    setTimeout(boot, 0);
  }
  window.addEventListener("error", function (ev) {
    console.error(ev.error || ev.message);
  });
  window.addEventListener("unhandledrejection", function (ev) {
    console.error(ev.reason);
  });
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})(window.FS = window.FS || {});
