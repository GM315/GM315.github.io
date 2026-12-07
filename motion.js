// 스크롤 효과. JS가 꺼져 있거나 '동작 줄이기' 설정이면 내용이 그대로 보인다.
(function () {
  var doc = document.documentElement;
  var $ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };

  // 작업분야 전환 (공통)
  var tabs = $('.skills button'), panes = $('.pane'), now = 0;
  function show(i) {
    now = i;
    tabs.forEach(function (b, j) { b.classList.toggle('on', i === j); });
    panes.forEach(function (p, j) { p.classList.toggle('on', i === j); });
  }
  var pin = document.querySelector('.pin');
  function pinned() { return pin && !calm && innerWidth > 860 && innerHeight >= 600; }
  tabs.forEach(function (b, i) {
    b.addEventListener('mouseenter', function () { if (!pinned()) show(i); });
    b.addEventListener('focus', function () { if (!pinned()) show(i); });
    b.addEventListener('click', function () {
      if (!pinned()) return show(i);
      var r = pin.getBoundingClientRect(), span = r.height - (innerHeight - 72);
      scrollTo({ top: scrollY + r.top - 72 + span * (i + 0.5) / tabs.length, behavior: 'smooth' });
    });
  });

  var slides = $('.hero .slide'), dots = $('.hero .tabs button'), cur = 0, timer = null;
  function slide(i) {
    cur = i;
    slides.forEach(function (x, j) { x.classList.toggle('on', i === j); });
    dots.forEach(function (x, j) { x.classList.remove('on'); if (i === j) { void x.offsetWidth; x.classList.add('on'); } });
    clearTimeout(timer);
    if (!calm) timer = setTimeout(function () { slide((cur + 1) % slides.length); }, 5500);
  }
  dots.forEach(function (b, i) { b.addEventListener('click', function () { slide(i); }); });
  if (dots.length) slide(0);
  var header = document.querySelector('header');
  var lift = function () { header.classList.toggle('lift', scrollY > 8); };
  addEventListener('scroll', lift, { passive: true }); lift();

  if (calm) { doc.classList.remove('js'); return; }

  // 아래에서 올라오며 나타나기
  var items = $('.tile, .index a, .sec, .lead, .steps > div, .nums > div, .award, .line li, .me, .statement, .page > *, footer > *');
  items.forEach(function (el) {
    el.classList.add('rv');
    var same = [].slice.call(el.parentNode.children).indexOf(el);
    if (el.matches('.tile, .steps > div, .nums > div')) el.style.transitionDelay = (same % 4) * 90 + 'ms';
  });
  function count(el) {
    var m = el.textContent.match(/^([\d,.]+)(.*)$/);
    if (!m) return;
    var end = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, tail = m[2], t0 = null, last = el.textContent;
    requestAnimationFrame(function step(t) {
      if (t0 === null) t0 = t;
      var k = clamp((t - t0) / 1300), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = k === 1 ? last : v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + tail;
      if (k < 1) requestAnimationFrame(step);
    });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      var n = e.target.querySelector('.nums b') || (e.target.matches('.nums > div') && e.target.querySelector('b'));
      if (n) count(n);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });

  // 소개 글: 스크롤에 따라 한 글자씩 진해진다
  var intro = document.querySelector('.intro'), chars = [];
  if (intro) {
    [].slice.call(intro.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      node.textContent.split('').forEach(function (c) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; frag.appendChild(s); chars.push(s);
      });
      intro.replaceChild(frag, node);
    });
  }

  var hero = document.querySelector('.hero'), bar = document.createElement('div');
  bar.className = 'progress'; document.body.appendChild(bar);
  var queued = false;
  function frame() {
    queued = false;
    var y = scrollY, max = doc.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0) + ')';
    if (hero) {   // 첫 화면: 배경은 천천히, 글은 흐려지며 위로
      var k = clamp(y / hero.offsetHeight), copy = hero.querySelector('.copy');
      hero.style.setProperty('--shift', (y * 0.32) + 'px');
      copy.style.opacity = 1 - k * 1.25;
      copy.style.marginTop = (-y * 0.14) + 'px';
    }
    if (chars.length) {
      var top = intro.getBoundingClientRect().top;
      var p = clamp((innerHeight * 0.92 - top) / (innerHeight * 0.45));
      var lit = Math.round(p * chars.length);
      chars.forEach(function (c, i) { c.classList.toggle('lit', i < lit); });
    }
    if (pinned()) {   // 작업분야: 화면을 붙잡고 항목이 차례로 넘어간다
      var r = pin.getBoundingClientRect(), span = r.height - (innerHeight - 72);
      var i = Math.min(tabs.length - 1, Math.floor(clamp((72 - r.top) / span) * tabs.length));
      if (i !== now) show(i);
    }
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();
})();
