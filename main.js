// Desktop: scales the 1512px Figma canvas to the window. Phones (<= 820px) use the flowing layout in #m.
(function () {
  var W = 1512, fit = document.getElementById('fit'), stage = document.getElementById('stage');
  var H = Number(stage.dataset.h), scale = 1;
  var phone = window.matchMedia('(max-width: 820px)');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    if (phone.matches) return;
    scale = document.documentElement.clientWidth / W;
    stage.style.transform = 'scale(' + scale + ')';
    fit.style.height = H * scale + 'px';
  }
  function go(hash, smooth) {
    var id = hash.slice(1), y = 0;
    if (id !== 'top') {
      var el = document.getElementById(phone.matches ? 'm-' + id : id);
      if (!el) return false;
      y = phone.matches ? el.getBoundingClientRect().top + window.scrollY - 56 : Number(el.dataset.y) * scale;
    }
    window.scrollTo({ top: y, behavior: smooth && !calm ? 'smooth' : 'auto' });
    return true;
  }
  resize();
  window.addEventListener('resize', resize);
  if (phone.addEventListener) phone.addEventListener('change', resize);

  // phone menu
  var head = document.querySelector('.mh'), burger = document.querySelector('.burger');
  function menu(open) { head.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); }
  burger.addEventListener('click', function () { menu(!head.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.mh')) menu(false);
    var a = e.target.closest('a');
    if (!a) return;
    if (a.closest('.mmenu')) menu(false);
    var href = a.getAttribute('href') || '';
    var parts = href.split('#');
    var here = location.pathname.split('/').pop() || 'index.html';
    if (parts.length === 2 && (parts[0] === '' || parts[0] === here) && go('#' + parts[1], true)) e.preventDefault();
  });
  window.addEventListener('load', function () { if (location.hash) go(location.hash, false); });

  if (calm || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  // scroll reveal
  var desk = Array.prototype.filter.call(stage.querySelectorAll(':scope > .a:not(.anchor), .col > .flow, .pnav > *, nav.a > *, .pfoot > .row'), function (el) {
    if (el.matches('.col, nav, footer, .marquee')) return false;
    // full-width colour blocks stay put; only content moves
    return !(el.tagName === 'DIV' && (parseFloat(el.style.width) > 800 || parseFloat(el.style.height) <= 1));
  });
  var mob = document.querySelectorAll('#m .ms > :not(.mcards):not(.mgrid), #m .mcard, #m .mgrid > figure, #m .mpnav > *, #m .mf > *');
  var seen = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (en) { return en.isIntersecting; });
    if (!batch.length) return;
    var top = Math.min.apply(null, batch.map(function (en) { return en.boundingClientRect.top; }));
    batch.forEach(function (en) {
      var el = en.target, r = en.boundingClientRect;
      var delay = Math.min(550, (r.top - top) * 0.6 + r.left * 0.12);
      seen.unobserve(el);
      el.classList.remove('rv');
      el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: getComputedStyle(el).opacity, transform: 'translateY(0)' }],
        { duration: 750, delay: delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  });
  desk.concat(Array.prototype.slice.call(mob)).forEach(function (el) { el.classList.add('rv'); seen.observe(el); });

  // scrolling text bands (measured once the layout that holds them is displayed)
  var UNIT = 'VISUAL STORIES \u2726 CREATIVE THINKING \u2726 DESIGN EXPLORATION \u2726 IDEAS INTO IMPACT \u2726 ';
  function band(el) {
    if (!el || el.dataset.on || !el.getClientRects().length) return;
    el.dataset.on = '1';
    el.style.whiteSpace = 'pre';
    el.textContent = UNIT;
    var w = el.offsetWidth;
    el.textContent = UNIT + UNIT + UNIT + UNIT + UNIT;
    // desktop band: start one unit to the left so the loop never leaves a gap at the edge
    if (el.style.left) el.style.left = (parseFloat(el.style.left) - w) + 'px';
    el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + -w + 'px)' }], { duration: w * 22, iterations: Infinity });
  }
  function bands() { band(stage.querySelector('.marquee')); band(document.querySelector('.track')); }
  document.fonts.ready.then(bands);
  window.addEventListener('resize', bands);
})();
