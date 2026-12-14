/* Bloqueo por pago pendiente (Manu, 2-dic-2026).
 * Mientras BLOQUEADA sea true, nadie entra a la app: el inicio muestra el aviso y cualquier otra página regresa al inicio.
 * Para volver a abrir la app, cambia BLOQUEADA a false.
 * Excepción (Manu, 14-dic-2026: «bloqueado, pero yo sí entro»): la cuenta SUPER (Desarrollador) sí entra. En el aviso hay
 * un enlace discreto «Entrar como desarrollador» que muestra el login; al entrar se revisa en Firestore que la cuenta sea
 * SUPER (pg_usuarios/<uid>.rol). Si lo es, el aparato queda marcado (localStorage pg_dev) y la app abre completa; si no, se
 * cierra la sesión y vuelve el aviso. En cada página la marca se vuelve a comprobar contra Firestore antes de mostrar nada. */
(function () {
  "use strict";
  var BLOQUEADA = true;
  if (!BLOQUEADA) return;
  var p = location.pathname, inicio = p === "/" || p === "/index.html";
  var leer = function (s, k) { try { return s.getItem(k); } catch (e) { return null; } };
  var poner = function (s, k, v) { try { if (v == null) s.removeItem(k); else s.setItem(k, v); } catch (e) {} };
  var dev = leer(localStorage, "pg_dev") === "1", intento = leer(sessionStorage, "pg_dev_intento") === "1";
  if (!inicio && !dev) { location.replace("/"); return; }

  var css = document.createElement("style");
  css.id = "pg-bloqueo-css";
  css.textContent = "body>*:not(#pg-bloqueo){display:none!important}" +
    "#pg-bloqueo{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;" +
    "background:#f2f2f7;color:#1c1c1e;font-family:-apple-system,system-ui,'Segoe UI',sans-serif;text-align:center}" +
    "#pg-bloqueo .caja{max-width:440px;border-radius:18px;padding:28px 22px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08)}" +
    "#pg-bloqueo img{width:120px;height:auto;margin-bottom:12px;border-radius:12px}" +
    "#pg-bloqueo h1{font-size:22px;margin:0 0 10px}#pg-bloqueo p{font-size:16px;line-height:1.5;margin:0;color:#3a3a3c}" +
    "#pg-bloqueo .dev{display:inline-block;margin-top:22px;font-size:13px;color:#8e8e93;background:none;border:0;text-decoration:underline;cursor:pointer}" +
    "@media(prefers-color-scheme:dark){#pg-bloqueo{background:#000;color:#fff}#pg-bloqueo .caja{background:#1c1c1e}#pg-bloqueo p{color:#d1d1d6}}";
  var quitar = function () { var c = document.getElementById("pg-bloqueo-css"), d = document.getElementById("pg-bloqueo"); if (c) c.remove(); if (d) d.remove(); };
  function aviso(nota) {
    if (!document.getElementById("pg-bloqueo-css")) document.head.appendChild(css);
    var d = document.getElementById("pg-bloqueo");
    if (!d) { d = document.createElement("div"); d.id = "pg-bloqueo"; d.setAttribute("role", "alert"); document.body.appendChild(d); }
    d.innerHTML = '<div class="caja"><img src="/img/logo.jpg" alt="ProGymnastics" onerror="this.remove()">' +
      "<h1>Acceso suspendido</h1>" +
      "<p>No se puede entrar a la aplicación hasta que se actualice el pago.<br>Para cualquier duda, comunícate con el administrador.</p>" +
      (nota ? '<p style="margin-top:14px;font-size:14px">' + nota + "</p>" : "") +
      (inicio ? '<button type="button" class="dev" id="pg-dev">Entrar como desarrollador</button>' : "") + "</div>";
    var b = document.getElementById("pg-dev");
    if (b) b.onclick = function () { poner(sessionStorage, "pg_dev_intento", "1"); intento = true; quitar(); };
  }
  // Mientras se comprueba la cuenta no se ve nada de la app.
  document.head.appendChild(css);
  var notaInicial = leer(sessionStorage, "pg_dev_nota"); poner(sessionStorage, "pg_dev_nota", null);
  if (inicio && !dev && !intento) { if (document.body) aviso(notaInicial); else document.addEventListener("DOMContentLoaded", function () { aviso(notaInicial); }); }

  // Cuenta que no es la del desarrollador: se olvida la marca y se vuelve a un inicio limpio con el aviso (y la nota).
  function negar(nota) {
    poner(localStorage, "pg_dev", null); poner(sessionStorage, "pg_dev_intento", null); dev = intento = false;
    if (nota) poner(sessionStorage, "pg_dev_nota", nota);
    location.replace("/");
  }
  // Espera a que la página arranque Firebase (db.js) y revisa quién está dentro.
  var vueltas = 0;
  (function esperar() {
    var fb = window.firebase;
    if (!(fb && fb.apps && fb.apps.length && fb.auth && fb.firestore)) {
      if (++vueltas < 150) return setTimeout(esperar, 100);
      if (dev && !inicio) negar(); // sin Firebase no se puede comprobar
      return;
    }
    fb.auth().onAuthStateChanged(function (u) {
      if (!u) {
        if (dev) { poner(localStorage, "pg_dev", null); dev = false; }
        if (intento) { quitar(); return; } // muestra el login de la app
        if (!inicio) location.replace("/"); else if (!document.getElementById("pg-bloqueo")) aviso();
        return;
      }
      fb.firestore().collection((window.COLECCION_PREFIJO || "pg_") + "usuarios").doc(u.uid).get().then(function (s) {
        if (s.exists && s.data().rol === "SUPER") { poner(localStorage, "pg_dev", "1"); poner(sessionStorage, "pg_dev_intento", null); dev = true; quitar(); }
        else fb.auth().signOut().then(function () { negar(dev || intento ? "Esa cuenta no es la del desarrollador." : ""); });
      }).catch(function () { fb.auth().signOut().then(function () { negar(); }); });
    });
  })();
})();
