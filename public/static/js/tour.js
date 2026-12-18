/* Guided walkthrough for the host: spotlights each part of the lobby in the order a game is set up. */
(function (global) {
  'use strict';

  var SEEN_KEY = 'fj-tour-seen';
  var $ = function (id) { return document.getElementById(id); };
  var card = function (id) { var el = $(id); return el && el.closest('.card'); };

  function clickIf(sel, wantHidden) {
    var el = document.querySelector(sel);
    if (el && (!wantHidden || $(wantHidden).hidden)) el.click();
  }

  var STEPS = [
    {
      title: 'Welcome, Host!',
      body: '<p>This quick tour walks you through setting up and running a game, in the order you will do it. It takes about a minute.</p>' +
        '<p>You can replay it any time with the <b>Tour</b> button at the top of the page.</p>'
    },
    {
      title: 'Put the game board on your TV',
      body: '<p>This page becomes the <b>main game board</b>. Show it on the big screen everyone can see:</p>' +
        '<ul><li>Connect your laptop to the TV with an HDMI cable, or</li><li>Cast or AirPlay this browser tab to the TV, or</li><li>Open this page in the TV&rsquo;s own browser.</li></ul>' +
        '<p>When the game starts, press <kbd>F</kbd> for full screen. Keep the answers off this screen &mdash; you will use your phone for those.</p>'
    },
    {
      title: 'Choose a question set',
      target: function () { return card('sel-game'); },
      body: '<p>Pick the questions you want to play. Sets ending in <b>Kids</b> are easy, <b>1</b> is moderate and <b>2</b> is harder.</p>' +
        '<p>The line under the list tells you how many rounds, categories and clues the set has.</p>'
    },
    {
      title: 'Let players use their own phones',
      target: function () { return $('ring-mode'); },
      before: function () { clickIf('#ring-mode [data-v="1"]:not(.active)'); },
      body: '<p>We switched this to <b>Their Own Devices</b>, so each contestant rings in from their phone. Choose <b>Host Keyboard</b> instead if everyone shares one keyboard.</p>'
    },
    {
      title: 'Contestants scan the Player Link',
      target: function () { return $('room-panel'); },
      before: function () { clickIf('#btn-qr-link', 'qr-link'); },
      body: '<p>Have each contestant point their phone camera at the <b>Player Link QR code</b>, then type their name. Show this screen on the TV or hold it up so everyone can scan.</p>' +
        '<p>They appear under <b>Joined</b> as they connect (up to 6). Nobody can start without at least one player.</p>'
    },
    {
      title: 'You scan the Moderator Link',
      target: function () { return document.querySelector('.mod-panel'); },
      before: function () { clickIf('#btn-qr-mod', 'qr-mod'); },
      body: '<p>Scan the <b>Moderator Link QR code</b> with <b>your own phone</b>. It shows each clue&rsquo;s answer and lets you mark responses right or wrong.</p>' +
        '<p><b>Keep this one private</b> &mdash; do not share it with the players.</p>'
    },
    {
      title: 'Review the Game Options',
      target: function () { return card('opt-buzz'); },
      body: '<p>Check these before you start:</p>' +
        '<ul><li><b>Sound Effects</b> and <b>Read Clues Aloud</b> for the TV</li><li><b>Open Buzzers Automatically</b> or open them yourself</li>' +
        '<li><b>Play Double Jeopardy Round</b> for a longer game</li><li>Ring-in, answer and Final Jeopardy timers</li></ul>' +
        '<p>Your choices are saved for next time. Also pick <b>Who Picks First</b> in the Contestants card.</p>'
    },
    {
      title: 'Start the game!',
      target: function () { return $('btn-start'); },
      body: '<p>When the TV is showing this page, everyone has joined, you have your moderator phone and the options look right, click <b>Start Game</b>.</p>' +
        '<p>During play, open the <b>Menu</b> (<kbd>Esc</kbd>) for scores, help and settings. Have fun!</p>'
    }
  ];

  var idx = 0, root = null, ring = null, pop = null, active = false;

  function ensureDom() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'tour';
    root.innerHTML = '<div class="tour-block"></div><div class="tour-ring"></div>' +
      '<div class="tour-pop" role="dialog" aria-modal="true" aria-labelledby="tour-title" tabindex="-1">' +
      '<div class="tour-step" id="tour-step"></div><h2 id="tour-title"></h2><div class="tour-body" id="tour-body"></div>' +
      '<div class="tour-actions"><button class="btn" type="button" id="tour-skip">Skip tour</button><span class="tour-gap"></span>' +
      '<button class="btn" type="button" id="tour-back">Back</button><button class="btn btn-primary" type="button" id="tour-next">Next</button></div></div>';
    document.body.appendChild(root);
    ring = root.querySelector('.tour-ring');
    pop = root.querySelector('.tour-pop');
    $('tour-skip').onclick = end;
    $('tour-back').onclick = function () { go(idx - 1); };
    $('tour-next').onclick = function () { if (idx >= STEPS.length - 1) end(); else go(idx + 1); };
  }

  function place() {
    if (!active) return;
    var step = STEPS[idx], el = step.target && step.target();
    var margin = 12, vh = window.innerHeight, vw = document.documentElement.clientWidth;
    root.classList.toggle('tour-center', !el || el.hidden || !el.offsetParent);
    if (!el || el.hidden || !el.offsetParent) {
      ring.style.display = 'none';
      pop.style.left = Math.max(margin, (vw - pop.offsetWidth) / 2) + 'px';
      pop.style.top = Math.max(margin, (vh - pop.offsetHeight) / 3) + 'px';
      return;
    }
    var r = el.getBoundingClientRect(), pad = 6;
    ring.style.display = 'block';
    ring.style.left = (r.left - pad) + 'px';
    ring.style.top = (r.top - pad) + 'px';
    ring.style.width = (r.width + pad * 2) + 'px';
    ring.style.height = (r.height + pad * 2) + 'px';
    var pw = pop.offsetWidth, ph = pop.offsetHeight, left = Math.min(Math.max(margin, r.left), vw - pw - margin), top;
    if (r.bottom + pad + ph + margin <= vh) top = r.bottom + pad + margin;
    else if (r.top - pad - ph - margin >= 0) top = r.top - pad - ph - margin;
    else top = vh - ph - margin;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(margin, top) + 'px';
  }

  function go(n) {
    idx = Math.max(0, Math.min(STEPS.length - 1, n));
    var step = STEPS[idx];
    if (step.before) step.before();
    $('tour-step').textContent = 'Step ' + (idx + 1) + ' of ' + STEPS.length;
    $('tour-title').textContent = step.title;
    $('tour-body').innerHTML = step.body;
    $('tour-back').hidden = idx === 0;
    $('tour-next').textContent = idx === STEPS.length - 1 ? 'Done' : (idx === 0 ? 'Start tour' : 'Next');
    $('tour-skip').hidden = idx === STEPS.length - 1;
    var el = step.target && step.target();
    if (el) el.scrollIntoView({ block: 'center', behavior: 'auto' });
    place();
    setTimeout(place, 60);
    $('tour-next').focus();
  }

  function onKey(e) {
    if (!active) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); $('tour-next').click(); }
    else if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); go(idx - 1); }
  }

  function start() {
    if (active) return;
    if ($('screen-setup').hidden) { var tab = document.querySelector('[data-nav="setup"]'); if (tab) tab.click(); }
    ensureDom();
    active = true;
    root.hidden = false;
    document.body.classList.add('tour-on');
    window.scrollTo(0, 0);
    go(0);
  }

  function end() {
    active = false;
    if (root) root.hidden = true;
    document.body.classList.remove('tour-on');
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* storage blocked */ }
    window.scrollTo(0, 0);
  }

  function maybeAutoStart() {
    var seen = false;
    try { seen = !!localStorage.getItem(SEEN_KEY); } catch (e) { /* storage blocked */ }
    if (!seen) start();
  }

  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', place, true);

  global.FJTour = { start: start, maybeAutoStart: maybeAutoStart };
})(window);
