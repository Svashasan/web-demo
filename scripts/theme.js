// Dark mode. Loaded as a normal (blocking) script in <head> so the saved theme
// is applied before the page paints, with no white flash. The colours live in
// /dark-mode.css and only apply while <html> has the "svh-dark" class.
// The site stays light unless the visitor turns dark mode on with the switch
// this script adds to the footer; the choice is saved and shared across tabs.
(function () {
  var KEY = 'svh-theme';
  var CLASS = 'svh-dark';
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(dark) {
    root.classList.toggle(CLASS, dark);
    root.style.colorScheme = dark ? 'dark' : '';
    var buttons = document.querySelectorAll('.theme-switch');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-checked', dark ? 'true' : 'false');
    }
  }

  apply(saved() === 'dark');

  var LABELS = { en: 'Dark mode', ja: 'ダークモード', ko: '다크 모드', 'zh-sg': '深色模式' };

  function label() {
    var lang = (root.getAttribute('lang') || 'en').toLowerCase();
    if (lang.indexOf('ja') === 0) return LABELS.ja;
    if (lang.indexOf('ko') === 0) return LABELS.ko;
    if (lang.indexOf('zh') === 0) return LABELS['zh-sg'];
    return LABELS.en;
  }

  function build() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-switch';
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-checked', root.classList.contains(CLASS) ? 'true' : 'false');
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' +
      '<span class="theme-switch-label"></span>' +
      '<span class="theme-switch-track" aria-hidden="true"><span class="theme-switch-thumb"></span></span>';
    button.querySelector('.theme-switch-label').textContent = label();
    button.addEventListener('click', function () {
      var dark = !root.classList.contains(CLASS);
      try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (e) {}
      apply(dark);
    });
    return button;
  }

  // Footer bottom bar: group the switch with the language menu when there is one.
  function mount() {
    var bar = document.querySelector('.site-footer .sf-bottom');
    if (!bar || bar.querySelector('.theme-switch')) return;
    var prefs = document.createElement('div');
    prefs.className = 'sf-prefs';
    var lang = bar.querySelector('.lang-switch');
    if (lang) {
      bar.insertBefore(prefs, lang);
      prefs.appendChild(lang);
    } else {
      bar.appendChild(prefs);
    }
    prefs.appendChild(build());
  }

  // Keep other open tabs in step.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) apply(e.newValue === 'dark');
  });

  // lang-switch.js (deferred) adds the language menu; run after it.
  window.addEventListener('DOMContentLoaded', mount);
})();
