// Collapsible footer columns on small screens, in the style of Apple's footer.
// Each column heading gets a toggle button with a chevron; site-footer.css
// shows the buttons and hides the link lists below 1024px, where the columns
// stack. Desktop is unchanged, and without JavaScript every list stays open.
(function () {
  var CHEVRON =
    '<svg class="sf-toggle-icon" width="11" height="6" viewBox="0 0 11 6" aria-hidden="true" focusable="false">' +
    '<polyline points="10.075 0.675 5.5 5.323 0.925 0.675" fill="none" stroke="currentColor" ' +
    'stroke-linecap="round" stroke-linejoin="round"></polyline></svg>';

  function enhance(footer, f) {
    if (footer.classList.contains('sf-js')) return;
    footer.querySelectorAll('.sf-col').forEach(function (col, i) {
      var heading = col.querySelector('.sf-heading');
      var list = col.querySelector('ul');
      if (!heading || !list) return;

      var label = heading.textContent.trim();
      if (!list.id) list.id = 'sf-list-' + f + '-' + i;

      // Desktop keeps the plain heading text; small screens use the button.
      var text = document.createElement('span');
      text.className = 'sf-heading-text';
      text.textContent = label;

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'sf-toggle';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', list.id);
      button.innerHTML = '<span class="sf-toggle-text"></span>' + CHEVRON;
      button.firstChild.textContent = label;

      heading.textContent = '';
      heading.appendChild(text);
      heading.appendChild(button);

      button.addEventListener('click', function () {
        var open = col.classList.toggle('sf-open');
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    footer.classList.add('sf-js');
  }

  function init() {
    document.querySelectorAll('.site-footer').forEach(enhance);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
