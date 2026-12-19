// Mobile menu icon: two thin lines that fold into an X while the menu is open
// and unfold when it closes. The lines first meet in the middle, then cross
// (0.24s: ease-in to the middle, ease-out into place).
//
// Each page's own script opens the menu and toggles #menu-button.active
// (inline on most pages, /scripts/site-menu.js on the rest). This script only
// watches that class, plays the animation and keeps aria-expanded in step,
// so it works with every page's menu code unchanged.
(function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // End points of each line: closed (two lines), halfway (lines meet), open (an X).
  var TOP = ['2 5, 16 5', '2 9, 16 9', '3.5 3.5, 15 15'];
  var BOTTOM = ['2 12, 16 12', '2 9, 16 9', '3.5 15, 15 3.5'];

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeAnimation(line, frames) {
    var a = document.createElementNS(SVG_NS, 'animate');
    a.setAttribute('attributeName', 'points');
    a.setAttribute('dur', reduceMotion ? '0.001s' : '0.24s');
    a.setAttribute('begin', 'indefinite');
    a.setAttribute('fill', 'freeze');
    a.setAttribute('calcMode', 'spline');
    a.setAttribute('keyTimes', '0;0.5;1');
    a.setAttribute('keySplines', '0.42 0 1 1;0 0 0.58 1');
    a.setAttribute('values', frames.join(';'));
    line.appendChild(a);
    return a;
  }

  function init() {
    var button = document.getElementById('menu-button');
    var svg = button && button.querySelector('.menu-icon');
    if (!svg || svg.getAttribute('data-menu-icon') === 'bound') return;
    svg.setAttribute('data-menu-icon', 'bound');

    var top = svg.querySelector('.menu-icon-top');
    var bottom = svg.querySelector('.menu-icon-bottom');
    var canAnimate = typeof document.createElementNS(SVG_NS, 'animate').beginElement === 'function';
    var openAnims, closeAnims;
    if (canAnimate) {
      openAnims = [makeAnimation(top, TOP), makeAnimation(bottom, BOTTOM)];
      closeAnims = [makeAnimation(top, TOP.slice().reverse()), makeAnimation(bottom, BOTTOM.slice().reverse())];
    }

    var isOpen = false;
    function show(open) {
      if (open === isOpen) return;
      isOpen = open;
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (canAnimate) {
        var anims = open ? openAnims : closeAnims;
        for (var i = 0; i < anims.length; i++) anims[i].beginElement();
      } else {
        top.setAttribute('points', open ? TOP[2] : TOP[0]);
        bottom.setAttribute('points', open ? BOTTOM[2] : BOTTOM[0]);
      }
    }

    show(button.classList.contains('active'));
    new MutationObserver(function () {
      show(button.classList.contains('active'));
    }).observe(button, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
