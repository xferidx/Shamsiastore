// شمسية product finder (c/seo.js): category, size and brand buttons + search, filtering the cards on the page.
(function () {
  var fd = document.querySelector('.fd'); if (!fd) return;
  var cards = [].slice.call(document.querySelectorAll('.fg .card')), more = document.getElementById('fmore'),
    q = document.getElementById('fq'), info = document.getElementById('fn'), head = document.getElementById('fh');
  var st = { c: '', z: '', b: '', q: '', all: false };
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function apply() {
    var any = st.c || st.z || st.b || st.q, n = 0, words = norm(st.q).split(' ').filter(Boolean);
    cards.forEach(function (el) {
      var lib = el.classList.contains('lib'), d = el.dataset, ok =
        (!st.c || d.c == st.c) && (!st.z || d.z == st.z) && (!st.b || d.b == st.b) &&
        words.every(function (w) { return d.q.indexOf(w) >= 0 || d.q.replace(/\s/g, '').indexOf(w) >= 0; });
      var show = ok && (!lib || any || st.all);
      el.hidden = !show; if (show) n++;
    });
    if (more) more.hidden = !!any || st.all;
    if (head) head.textContent = any ? 'النتائج: الأسعار أولاً ثم المواصفات' : st.all ? 'كل الموديلات: الأسعار أولاً' : 'الأسعار في العراق';
    if (info) info.textContent = any ? (n ? n + ' موديل' : 'لا يوجد موديل بهذا الاختيار، جرّب حجماً أو ماركة أخرى') : '';
    [].forEach.call(fd.querySelectorAll('.tb'), function (b) { b.classList.toggle('on', b.dataset.c == st.c); });
    [].forEach.call(fd.querySelectorAll('.zr'), function (r) { if (fd.querySelector('.tabs')) r.hidden = r.dataset.for != st.c; });
    [].forEach.call(fd.querySelectorAll('.zb'), function (b) { b.classList.toggle('on', b.dataset.z == st.z); });
    [].forEach.call(fd.querySelectorAll('.lgb'), function (b) { b.classList.toggle('on', b.dataset.b == st.b); });
  }
  fd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('tb')) { st.c = b.dataset.c; st.z = ''; }
    else if (b.classList.contains('zb')) st.z = st.z == b.dataset.z ? '' : b.dataset.z;
    else if (b.classList.contains('lgb')) st.b = st.b == b.dataset.b ? '' : b.dataset.b;
    apply();
  });
  if (q) q.addEventListener('input', function () { st.q = q.value; apply(); });
  if (more) more.addEventListener('click', function () { st.all = true; apply(); });
  apply();
})();
