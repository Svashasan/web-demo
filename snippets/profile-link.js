/* Drop-in replacement for the profile-icon script in your site header.
   Replaces: the inline <script> that reads localStorage "userId" / "userLoggedIn".
   Usage: keep <a id="profile-link"> in the header and add, after it:
       <script src="/account-config.js"></script>
       <script src="/snippets/profile-link.js" defer></script>
   localStorage can be set by anyone, so it must never decide whether someone is signed in.
   Here the API decides, using the HttpOnly session cookie. */
(function () {
  var link = document.getElementById("profile-link");
  if (!link) return;
  var cfg = window.SVASHASAN_ACCOUNT_CONFIG || {};
  var u = function (p) { return cfg.cleanUrls ? "/" + p : "/" + p + ".html"; };
  // Profile picture (optional). Shown only while a sign-in cookie exists; anything missing or failing
  // keeps the default person icon. Sign-in itself is still decided by the API (see the click handler).
  var ICON = link.innerHTML, base = (cfg.apiBase || "") + "/avatars/";
  // The photo takes exactly the size the person icon is drawn at, so it matches the icons beside it.
  var SIZE = (function () {
    var svg = link.querySelector("svg"), w = svg && svg.getBoundingClientRect().width;
    return Math.round(w) || parseInt(svg && svg.getAttribute("width"), 10) || 20;
  })();
  var okSrc = function (src) { return !!src && src.indexOf(base) === 0 && /^[A-Za-z0-9_-]+$/.test(src.slice(base.length)); };
  function show(src) {
    if (!okSrc(src)) { link.innerHTML = ICON; return; }
    var img = new Image();
    img.alt = ""; img.decoding = "async";
    img.style.cssText = "width:" + SIZE + "px;height:" + SIZE + "px;border-radius:9999px;object-fit:cover;display:block";
    img.onload = function () { link.innerHTML = ""; link.appendChild(img); };     // swap only once it has loaded
    img.onerror = function () { link.innerHTML = ICON; };
    img.src = src;
  }
  function remember(src) { try { if (src) localStorage.setItem("sv_avatar", src); else localStorage.removeItem("sv_avatar"); } catch (e) {} }
  if (cfg.apiBase && /(?:^|;\s*)sv_csrf=/.test(document.cookie)) {
    // 1. Show the last known picture straight away (the account pages keep it in localStorage).
    var known = null; try { known = localStorage.getItem("sv_avatar"); } catch (e) {}
    if (okSrc(known)) show(known);
    // 2. Then confirm it with the API, so a picture added or removed on another device shows here too.
    //    No token refresh from here: refresh tokens rotate, and refreshing from many tabs at once
    //    would sign the user out. If the short-lived session token has expired, step 1 stands.
    fetch(cfg.apiBase + "/users/me", { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (u) {
        if (!u) return;
        var src = u.avatar_url && /^\/avatars\/[A-Za-z0-9_-]+$/.test(u.avatar_url) ? cfg.apiBase + u.avatar_url : null;
        remember(src);
        if (src !== known) show(src);
      })
      .catch(function () { /* offline or blocked: keep what is shown */ });
  }
  var phone = /iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent) ||
              (matchMedia("(pointer: coarse)").matches && innerWidth < 768);
  link.addEventListener("click", function (e) {
    e.preventDefault();
    fetch(cfg.apiBase + "/users/me", { credentials: "include" })
      .then(function (r) { location.href = r.ok ? u("my-account") : (phone ? u("login") : u("onboarding")); })
      .catch(function () { location.href = phone ? u("login") : u("onboarding"); });
  });
})();
