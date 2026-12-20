/* Lavage des mains : savon, frottage (doigt, souris ou clavier), 20 secondes, rinçage. Sans dépendance. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('main');
  var contour = document.getElementById('contour');
  var gMicrobes = document.getElementById('microbes');
  var gMousse = document.getElementById('mousse');
  var gEau = document.getElementById('eau');
  var $ = function (id) { return document.getElementById(id); };
  var etapes = Array.prototype.slice.call($('etapes').children);
  var COULEURS = ['#8e5bd9', '#5bb85d', '#f2675a', '#ff9f43'];
  var DUREE = 20, RAYON = 34, NOMBRE = 22;
  var savon, secondes, rinces, frotte, dernier;

  function el(nom, attrs) { var e = document.createElementNS(NS, nom); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function dedans(x, y) {
    var p = svg.createSVGPoint ? svg.createSVGPoint() : new DOMPoint();
    p.x = x; p.y = y;
    return contour.isPointInFill ? contour.isPointInFill(p) : true;
  }
  function pointAuHasard() {
    for (var i = 0; i < 400; i++) { var x = 70 + Math.random() * 220, y = 60 + Math.random() * 330; if (dedans(x, y)) return [x, y]; }
    return [200, 300];
  }
  function microbe(x, y) {
    var r = 9 + Math.random() * 8, c = COULEURS[Math.floor(Math.random() * COULEURS.length)];
    var g = el('g', { 'class': 'microbe' });
    g.appendChild(el('circle', { cx: x, cy: y, r: r, fill: c }));
    g.appendChild(el('circle', { cx: x - r * .32, cy: y - r * .2, r: r * .2, fill: '#fff' }));
    g.appendChild(el('circle', { cx: x + r * .32, cy: y - r * .2, r: r * .2, fill: '#fff' }));
    g.appendChild(el('path', { d: 'M' + (x - r * .3) + ' ' + (y + r * .3) + ' q' + r * .3 + ' ' + r * .25 + ' ' + r * .6 + ' 0', stroke: '#fff', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }));
    g.dataset.x = x; g.dataset.y = y;
    return g;
  }
  function vivants() { return gMicrobes.querySelectorAll('.microbe:not(.parti)'); }

  function maj() {
    var n = vivants().length;
    $('restants').textContent = n;
    $('temps').textContent = Math.floor(secondes) + ' s';
    $('barre-temps').style.width = Math.min(100, secondes / DUREE * 100) + '%';
    var etape = Math.min(5, Math.floor(secondes / DUREE * 6));
    etapes.forEach(function (li, i) {
      li.classList.toggle('fait', savon && (i < etape || secondes >= DUREE));
      li.classList.toggle('encours', savon && i === etape && secondes < DUREE);
    });
    var pret = savon && n === 0 && secondes >= DUREE;
    $('rincer').disabled = !pret || rinces;
    if (!savon) return;
    if (pret) dire('Bravo, plus un seul microbe et ' + DUREE + ' secondes de frottage&nbsp;! Tu peux rincer.');
    else if (n === 0) dire('Plus de microbes visibles… mais frotte encore ' + Math.ceil(DUREE - secondes) + ' s&nbsp;: le savon a besoin de temps.');
    else if (secondes >= DUREE) dire('Il en reste ' + n + '&nbsp;: frotte là où ils se cachent, entre les doigts et sur les ongles.');
  }
  function dire(html) { $('message').innerHTML = html; }

  function enlever(x, y) {
    vivants().forEach(function (m) {
      var dx = m.dataset.x - x, dy = m.dataset.y - y;
      if (dx * dx + dy * dy < RAYON * RAYON) m.classList.add('parti');
    });
  }
  function versSvg(evt) {
    var p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  svg.addEventListener('pointerdown', function (e) {
    frotte = true; dernier = performance.now(); svg.classList.add('frotte');
    if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    if (!savon) dire('Sans savon, ça glisse&nbsp;! Appuie d’abord sur «&nbsp;Mettre du savon&nbsp;».');
  });
  svg.addEventListener('pointermove', function (e) {
    if (!frotte || !savon || rinces) return;
    var now = performance.now();
    secondes += Math.min(0.25, (now - dernier) / 1000); dernier = now;
    var p = versSvg(e); enlever(p.x, p.y); maj();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
    svg.addEventListener(t, function () { frotte = false; svg.classList.remove('frotte'); });
  });

  $('savon').addEventListener('click', function () {
    if (savon) return;
    savon = true;
    for (var i = 0; i < 34; i++) { var p = pointAuHasard(); gMousse.appendChild(el('circle', { cx: p[0], cy: p[1], r: 8 + Math.random() * 14, fill: '#ffffff', opacity: .82, style: 'animation-delay:' + (i * 18) + 'ms' })); }
    $('frotter').disabled = false; $('savon').disabled = true;
    dire('C’est mousseux&nbsp;! Maintenant, frotte la main (ou appuie sur «&nbsp;Frotter&nbsp;»).');
    maj();
  });
  /* Alternative au clavier : chaque appui frotte une seconde et demie et fait partir deux microbes. */
  $('frotter').addEventListener('click', function () {
    if (!savon || rinces) return;
    secondes += 1.5;
    Array.prototype.slice.call(vivants(), 0, 2).forEach(function (m) { m.classList.add('parti'); });
    maj();
  });
  $('rincer').addEventListener('click', function () {
    rinces = true; $('frotter').disabled = true; $('rincer').disabled = true;
    gEau.hidden = false;
    for (var i = 0; i < 18; i++) gEau.appendChild(el('circle', { 'class': 'goutte', cx: 90 + Math.random() * 200, cy: 60, r: 5 + Math.random() * 4, fill: '#14a8c4', style: 'animation-delay:' + (i * 70) + 'ms' }));
    gMousse.style.transition = 'opacity 1s'; gMousse.style.opacity = 0;
    dire('L’eau emporte la mousse… et les microbes avec.');
    setTimeout(function () { gEau.hidden = true; $('bravo').classList.add('visible'); $('bravo').querySelector('button').focus(); }, 1500);
  });
  $('rejouer').addEventListener('click', depart);

  function depart() {
    savon = false; secondes = 0; rinces = false; frotte = false;
    gMicrobes.textContent = ''; gMousse.textContent = ''; gEau.textContent = '';
    gMousse.style.opacity = 1; gEau.hidden = true;
    for (var i = 0; i < NOMBRE; i++) { var p = pointAuHasard(); gMicrobes.appendChild(microbe(p[0], p[1])); }
    $('savon').disabled = false; $('frotter').disabled = true; $('rincer').disabled = true;
    $('bravo').classList.remove('visible');
    dire('Commence par le savon&nbsp;: sans lui, l’eau seule glisse sur les microbes.');
    maj();
  }
  depart();
})();
