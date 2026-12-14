// DPF Guard — "Find your car" and anonymous visit counter (29 Nov 2026).
// No libraries, no cookies, no identifiers. The car list (cars.json) is
// generated from the app's engine list (tool/site/cars_json_test.dart in
// the app repo), and the search works like the app's engine selector.
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'it').slice(0, 2);
  var COUNTER = 'https://script.google.com/macros/s/AKfycbwcDd0QpsyVA2coNHp-ND0Y4EAbGfx6Roh2KJtkJsWWOU7A7I5VRLzmmIHPujtFp6E7/exec';

  // ---- Anonymous counter: page, language, event; nothing about the visitor.
  function page() {
    var p = location.pathname;
    if (p.indexOf('/privacy') !== -1) return 'privacy';
    if (p.indexOf('/tester') !== -1) return 'tester';
    if (p.indexOf('/fap/') !== -1) return 'modello';
    return 'home';
  }
  function hit(event) {
    if (location.hostname !== 'dpfguard.it') return; // not from local copies
    var url = COUNTER + '?what=hit&p=' + page() + '&l=' + LANG + '&e=' + event;
    try {
      fetch(url, {mode: 'no-cors', keepalive: true, credentials: 'omit'});
    } catch (err) { /* old browser: no count */ }
  }
  hit('view');
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('play.google.com') !== -1) hit('store');
    else if (h.indexOf('mailto:') === 0 && a.hasAttribute('data-ios')) hit('ios');
    else if (h.indexOf('mailto:') === 0 && a.hasAttribute('data-notify')) hit('notify');
    else if (h.indexOf('mailto:') === 0 && h.indexOf('support@') !== -1) hit('tester');
  });

  // ---- Search, same rules as EngineProfileRegistry.search in the app.
  var box = document.getElementById('car-search');
  if (!box) return;
  var input = box.querySelector('input');
  var out = box.querySelector('.car-result');

  var T = {
    it: {ok: 'Sì, il FAP funziona', soon: 'Non ancora: ci stiamo lavorando', tester: 'Diventa tester',
      cc: 'cilindrata', several: 'Lo stesso nome ha più motori: guarda la cilindrata sul libretto (riga P.1).',
      none: 'Non la conosciamo ancora. Con "Altro motore" hai gratis i dati del motore e i codici di errore.',
      notify: 'Avvisami quando arriva', more: 'e altre'},
    en: {ok: 'Yes, the DPF works', soon: 'Not yet: we are working on it', tester: 'Become a tester',
      cc: 'engine size', several: 'The same name comes with more engines: check the engine size on your registration document (field P.1).',
      none: 'We don\'t know it yet. With "Other engine" you get engine data and trouble codes for free.',
      notify: 'Tell me when it\'s supported', more: 'and more'},
    fr: {ok: 'Oui, le FAP fonctionne', soon: 'Pas encore : nous y travaillons', tester: 'Devenez testeur',
      cc: 'cylindrée', several: 'Le même nom existe avec plusieurs moteurs : regardez la cylindrée sur la carte grise (case P.1).',
      none: 'Nous ne la connaissons pas encore. Avec "Autre moteur", les données moteur et les codes défaut sont gratuits.',
      notify: 'Prévenez-moi', more: 'et d\'autres'},
    de: {ok: 'Ja, der DPF funktioniert', soon: 'Noch nicht: wir arbeiten daran', tester: 'Werde Tester',
      cc: 'Hubraum', several: 'Den Namen gibt es mit mehreren Motoren: prüfe den Hubraum in der Zulassungsbescheinigung (Feld P.1).',
      none: 'Kennen wir noch nicht. Mit "Anderer Motor" sind Motordaten und Fehlercodes kostenlos.',
      notify: 'Benachrichtige mich', more: 'und weitere'},
    es: {ok: 'Sí, el FAP funciona', soon: 'Todavía no: estamos trabajando en ello', tester: 'Hazte tester',
      cc: 'cilindrada', several: 'El mismo nombre tiene varios motores: mira la cilindrada en el permiso de circulación (campo P.1).',
      none: 'Todavía no lo conocemos. Con "Otro motor" tienes gratis los datos del motor y los códigos de avería.',
      notify: 'Avísame cuando llegue', more: 'y más'},
    ro: {ok: 'Da, DPF-ul funcționează', soon: 'Încă nu: lucrăm la el', tester: 'Devino tester',
      cc: 'capacitate', several: 'Același nume are mai multe motoare: uită-te la capacitatea cilindrică în certificatul de înmatriculare (rubrica P.1).',
      none: 'Încă nu o cunoaștem. Cu "Alt motor" ai gratuit datele motorului și codurile de eroare.',
      notify: 'Anunță-mă', more: 'și altele'},
    pl: {ok: 'Tak, DPF działa', soon: 'Jeszcze nie: pracujemy nad tym', tester: 'Zostań testerem',
      cc: 'pojemność', several: 'Ta sama nazwa ma kilka silników: sprawdź pojemność w dowodzie rejestracyjnym (pole P.1).',
      none: 'Jeszcze go nie znamy. Z "Inny silnik" dane silnika i kody błędów są bezpłatne.',
      notify: 'Powiadom mnie', more: 'i inne'},
    el: {ok: 'Ναι, το DPF λειτουργεί', soon: 'Όχι ακόμα: δουλεύουμε σε αυτό', tester: 'Γίνε δοκιμαστής',
      cc: 'κυβισμός', several: 'Το ίδιο όνομα υπάρχει με πολλούς κινητήρες: δες τον κυβισμό στην άδεια κυκλοφορίας (πεδίο P.1).',
      none: 'Δεν το ξέρουμε ακόμα. Με "Άλλος κινητήρας" τα στοιχεία κινητήρα και οι κωδικοί βλάβης είναι δωρεάν.',
      notify: 'Ειδοποίησέ με', more: 'και άλλα'},
    uk: {ok: 'Так, DPF працює', soon: 'Поки ні: ми над цим працюємо', tester: 'Стань тестувальником',
      cc: 'об\'єм', several: 'Ця назва є з кількома двигунами: подивися об\'єм двигуна в техпаспорті (поле P.1).',
      none: 'Ми його ще не знаємо. З "Інший двигун" дані двигуна і коди помилок безкоштовні.',
      notify: 'Повідомте мене', more: 'та інші'},
    tr: {ok: 'Evet, DPF çalışıyor', soon: 'Henüz değil: üzerinde çalışıyoruz', tester: 'Test kullanıcısı ol',
      cc: 'motor hacmi', several: 'Bu ad birden fazla motorla var: ruhsattaki motor hacmine bak.',
      none: 'Henüz tanımıyoruz. "Başka motor" ile motor verileri ve arıza kodları ücretsiz.',
      notify: 'Bana haber ver', more: 've diğerleri'}
  }[LANG] || null;
  var MAIL = {
    it: ['Avvisami: ', 'Avvisatemi quando DPF Guard controllerà il FAP della mia auto.\n\nMarca e modello: '],
    en: ['Tell me: ', 'Please tell me when DPF Guard monitors the DPF of my car.\n\nMake and model: '],
    fr: ['Prévenez-moi : ', 'Prévenez-moi quand DPF Guard surveillera le FAP de ma voiture.\n\nMarque et modèle : '],
    de: ['Benachrichtigung: ', 'Bitte benachrichtigt mich, wenn DPF Guard den DPF meines Autos überwacht.\n\nMarke und Modell: '],
    es: ['Avísame: ', 'Avisadme cuando DPF Guard controle el FAP de mi coche.\n\nMarca y modelo: '],
    ro: ['Anunță-mă: ', 'Anunțați-mă când DPF Guard va monitoriza DPF-ul mașinii mele.\n\nMarcă și model: '],
    pl: ['Powiadom mnie: ', 'Dajcie znać, gdy DPF Guard będzie monitorować DPF mojego auta.\n\nMarka i model: '],
    el: ['Ειδοποίησέ με: ', 'Ειδοποιήστε με όταν το DPF Guard θα παρακολουθεί το DPF του αυτοκινήτου μου.\n\nΜάρκα και μοντέλο: '],
    uk: ['Повідомте мене: ', 'Повідомте мене, коли DPF Guard контролюватиме DPF мого авто.\n\nМарка і модель: '],
    tr: ['Haber ver: ', 'DPF Guard aracımın DPF\'sini takip etmeye başladığında lütfen bana haber verin.\n\nMarka ve model: ']
  }[LANG];
  if (!T) return;

  var IGNORED = ['classe', 'class', 'klasse', 'clase', 'clasa', 'klasa', 'klasy',
    'mercedes-benz', 'serie', 'series', 'diesel', 'diésel'];

  // Years are left out: car lines rarely carry them, and "Qashqai 2019"
  // must still find the Qashqai.
  function words(text) {
    return text.toLowerCase().split(/[\s,\/·()]+/).filter(function (w) {
      return w && IGNORED.indexOf(w) === -1 && !/^(19|20)\d\d$/.test(w);
    });
  }
  function parts(w) { return w.match(/[a-z]+|\d+|[^a-z\d]+/g) || [w]; }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // A single letter must stand alone: "c" in "C 220", not in "CDI".
  function pattern(p) {
    return p.length === 1 ? new RegExp('(^|[^a-z0-9])' + esc(p) + '(?![a-z0-9])')
                          : new RegExp(esc(p));
  }
  function has(text, w) {
    if (w.length > 1 && text.indexOf(w) !== -1) return true;
    return parts(w).every(function (p) { return pattern(p).test(text); });
  }
  function matching(e, ws) {
    var name = (e.engine + ' ' + e.maker + ' ' + e.keywords).toLowerCase();
    var rest = ws.filter(function (w) { return !has(name, w); });
    if (!rest.length) return e.cars;
    var lines = e.cars.filter(function (c) {
      var lc = c.toLowerCase();
      return rest.every(function (w) { return has(lc, w); });
    });
    return lines.length ? lines : null;
  }

  var engines = null;
  fetch('/assets/cars.json').then(function (r) { return r.json(); })
    .then(function (d) { engines = d.engines; render(); })
    .catch(function () { /* list missing: the box stays empty */ });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var counted = '';
  function render() {
    out.textContent = '';
    var q = input.value.trim();
    var ws = words(q);
    if (!engines || !ws.length || q.length < 2) return;
    var found = [];
    engines.forEach(function (e) {
      var lines = matching(e, ws);
      if (lines) found.push({e: e, lines: lines});
    });
    found.sort(function (a, b) { return a.e.status === b.e.status ? 0 : a.e.status === 'ok' ? -1 : 1; });
    var kind = !found.length ? 'unknown' : found[0].e.status === 'ok' ? 'ok' : 'soon';
    if (found.length) {
      found.forEach(function (f) {
        var row = el('div', 'car-hit ' + f.e.status);
        row.appendChild(el('strong', null, f.e.status === 'ok' ? T.ok : T.soon));
        row.appendChild(el('span', null, ' · ' + f.e.engine + ' (' + T.cc + ' ' + f.e.cc + ' cm³)'));
        var shown = f.lines.slice(0, 4).join(' · ');
        if (f.lines.length > 4) shown += ' ' + T.more;
        row.appendChild(el('div', 'car-lines', shown));
        if (f.e.status !== 'ok') {
          var a = el('a', null, T.tester);
          a.href = '#tester';
          row.appendChild(a);
        }
        out.appendChild(row);
      });
      if (found.length > 1) out.appendChild(el('p', 'car-note', T.several));
    } else {
      var none = el('div', 'car-hit unknown');
      none.appendChild(el('span', null, T.none + ' '));
      var m = el('a', null, T.notify);
      m.href = 'mailto:info@dpfguard.it?subject=' + encodeURIComponent(MAIL[0] + q) +
          '&body=' + encodeURIComponent(MAIL[1] + q + '\n');
      m.setAttribute('data-notify', '');
      none.appendChild(m);
      out.appendChild(none);
    }
    // One count per search result kind, never the text typed.
    if (kind !== counted) {
      counted = kind;
      clearTimeout(render.t);
      render.t = setTimeout(function () { hit('search_' + kind); }, 1500);
    }
  }
  input.addEventListener('input', function () { counted = ''; render(); });
})();
