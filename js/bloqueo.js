/* Bloqueo por pago pendiente (Manu, 2-dic-2026).
 * Mientras BLOQUEADA sea true, nadie entra a la app: el inicio muestra el aviso y cualquier otra página regresa al inicio.
 * Para volver a abrir la app, cambia BLOQUEADA a false. */
(function () {
  "use strict";
  var BLOQUEADA = true;
  if (!BLOQUEADA) return;
  var p = location.pathname;
  if (p !== "/" && p !== "/index.html") { location.replace("/"); return; }
  var css = document.createElement("style");
  css.textContent = "body>*:not(#pg-bloqueo){display:none!important}" +
    "#pg-bloqueo{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;" +
    "background:#f2f2f7;color:#1c1c1e;font-family:-apple-system,system-ui,'Segoe UI',sans-serif;text-align:center}" +
    "#pg-bloqueo .caja{max-width:440px;border-radius:18px;padding:28px 22px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08)}" +
    "#pg-bloqueo img{width:120px;height:auto;margin-bottom:12px;border-radius:12px}" +
    "#pg-bloqueo h1{font-size:22px;margin:0 0 10px}#pg-bloqueo p{font-size:16px;line-height:1.5;margin:0;color:#3a3a3c}" +
    "@media(prefers-color-scheme:dark){#pg-bloqueo{background:#000;color:#fff}#pg-bloqueo .caja{background:#1c1c1e}#pg-bloqueo p{color:#d1d1d6}}";
  document.head.appendChild(css);
  function poner() {
    if (document.getElementById("pg-bloqueo")) return;
    var d = document.createElement("div");
    d.id = "pg-bloqueo";
    d.setAttribute("role", "alert");
    d.innerHTML = '<div class="caja"><img src="/img/logo.jpg" alt="ProGymnastics" onerror="this.remove()">' +
      "<h1>Acceso suspendido</h1>" +
      "<p>No se puede entrar a la aplicación hasta que se actualice el pago.<br>Para cualquier duda, comunícate con el administrador.</p></div>";
    document.body.appendChild(d);
  }
  if (document.body) poner(); else document.addEventListener("DOMContentLoaded", poner);
})();
