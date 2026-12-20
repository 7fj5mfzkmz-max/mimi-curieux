/* Brossage des dents : dentifrice, brosse (doigt, souris ou clavier), 2 minutes accélérées, bonbon, crachat. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('bouche');
  var gDents = document.getElementById('dents');
  var brosse = document.getElementById('brosse');
  var $ = function (id) { return document.getElementById(id); };
  var VITESSE = 6, OBJECTIF = 120; // 1 s de jeu = 6 s de vrai brossage ; objectif : 2 minutes
  var dents = [], pate, temps, fini, frotte, dernier;

  function el(nom, attrs, parent) { var e = document.createElementNS(NS, nom); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  /* Dix dents : cinq en haut, cinq en bas, en arc. */
  var CX = [118, 159, 200, 241, 282], ARC = [6, 2, 0, 2, 6];
  function construire() {
    gDents.textContent = ''; dents = [];
    [['haut', 116, 34], ['bas', 150, 34]].forEach(function (rangee) {
      CX.forEach(function (cx, i) {
        var y = rangee[0] === 'haut' ? rangee[1] + ARC[i] : rangee[1] - ARC[i];
        var w = i === 2 ? 38 : 36, x = cx - w / 2, h = rangee[2];
        var g = el('g', { 'class': 'dent' }, gDents);
        el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#ffffff', stroke: '#e3e7ee', 'stroke-width': 2 }, g);
        var p = el('g', { 'class': 'plaque' }, g);
        el('ellipse', { cx: cx - 6, cy: y + h * .55, rx: 10, ry: 7, fill: '#ffd34d' }, p);
        el('ellipse', { cx: cx + 8, cy: y + h * .35, rx: 7, ry: 6, fill: '#f5c02e' }, p);
        var b = el('g', { 'class': 'bacterie' }, p);
        el('circle', { cx: cx + 4, cy: y + h * .7, r: 5, fill: '#8e5bd9' }, b);
        el('circle', { cx: cx + 2.5, cy: y + h * .68, r: 1.2, fill: '#fff' }, b);
        el('circle', { cx: cx + 5.5, cy: y + h * .68, r: 1.2, fill: '#fff' }, b);
        el('path', { 'class': 'brillant', d: 'M' + (cx + 10) + ' ' + (y + 6) + 'l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', fill: '#ffc93c' }, g);
        dents.push({ g: g, plaque: p, niveau: 1, x: x, y: y, w: w, h: h });
      });
    });
  }

  function sales() { return dents.filter(function (d) { return d.niveau > 0.05; }).length; }
  function dire(html) { $('message').innerHTML = html; }
  function maj() {
    dents.forEach(function (d) {
      d.plaque.setAttribute('opacity', Math.max(0, d.niveau).toFixed(2));
      d.g.classList.toggle('propre', d.niveau <= 0.05);
    });
    var n = sales(), secondes = Math.min(OBJECTIF, Math.floor(temps));
    $('sales').textContent = n;
    $('temps').textContent = secondes >= 60 ? Math.floor(secondes / 60) + ' min' + (secondes % 60 ? ' ' + secondes % 60 + ' s' : '') : secondes + ' s';
    $('barre-temps').style.width = (secondes / OBJECTIF * 100) + '%';
    var pret = pate && n === 0 && temps >= OBJECTIF;
    $('cracher').disabled = !pret || fini;
    if (!pate || fini) return;
    if (pret) dire('Toutes les dents brillent et les 2 minutes sont faites&nbsp;! Tu peux cracher.');
    else if (n === 0) dire('Elles brillent déjà… mais continue jusqu’aux 2 minutes&nbsp;: le dentifrice a besoin de temps.');
    else if (temps >= OBJECTIF) dire('Il reste ' + n + ' dent' + (n > 1 ? 's' : '') + ' avec de la plaque. N’oublie pas celles du fond&nbsp;!');
  }

  function versSvg(evt) { var p = svg.createSVGPoint(); p.x = evt.clientX; p.y = evt.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function brosser(x, y, dt) {
    dents.forEach(function (d) {
      if (x > d.x - 8 && x < d.x + d.w + 8 && y > d.y - 8 && y < d.y + d.h + 8) d.niveau = Math.max(0, d.niveau - dt * 1.7);
    });
  }

  svg.addEventListener('pointermove', function (e) {
    var p = versSvg(e);
    brosse.setAttribute('transform', 'translate(' + (p.x + 18) + ' ' + (p.y + 10) + ') rotate(-12)');
    brosse.setAttribute('opacity', 1);
    if (!frotte || !pate || fini) return;
    var now = performance.now(), dt = Math.min(0.25, (now - dernier) / 1000); dernier = now;
    temps += dt * VITESSE; brosser(p.x, p.y, dt); maj();
  });
  svg.addEventListener('pointerdown', function (e) {
    frotte = true; dernier = performance.now();
    if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    if (!pate) dire('Une brosse sans dentifrice, c’est moins efficace&nbsp;: appuie d’abord sur «&nbsp;Mettre du dentifrice&nbsp;».');
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { frotte = false; }); });
  svg.addEventListener('pointerleave', function () { frotte = false; brosse.setAttribute('opacity', 0); });

  $('dentifrice').addEventListener('click', function () {
    pate = true; $('pate').setAttribute('opacity', 1); $('dentifrice').disabled = true; $('brosser').disabled = false;
    dire('Parfait, un petit pois de dentifrice. Maintenant, frotte chaque dent (ou appuie sur «&nbsp;Brosser&nbsp;»).');
    maj();
  });
  /* Alternative au clavier : chaque appui brosse 2 secondes (12 s de vrai temps) la dent la plus sale. */
  $('brosser').addEventListener('click', function () {
    if (!pate || fini) return;
    temps += 2 * VITESSE;
    var pire = dents.slice().sort(function (a, b) { return b.niveau - a.niveau; })[0];
    pire.niveau = Math.max(0, pire.niveau - 0.6);
    maj();
  });
  $('bonbon').addEventListener('click', function () {
    if (fini) return;
    dents.slice().sort(function () { return Math.random() - .5; }).slice(0, 3).forEach(function (d) { d.niveau = Math.min(1, d.niveau + 0.7); });
    dire('Miam pour toi… et miam pour les bactéries&nbsp;! Elles mangent le sucre et fabriquent de l’acide. Il faut rebrosser.');
    maj();
  });
  $('cracher').addEventListener('click', function () {
    fini = true; $('cracher').disabled = true; $('brosser').disabled = true; $('bonbon').disabled = true;
    $('pate').setAttribute('opacity', 0);
    $('bravo').classList.add('visible'); $('rejouer').focus();
    dire('Tu craches la mousse&nbsp;: inutile de rincer à grande eau, le dentifrice continue de protéger.');
  });
  $('rejouer').addEventListener('click', depart);

  function depart() {
    pate = false; temps = 0; fini = false; frotte = false;
    construire();
    $('pate').setAttribute('opacity', 0);
    $('dentifrice').disabled = false; $('brosser').disabled = true; $('bonbon').disabled = false; $('cracher').disabled = true;
    $('bravo').classList.remove('visible');
    dire('Un tout petit peu de dentifriceUne noisette de dentifrice, pas plus&nbsp;: pour un enfant, la taille d’un petit pois suffit.nbsp;: pour un enfant, la taille d’un petit pois suffit.');
    maj();
  }
  depart();
})();
