// Application de coaching : interface coach + athlète.
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var db = window.API;
  var APP_NAME = CFG.APP_NAME || 'Clem Coaching';
  document.title = APP_NAME;

  // ------------------------------------------------------------ Constantes
  var KINDS = {
    echauffement: ['Échauffement', '#3ccf7a'],
    haltero: ['Haltérophilie', '#6cace3'],
    force: ['Force', '#ff4d5e'],
    metcon: ['Metcon', '#ffb020'],
    accessoires: ['Accessoires', '#3fa7ff'],
    mobilite: ['Mobilité', '#a777ff'],
    autre: ['Autre', '#9aa3b5']
  };
  var SCORES = { aucun: 'Pas de score', charge: 'Charge (kg)', temps: 'Temps (mm:ss)', reps: 'Répétitions', rounds: 'Tours + reps', texte: 'Texte libre' };
  var LIFTS = ['Arraché', 'Épaulé-jeté', 'Épaulé', 'Jeté', 'Squat clavicule', 'Squat nuque', 'Soulevé de terre',
    'Tirage arraché', 'Tirage épaulé', 'Développé militaire', 'Power snatch', 'Power clean'];
  var COLORS = ['#6cace3', '#ff8a3d', '#3ccf7a', '#ffb020', '#a777ff', '#ff4d5e', '#14c8b4'];

  var I = {
    logo: '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="16" fill="#ff5a1f"/><rect x="10" y="22" width="6" height="20" rx="2" fill="#fff"/><rect x="18" y="18" width="6" height="28" rx="2" fill="#fff"/><rect x="40" y="18" width="6" height="28" rx="2" fill="#fff"/><rect x="48" y="22" width="6" height="20" rx="2" fill="#fff"/><rect x="24" y="30" width="16" height="4" rx="2" fill="#fff"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 9M22 21v-1a6 6 0 0 0-4-5.6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg>'
  };

  // ------------------------------------------------------------ État
  var S = {
    me: null, profiles: {}, programs: [], members: [],
    weekStart: null, progFilter: 'all', athleteDay: null,
    inboxFilter: 'todo', chronoMode: 'chrono', cleanup: null
  };

  // ------------------------------------------------------------ Utilitaires
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(s, n) { var d = parseIso(s); d.setDate(d.getDate() + n); return iso(d); }
  function mondayOf(s) { var d = parseIso(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }
  function today() { return iso(new Date()); }
  function dayLabel(s, long) {
    return parseIso(s).toLocaleDateString('fr-FR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function ago(ts) {
    if (!ts) return '';
    var m = Math.round((Date.now() - new Date(ts).getTime()) / 60000);
    if (m < 1) return "à l'instant";
    if (m < 60) return 'il y a ' + m + ' min';
    var h = Math.round(m / 60);
    if (h < 24) return 'il y a ' + h + ' h';
    var d = Math.round(h / 24);
    if (d < 7) return 'il y a ' + d + ' j';
    return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
  var toastT;
  function toast(msg, bad) {
    var t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast'; }, 2600);
  }
  function fail(e) { console.error(e); toast(friendly(e), true); }
  function friendly(e) {
    var m = (e && e.message) || String(e);
    if (/Database error saving new user|invitation/i.test(m)) return "Code d'invitation invalide ou déjà utilisé.";
    if (/Invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
    if (/Email not confirmed/i.test(m)) return "Confirme d'abord ton e-mail (regarde ta boîte mail).";
    if (/already registered/i.test(m)) return 'Un compte existe déjà avec cet e-mail.';
    if (/Password should be/i.test(m)) return 'Mot de passe trop court (8 caractères minimum).';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Pas de connexion internet.';
    if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return 'Vidéo trop lourde (50 Mo max).';
    return m;
  }
  function nameOf(id) { var p = S.profiles[id]; return (p && p.full_name) || 'Sans nom'; }
  function initials(n) { return String(n).trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase() || '?'; }
  function colorFor(id) { var h = 0; String(id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; }
  function avatar(id, lg) { return '<span class="av' + (lg ? ' lg' : '') + '" style="background:' + colorFor(id) + '">' + esc(initials(nameOf(id))) + '</span>'; }
  function kindTag(k) { var K = KINDS[k] || KINDS.autre; return '<span class="kind" style="--c:' + K[1] + '">' + K[0] + '</span>'; }
  function prog(id) { return S.programs.find(function (p) { return p.id === id; }); }
  function athletes() {
    return Object.keys(S.profiles).map(function (k) { return S.profiles[k]; })
      .filter(function (p) { return p.role === 'athlete'; })
      .sort(function (a, b) { return a.full_name.localeCompare(b.full_name, 'fr'); });
  }
  function progsOfAthlete(aid) {
    var ids = S.members.filter(function (m) { return m.athlete_id === aid; }).map(function (m) { return m.program_id; });
    return S.programs.filter(function (p) { return ids.indexOf(p.id) >= 0; });
  }
  function myProgramIds() { return progsOfAthlete(S.me.id).map(function (p) { return p.id; }); }
  function isCoach() { return S.me && S.me.role === 'coach'; }
  function view() { return $('#view'); }
  function go(h) { if (location.hash === h) router(); else location.hash = h; }
  function backLink(h, label) { return '<a class="back" href="' + h + '">' + I.back + esc(label || 'Retour') + '</a>'; }
  function busy(btn, on, txt) {
    if (!btn) return;
    if (on) { btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.textContent = txt || '…'; }
    else { btn.disabled = false; if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }
  }
  function on(sel, ev, fn) { $$(sel).forEach(function (el) { el.addEventListener(ev, function (e) { fn(e, el); }); }); }

  function fmtScore(type, score) {
    if (!score && score !== 0) return '';
    if (type === 'charge') return score + ' kg';
    if (type === 'reps') return score + ' reps';
    if (type === 'rounds') return score + ' (tours + reps)';
    return String(score);
  }
  function bestRecords(records) {
    var best = {};
    records.forEach(function (r) { if (!best[r.lift] || Number(r.kg) > Number(best[r.lift].kg)) best[r.lift] = r; });
    return best;
  }
  // "3 x 2 @ 75%" -> "3 x 2 @ 75% (≈ 56 kg)" si un record existe pour le mouvement de référence
  function withKg(content, max) {
    var html = esc(content);
    if (!max) return html;
    return html.replace(/(\d{2,3}(?:[.,]\d)?)\s?%/g, function (m, p) {
      var kg = Math.round(max * parseFloat(p.replace(',', '.')) / 100);
      return m + ' <span class="pct">≈ ' + kg + ' kg</span>';
    });
  }

  // ------------------------------------------------------------ Données de base
  async function loadBase() {
    var r = await Promise.all([
      db.select('profiles', { order: ['full_name'] }),
      db.select('programs', { order: ['created_at'] }),
      db.select('program_members')
    ]);
    S.profiles = {}; r[0].forEach(function (p) { S.profiles[p.id] = p; });
    S.members = r[2];
    S.programs = isCoach() ? r[1] : r[1].filter(function (p) { return S.members.some(function (m) { return m.program_id === p.id && m.athlete_id === S.me.id; }); });
  }

  async function saveSession(s) {
    var row = { program_id: s.program_id, day: s.day, title: s.title, notes: s.notes, published: s.published };
    var saved = s.id ? await db.update('sessions', s.id, row) : await db.insert('sessions', row);
    var existing = s.id ? await db.select('blocks', { eq: { session_id: saved.id } }) : [];
    var keep = s.blocks.filter(function (b) { return b.id; }).map(function (b) { return b.id; });
    for (var i = 0; i < existing.length; i++) if (keep.indexOf(existing[i].id) < 0) await db.remove('blocks', { eq: { id: existing[i].id } });
    for (var j = 0; j < s.blocks.length; j++) {
      var b = s.blocks[j];
      var br = { session_id: saved.id, position: j, kind: b.kind, title: b.title, content: b.content, note: b.note || '', lift: b.lift || '', score_type: b.score_type };
      if (b.id) await db.update('blocks', b.id, br); else await db.insert('blocks', br);
    }
    return saved;
  }
  async function duplicateSession(id, day, programId, published) {
    var src = (await db.select('sessions', { eq: { id: id } }))[0];
    var blocks = await db.select('blocks', { eq: { session_id: id }, order: ['position'] });
    return saveSession({
      id: null, program_id: programId || src.program_id, day: day, title: src.title, notes: src.notes,
      published: published == null ? src.published : published,
      blocks: blocks.map(function (b) { return { kind: b.kind, title: b.title, content: b.content, note: b.note || '', lift: b.lift, score_type: b.score_type }; })
    });
  }

  // ------------------------------------------------------------ Shell
  function tabs() {
    return isCoach()
      ? [['planning', 'Planning', I.cal], ['retours', 'Retours', I.video], ['athletes', 'Athlètes', I.users], ['messages', 'Messages', I.chat], ['compte', 'Compte', I.user]]
      : [['', 'Séances', I.cal], ['records', 'Records', I.trophy], ['chrono', 'Chrono', I.timer], ['messages', 'Messages', I.chat], ['compte', 'Compte', I.user]];
  }
  function renderShell() {
    $('#app').innerHTML =
      '<header class="top"><div class="brand"><img src="logo.png" alt="' + esc(APP_NAME) + '"></div>' +
      '<div class="row">' + (db.demo ? '<span class="pill demo">Démo</span>' : '') +
      '<span class="pill">' + (isCoach() ? 'Coach' : 'Athlète') + '</span></div></header>' +
      '<main id="view"></main>' +
      '<nav class="tabs">' + tabs().map(function (t) {
        return '<a href="#/' + t[0] + '" data-tab="' + t[0] + '">' + t[2] + '<span>' + t[1] + '</span><span class="badge" hidden></span></a>';
      }).join('') + '</nav>';
  }
  var TAB_OF = { seance: 'planning', resultat: null, athlete: 'athletes', programmes: 'athletes', programme: 'athletes', invitations: 'athletes', bloc: '' };
  function markTab(first) {
    var t = first in TAB_OF ? TAB_OF[first] : first;
    if (first === 'resultat') t = isCoach() ? 'retours' : '';
    if (isCoach() && first === '') t = 'planning';
    $$('.tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === t); });
  }
  async function refreshBadges() {
    try {
      var msgs = await db.select('messages', { eq: { seen: false } });
      var unread = msgs.filter(function (m) { return m.author_id !== S.me.id && (isCoach() || m.athlete_id === S.me.id); }).length;
      setBadge('messages', unread);
      if (isCoach()) setBadge('retours', (await db.select('results', { eq: { reviewed: false } })).length);
    } catch (e) { /* silencieux */ }
  }
  function setBadge(tab, n) {
    var a = $('.tabs a[data-tab="' + tab + '"] .badge');
    if (!a) return;
    a.hidden = !n; a.textContent = n > 99 ? '99+' : n;
  }

  // ------------------------------------------------------------ Routeur
  async function router() {
    if (!S.me) return;
    if (S.cleanup) { try { S.cleanup(); } catch (e) { } S.cleanup = null; }
    var h = location.hash.slice(1) || '/';
    var qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var q = {}; new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '').forEach(function (v, k) { q[k] = v; });
    var p = path.split('/').filter(Boolean);
    var first = p[0] || '';
    markTab(first);
    window.scrollTo(0, 0);
    var v = view();
    try {
      if (isCoach()) {
        if (first === '' || first === 'planning') await vPlanning();
        else if (first === 'seance') await vEditor(p[1], q);
        else if (first === 'retours') await vInbox();
        else if (first === 'resultat') await vResult(p[1]);
        else if (first === 'athletes') await vAthletes();
        else if (first === 'athlete') await vAthlete(p[1]);
        else if (first === 'messages') { if (p[1]) await vChat(p[1]); else await vThreads(); }
        else if (first === 'programmes') await vPrograms();
        else if (first === 'programme') await vProgram(p[1]);
        else if (first === 'invitations') await vInvites();
        else if (first === 'compte') await vAccount();
        else go('#/planning');
      } else {
        if (first === '') await vHome();
        else if (first === 'bloc') await vBlock(p[1]);
        else if (first === 'resultat') await vResult(p[1]);
        else if (first === 'records') await vRecords();
        else if (first === 'chrono') vChrono();
        else if (first === 'messages') await vChat(S.me.id);
        else if (first === 'compte') await vAccount();
        else go('#/');
      }
    } catch (e) {
      console.error(e);
      v.innerHTML = '<div class="err">' + esc(friendly(e)) + '</div>';
    }
    refreshBadges();
  }

  // ============================================================ COACH

  // ---------- Planning ----------
  async function vPlanning() {
    var v = view();
    if (!S.programs.length) {
      v.innerHTML = '<h1>Planning</h1><div class="empty"><p>Crée d\'abord un programme (groupe ou suivi individuel), puis ajoute tes athlètes.</p>' +
        '<a class="btn primary" href="#/programmes">' + I.plus + 'Créer un programme</a></div>';
      return;
    }
    if (!S.weekStart) S.weekStart = mondayOf(today());
    if (S.progFilter !== 'all' && !prog(S.progFilter)) S.progFilter = 'all';
    var ws = S.weekStart, we = addDays(ws, 6);
    var ids = S.progFilter === 'all' ? S.programs.map(function (p) { return p.id; }) : [S.progFilter];
    var sessions = await db.select('sessions', { in: { program_id: ids }, gte: { day: ws }, lte: { day: we }, order: ['created_at'] });
    var blocks = await db.select('blocks', { in: { session_id: sessions.map(function (s) { return s.id; }) }, order: ['position'] });
    var results = await db.select('results', { in: { block_id: blocks.map(function (b) { return b.id; }) } });

    var html = '<div class="head"><h1>Planning</h1><a class="btn sm ghost" href="#/programmes">Programmes</a></div>';
    html += '<div class="chips"><button class="chip' + (S.progFilter === 'all' ? ' on' : '') + '" data-p="all">Tous</button>' +
      S.programs.map(function (p) {
        return '<button class="chip' + (S.progFilter === p.id ? ' on' : '') + '" data-p="' + p.id + '"><span class="dot" style="background:' + esc(p.color) + '"></span>' + esc(p.name) + '</button>';
      }).join('') + '</div>';
    html += '<div class="weeknav"><button class="btn icon" id="wprev">' + I.back + '</button>' +
      '<div style="text-align:center"><b>Semaine du ' + esc(parseIso(ws).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })) + '</b>' +
      (ws !== mondayOf(today()) ? '<br><a href="#" id="wtoday" class="small">Revenir à cette semaine</a>' : '') + '</div>' +
      '<button class="btn icon" id="wnext">' + I.next + '</button></div>';

    for (var i = 0; i < 7; i++) {
      var d = addDays(ws, i);
      var ds = sessions.filter(function (s) { return s.day === d; });
      html += '<div class="day"><div class="day-h"><span class="d' + (d === today() ? ' today' : '') + '">' + esc(dayLabel(d, true)) + '</span>' +
        '<a class="btn sm ghost" href="#/seance/new?day=' + d + '&prog=' + S.progFilter + '">' + I.plus + 'Séance</a></div>';
      if (!ds.length) html += '<div class="none">Repos</div>';
      ds.forEach(function (s) {
        var p = prog(s.program_id) || {};
        var bl = blocks.filter(function (b) { return b.session_id === s.id; });
        var nres = results.filter(function (r) { return bl.some(function (b) { return b.id === r.block_id; }); });
        var who = {}; nres.forEach(function (r) { who[r.athlete_id] = 1; });
        html += '<a class="card bar" style="--c:' + esc(p.color) + '" href="#/seance/' + s.id + '">' +
          '<div class="spread"><h3>' + esc(s.title || 'Séance') + '</h3>' + (s.published ? '' : '<span class="tag draft">Brouillon</span>') + '</div>' +
          '<div class="small muted">' + esc(p.name || '') + (Object.keys(who).length ? ' · ' + Object.keys(who).length + ' athlète(s) ont noté' : '') + '</div>' +
          '<div class="sess-kinds">' + bl.map(function (b) { return kindTag(b.kind) + '<span class="small">' + esc(b.title) + '</span>'; }).join('') + '</div></a>';
      });
      html += '</div>';
    }
    html += '<div class="actions"><button class="btn ghost" id="copyweek">Copier cette semaine sur la suivante</button></div>';
    v.innerHTML = html;

    on('.chip', 'click', function (e, el) { S.progFilter = el.dataset.p; router(); });
    $('#wprev').onclick = function () { S.weekStart = addDays(S.weekStart, -7); router(); };
    $('#wnext').onclick = function () { S.weekStart = addDays(S.weekStart, 7); router(); };
    if ($('#wtoday')) $('#wtoday').onclick = function (e) { e.preventDefault(); S.weekStart = mondayOf(today()); router(); };
    $('#copyweek').onclick = async function () {
      if (!sessions.length) return toast('Aucune séance à copier.');
      if (!confirm('Copier les ' + sessions.length + ' séance(s) de cette semaine sur la semaine suivante (en brouillon) ?')) return;
      busy(this, true, 'Copie…');
      try {
        for (var i = 0; i < sessions.length; i++) await duplicateSession(sessions[i].id, addDays(sessions[i].day, 7), null, false);
        S.weekStart = addDays(S.weekStart, 7);
        toast('Semaine copiée en brouillon. Publie les séances quand elles sont prêtes.');
        router();
      } catch (e) { fail(e); busy(this, false); }
    };
  }

  // ---------- Éditeur de séance ----------
  function newBlock(kind) { return { id: null, kind: kind || 'haltero', title: '', content: '', note: '', lift: '', score_type: 'charge' }; }
  async function vEditor(id, q) {
    var v = view();
    if (!S.programs.length) return go('#/programmes');
    var s;
    if (id === 'new') {
      s = { id: null, program_id: (q.prog && prog(q.prog)) ? q.prog : S.programs[0].id, day: q.day || today(), title: '', notes: '', published: true, blocks: [newBlock('echauffement')] };
      s.blocks[0].score_type = 'aucun'; s.blocks[0].title = 'Échauffement';
    } else {
      var row = (await db.select('sessions', { eq: { id: id } }))[0];
      if (!row) throw new Error('Séance introuvable');
      s = Object.assign({}, row, { blocks: await db.select('blocks', { eq: { session_id: id }, order: ['position'] }) });
    }
    var resCount = 0;
    if (s.id && s.blocks.length) resCount = (await db.select('results', { in: { block_id: s.blocks.filter(function (b) { return b.id; }).map(function (b) { return b.id; }) } })).length;

    function readForm() {
      s.program_id = $('#e-prog').value; s.day = $('#e-day').value; s.title = $('#e-title').value.trim();
      s.notes = $('#e-notes').value; s.published = $('#e-pub').checked;
      $$('.eblock').forEach(function (el, i) {
        var b = s.blocks[i];
        b.kind = $('.b-kind', el).value; b.title = $('.b-title', el).value.trim(); b.content = $('.b-content', el).value; b.note = $('.b-note', el).value;
        b.lift = $('.b-lift', el).value; b.score_type = $('.b-score', el).value;
      });
    }
    function opt(val, label, cur) { return '<option value="' + esc(val) + '"' + (val === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
    function blockHtml(b, i) {
      var K = KINDS[b.kind] || KINDS.autre;
      return '<div class="eblock" style="--c:' + K[1] + '">' +
        '<div class="spread"><b>Bloc ' + (i + 1) + '</b><div class="tools">' +
        '<button class="btn icon sm" data-up="' + i + '" title="Monter">' + I.up + '</button>' +
        '<button class="btn icon sm" data-down="' + i + '" title="Descendre">' + I.down + '</button>' +
        '<button class="btn icon sm danger" data-del="' + i + '" title="Supprimer">' + I.x + '</button></div></div>' +
        '<div class="grid2"><div><label class="f">Type</label><select class="b-kind">' +
        Object.keys(KINDS).map(function (k) { return opt(k, KINDS[k][0], b.kind); }).join('') + '</select></div>' +
        '<div><label class="f">Titre</label><input type="text" class="b-title" value="' + esc(b.title) + '" placeholder="Ex. Arraché"></div></div>' +
        '<label class="f">Contenu</label><textarea class="b-content" placeholder="Ex.&#10;3 x 2 @ 75%&#10;3 x 1 @ 80%">' + esc(b.content) + '</textarea>' +
        '<label class="f">Note pour l\'athlète (facultatif)</label><textarea class="b-note" style="min-height:60px" placeholder="Ex. Reste sur les talons, tire jusqu\'en haut">' + esc(b.note || '') + '</textarea>' +
        '<div class="grid2"><div><label class="f">% calculés sur le record de</label><select class="b-lift">' + opt('', '— aucun —', b.lift) +
        LIFTS.map(function (l) { return opt(l, l, b.lift); }).join('') +
        (b.lift && LIFTS.indexOf(b.lift) < 0 ? opt(b.lift, b.lift, b.lift) : '') + '</select></div>' +
        '<div><label class="f">Résultat demandé</label><select class="b-score">' +
        Object.keys(SCORES).map(function (k) { return opt(k, SCORES[k], b.score_type); }).join('') + '</select></div></div></div>';
    }
    function draw() {
      v.innerHTML = backLink('#/planning', 'Planning') +
        '<h1>' + (s.id ? 'Modifier la séance' : 'Nouvelle séance') + '</h1>' +
        (resCount ? '<div class="card small"><b>' + resCount + '</b> résultat(s) déjà notés sur cette séance. Supprimer un bloc supprime aussi ses résultats.</div>' : '') +
        '<div class="grid2"><div><label class="f">Programme</label><select id="e-prog">' +
        S.programs.map(function (p) { return opt(p.id, p.name, s.program_id); }).join('') + '</select></div>' +
        '<div><label class="f">Date</label><input type="date" id="e-day" value="' + esc(s.day) + '"></div></div>' +
        '<label class="f">Titre de la séance</label><input type="text" id="e-title" value="' + esc(s.title) + '" placeholder="Ex. Technique arraché">' +
        '<label class="f">Consignes générales</label><textarea id="e-notes" placeholder="Objectif du jour, rappels…">' + esc(s.notes) + '</textarea>' +
        '<label class="switch"><input type="checkbox" id="e-pub"' + (s.published ? ' checked' : '') + '> Publiée (visible par les athlètes)</label>' +
        '<div id="blocks">' + s.blocks.map(blockHtml).join('') + '</div>' +
        '<div class="actions">' + Object.keys(KINDS).map(function (k) {
          return '<button class="btn sm ghost" data-add="' + k + '">' + I.plus + KINDS[k][0] + '</button>';
        }).join('') + '</div>' +
        '<div class="sticky-save"><button class="btn primary block" id="e-save">' + I.check + 'Enregistrer</button></div>' +
        (s.id ? '<h2>Autres actions</h2><div class="card"><label class="f" style="margin-top:0">Dupliquer vers</label>' +
          '<div class="grid2"><input type="date" id="d-day" value="' + esc(addDays(s.day, 7)) + '"><select id="d-prog">' +
          S.programs.map(function (p) { return opt(p.id, p.name, s.program_id); }).join('') + '</select></div>' +
          '<div class="actions"><button class="btn" id="e-dup">Dupliquer</button><button class="btn danger" id="e-del">Supprimer la séance</button></div></div>' : '');

      on('[data-add]', 'click', function (e, el) {
        readForm(); var b = newBlock(el.dataset.add); b.title = KINDS[el.dataset.add][0];
        if (el.dataset.add === 'echauffement' || el.dataset.add === 'mobilite' || el.dataset.add === 'accessoires') b.score_type = 'aucun';
        if (el.dataset.add === 'metcon') b.score_type = 'temps';
        s.blocks.push(b); draw();
        var all = $$('.eblock'); all[all.length - 1].scrollIntoView({ block: 'center' });
      });
      on('[data-up]', 'click', function (e, el) { readForm(); var i = +el.dataset.up; if (i > 0) { var t = s.blocks[i - 1]; s.blocks[i - 1] = s.blocks[i]; s.blocks[i] = t; draw(); } });
      on('[data-down]', 'click', function (e, el) { readForm(); var i = +el.dataset.down; if (i < s.blocks.length - 1) { var t = s.blocks[i + 1]; s.blocks[i + 1] = s.blocks[i]; s.blocks[i] = t; draw(); } });
      on('[data-del]', 'click', function (e, el) { readForm(); if (confirm('Supprimer ce bloc ?')) { s.blocks.splice(+el.dataset.del, 1); draw(); } });
      on('.b-kind', 'change', function (e, el) { el.closest('.eblock').style.setProperty('--c', (KINDS[el.value] || KINDS.autre)[1]); });
      $('#e-save').onclick = async function () {
        readForm();
        if (!s.day) return toast('Choisis une date.', true);
        busy(this, true, 'Enregistrement…');
        try {
          await saveSession(s);
          S.weekStart = mondayOf(s.day);
          toast('Séance enregistrée');
          go('#/planning');
        } catch (e) { fail(e); busy(this, false); }
      };
      if (s.id) {
        $('#e-dup').onclick = async function () {
          busy(this, true, 'Copie…');
          try { var n = await duplicateSession(s.id, $('#d-day').value, $('#d-prog').value); toast('Séance dupliquée'); go('#/seance/' + n.id); }
          catch (e) { fail(e); busy(this, false); }
        };
        $('#e-del').onclick = async function () {
          if (!confirm('Supprimer définitivement cette séance et tous ses résultats ?')) return;
          try { await db.remove('sessions', { eq: { id: s.id } }); toast('Séance supprimée'); go('#/planning'); } catch (e) { fail(e); }
        };
      }
    }
    draw();
  }

  // ---------- Retours (boîte de réception vidéos / résultats) ----------
  async function vInbox() {
    var v = view();
    var f = S.inboxFilter === 'todo' ? { eq: { reviewed: false } } : {};
    f.order = ['updated_at', false]; f.limit = 100;
    var res = await db.select('results', f);
    var blocks = await db.select('blocks', { in: { id: uniq(res.map(function (r) { return r.block_id; })) } });
    var sessions = await db.select('sessions', { in: { id: uniq(blocks.map(function (b) { return b.session_id; })) } });
    var html = '<h1>Retours</h1><div class="chips">' +
      '<button class="chip' + (S.inboxFilter === 'todo' ? ' on' : '') + '" data-f="todo">À traiter</button>' +
      '<button class="chip' + (S.inboxFilter === 'all' ? ' on' : '') + '" data-f="all">Tout</button></div>';
    if (!res.length) html += '<div class="empty">' + (S.inboxFilter === 'todo' ? 'Rien à traiter. Les résultats et vidéos de tes athlètes arriveront ici.' : 'Aucun résultat pour le moment.') + '</div>';
    res.forEach(function (r) {
      var b = blocks.find(function (x) { return x.id === r.block_id; }) || {};
      var s = sessions.find(function (x) { return x.id === b.session_id; }) || {};
      html += '<a class="card" href="#/resultat/' + r.id + '"><div class="row">' + avatar(r.athlete_id) +
        '<div class="grow"><div class="spread"><b>' + esc(nameOf(r.athlete_id)) + '</b><span class="small muted">' + esc(ago(r.updated_at || r.created_at)) + '</span></div>' +
        '<div class="small muted">' + esc(s.day ? dayLabel(s.day) : '') + ' · ' + esc(b.title || '') + '</div></div></div>' +
        '<div class="spread" style="margin-top:8px"><span>' + (r.score ? '<b>' + esc(fmtScore(b.score_type, r.score)) + '</b>' : '<span class="muted">Pas de score</span>') +
        '</span>' +
        '<span class="row">' + (r.video_path || r.video_link ? '<span class="tag">' + 'Vidéo' + '</span>' : '') +
        (r.reviewed ? '<span class="chip-ok">Vu</span>' : '<span class="chip-todo">À voir</span>') + '</span></div>' +
        (r.notes ? '<div class="small" style="margin-top:6px">« ' + esc(r.notes.length > 120 ? r.notes.slice(0, 120) + '…' : r.notes) + ' »</div>' : '') + '</a>';
    });
    v.innerHTML = html;
    on('[data-f]', 'click', function (e, el) { S.inboxFilter = el.dataset.f; router(); });
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }

  // ---------- Détail d'un résultat (coach + athlète) ----------
  async function vResult(id) {
    var v = view();
    var r = (await db.select('results', { eq: { id: id } }))[0];
    if (!r) throw new Error('Résultat introuvable');
    var b = (await db.select('blocks', { eq: { id: r.block_id } }))[0] || {};
    var s = (await db.select('sessions', { eq: { id: b.session_id } }))[0] || {};
    var comments = await db.select('comments', { eq: { result_id: id }, order: ['created_at'] });
    var url = r.video_path ? await db.fileUrl(r.video_path) : '';
    var max = null;
    if (b.lift) { var rec = await db.select('records', { eq: { athlete_id: r.athlete_id, lift: b.lift } }); var br = bestRecords(rec)[b.lift]; if (br) max = Number(br.kg); }

    v.innerHTML = backLink(isCoach() ? '#/retours' : '#/bloc/' + b.id, isCoach() ? 'Retours' : 'Bloc') +
      '<div class="row" style="margin-bottom:12px">' + avatar(r.athlete_id, true) + '<div><h1 style="margin:0">' + esc(nameOf(r.athlete_id)) + '</h1>' +
      '<div class="muted small">' + esc(s.day ? dayLabel(s.day, true) : '') + ' · ' + esc(s.title || '') + '</div></div></div>' +
      '<div class="card bar" style="--c:' + (KINDS[b.kind] || KINDS.autre)[1] + '">' + kindTag(b.kind) + '<h3 style="margin-top:4px">' + esc(b.title) + '</h3>' +
      '<pre class="content small" style="margin-top:6px">' + withKg(b.content, max) + '</pre>' + noteHtml(b.note) + '</div>' +
      '<div class="card"><div class="kv">' +
      '<div>Résultat<br><b class="score">' + esc(fmtScore(b.score_type, r.score) || '—') + '</b></div>' +
      (max ? '<div>Record ' + esc(b.lift) + '<br><b class="score">' + max + ' kg</b></div>' : '') + '</div>' +
      (r.notes ? '<p style="margin:10px 0 0">' + esc(r.notes) + '</p>' : '') +
      (url ? '<video src="' + esc(url) + '" controls playsinline preload="metadata"></video>' : '') +
      (r.video_link ? '<p><a href="' + esc(safeUrl(r.video_link)) + '" target="_blank" rel="noopener">Ouvrir la vidéo (lien)</a></p>' : '') +
      '<div class="small muted" style="margin-top:8px">Envoyé ' + esc(ago(r.updated_at || r.created_at)) + '</div></div>' +
      '<h2>Retours</h2><div class="card" id="cmts">' + commentsHtml(comments) + '</div>' +
      '<form id="cform" class="card"><textarea id="cbody" placeholder="' + (isCoach() ? 'Ton retour technique…' : 'Répondre au coach…') + '" required></textarea>' +
      '<div class="actions"><button class="btn primary" type="submit">' + I.send + 'Envoyer</button>' +
      (isCoach() ? '<button class="btn" type="button" id="markrev">' + (r.reviewed ? 'Remettre « à voir »' : 'Marquer comme vu') + '</button>' : '') + '</div></form>';

    $('#cform').onsubmit = async function (e) {
      e.preventDefault();
      var body = $('#cbody').value.trim(); if (!body) return;
      var btn = $('button[type=submit]', this); busy(btn, true, 'Envoi…');
      try {
        await db.insert('comments', { result_id: id, author_id: S.me.id, body: body });
        if (isCoach() && !r.reviewed) await db.update('results', id, { reviewed: true });
        toast('Retour envoyé'); router();
      } catch (err) { fail(err); busy(btn, false); }
    };
    if ($('#markrev')) $('#markrev').onclick = async function () {
      try { await db.update('results', id, { reviewed: !r.reviewed }); toast(r.reviewed ? 'Remis à voir' : 'Marqué comme vu'); router(); } catch (e) { fail(e); }
    };
  }
  function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : 'https://' + u; }
  function commentsHtml(list) {
    if (!list.length) return '<div class="muted small">Pas encore de retour.</div>';
    return list.map(function (c) {
      return '<div class="cmt">' + avatar(c.author_id) + '<div class="grow"><div class="spread"><span class="who">' + esc(nameOf(c.author_id)) +
        (S.profiles[c.author_id] && S.profiles[c.author_id].role === 'coach' ? ' · coach' : '') + '</span><span class="small muted">' + esc(ago(c.created_at)) + '</span></div>' +
        '<div style="white-space:pre-wrap">' + esc(c.body) + '</div></div></div>';
    }).join('');
  }

  // ---------- Athlètes ----------
  async function vAthletes() {
    var v = view();
    var list = athletes();
    var todo = await db.select('results', { eq: { reviewed: false } });
    var html = '<div class="head"><h1>Athlètes</h1></div><div class="actions" style="margin:0 0 14px">' +
      '<a class="btn primary" href="#/invitations">' + I.plus + 'Inviter un athlète</a><a class="btn" href="#/programmes">Programmes</a></div>';
    if (!list.length) html += '<div class="empty">Aucun athlète pour l\'instant. Crée un code d\'invitation et envoie le lien à tes athlètes : ils créent leur propre compte.</div>';
    list.forEach(function (a) {
      var n = todo.filter(function (r) { return r.athlete_id === a.id; }).length;
      var ps = progsOfAthlete(a.id);
      html += '<a class="card" href="#/athlete/' + a.id + '"><div class="row">' + avatar(a.id) + '<div class="grow"><b>' + esc(a.full_name || 'Sans nom') + '</b>' +
        '<div class="small muted">' + (ps.length ? ps.map(function (p) { return esc(p.name); }).join(' · ') : 'Dans aucun programme') + '</div></div>' +
        (n ? '<span class="chip-todo">' + n + ' à voir</span>' : '') + '</div></a>';
    });
    v.innerHTML = html;
  }

  async function vAthlete(id) {
    var v = view();
    var a = S.profiles[id];
    if (!a) throw new Error('Athlète introuvable');
    var records = await db.select('records', { eq: { athlete_id: id }, order: ['day', false] });
    var res = await db.select('results', { eq: { athlete_id: id }, order: ['updated_at', false], limit: 15 });
    var blocks = await db.select('blocks', { in: { id: uniq(res.map(function (r) { return r.block_id; })) } });
    var sessions = await db.select('sessions', { in: { id: uniq(blocks.map(function (b) { return b.session_id; })) } });
    var mine = S.members.filter(function (m) { return m.athlete_id === id; }).map(function (m) { return m.program_id; });
    var best = bestRecords(records);

    var html = backLink('#/athletes', 'Athlètes') +
      '<div class="row" style="margin-bottom:14px">' + avatar(id, true) + '<div class="grow"><h1 style="margin:0">' + esc(a.full_name || 'Sans nom') + '</h1></div>' +
      '<a class="btn" href="#/messages/' + id + '">' + I.chat + 'Message</a></div>' +
      '<h2>Programmes</h2><div class="card">' + (S.programs.length ? S.programs.map(function (p) {
        return '<label class="check"><input type="checkbox" data-prog="' + p.id + '"' + (mine.indexOf(p.id) >= 0 ? ' checked' : '') + '>' +
          '<span class="dot" style="width:10px;height:10px;border-radius:50%;background:' + esc(p.color) + '"></span>' + esc(p.name) + '</label>';
      }).join('') : '<span class="muted">Aucun programme. <a href="#/programmes">En créer un</a></span>') + '</div>' +
      '<h2>Records</h2><div class="card">' + (Object.keys(best).length ? Object.keys(best).map(function (l) {
        return '<div class="rec"><div><b>' + esc(l) + '</b><div class="small muted">' + esc(dayLabel(best[l].day)) + '</div></div><div class="kg">' + esc(best[l].kg) + ' kg</div></div>';
      }).join('') : '<div class="muted small">Aucun record enregistré.</div>') + '</div>' +
      '<h2>Derniers résultats</h2>';
    if (!res.length) html += '<div class="empty">Aucun résultat.</div>';
    res.forEach(function (r) {
      var b = blocks.find(function (x) { return x.id === r.block_id; }) || {};
      var s = sessions.find(function (x) { return x.id === b.session_id; }) || {};
      html += '<a class="card" href="#/resultat/' + r.id + '"><div class="spread"><div><b>' + esc(b.title || '') + '</b><div class="small muted">' + esc(s.day ? dayLabel(s.day) : '') + '</div></div>' +
        '<div class="row"><b>' + esc(fmtScore(b.score_type, r.score)) + '</b>' + (r.video_path || r.video_link ? '<span class="tag">Vidéo</span>' : '') +
        (r.reviewed ? '<span class="chip-ok">Vu</span>' : '<span class="chip-todo">À voir</span>') + '</div></div></a>';
    });
    v.innerHTML = html;
    on('[data-prog]', 'change', async function (e, el) {
      try {
        if (el.checked) { await db.insert('program_members', { program_id: el.dataset.prog, athlete_id: id }); S.members.push({ program_id: el.dataset.prog, athlete_id: id }); }
        else {
          await db.remove('program_members', { eq: { program_id: el.dataset.prog, athlete_id: id } });
          S.members = S.members.filter(function (m) { return !(m.program_id === el.dataset.prog && m.athlete_id === id); });
        }
        toast('Programme mis à jour');
      } catch (err) { fail(err); el.checked = !el.checked; }
    });
  }

  // ---------- Programmes ----------
  async function vPrograms() {
    var v = view();
    var html = backLink('#/athletes', 'Athlètes') + '<h1>Programmes</h1>' +
      '<p class="muted small">Un programme = un groupe (club, équipe) ou un suivi individuel. Chaque séance appartient à un programme ; les athlètes membres la voient.</p>';
    S.programs.forEach(function (p) {
      var n = S.members.filter(function (m) { return m.program_id === p.id; }).length;
      html += '<a class="card bar" style="--c:' + esc(p.color) + '" href="#/programme/' + p.id + '"><div class="spread"><b>' + esc(p.name) + '</b><span class="small muted">' + n + ' athlète(s)</span></div>' +
        (p.description ? '<div class="small muted">' + esc(p.description) + '</div>' : '') + '</a>';
    });
    html += '<a class="btn primary block" style="margin-top:14px" href="#/programme/new">' + I.plus + 'Nouveau programme</a>';
    v.innerHTML = html;
  }
  async function vProgram(id) {
    var v = view();
    var p = id === 'new' ? { id: null, name: '', description: '', color: COLORS[S.programs.length % COLORS.length] } : prog(id);
    if (!p) throw new Error('Programme introuvable');
    var mem = S.members.filter(function (m) { return m.program_id === p.id; }).map(function (m) { return m.athlete_id; });
    v.innerHTML = backLink('#/programmes', 'Programmes') + '<h1>' + (p.id ? 'Modifier le programme' : 'Nouveau programme') + '</h1>' +
      '<label class="f">Nom</label><input type="text" id="p-name" value="' + esc(p.name) + '" placeholder="Ex. Haltéro – Groupe compétition">' +
      '<label class="f">Description</label><textarea id="p-desc" placeholder="Objectif, public, période…">' + esc(p.description) + '</textarea>' +
      '<label class="f">Couleur</label><div class="row wrap">' + COLORS.map(function (c) {
        return '<button class="chip' + (c === p.color ? ' on' : '') + '" data-col="' + c + '"><span class="dot" style="background:' + c + '"></span>' + '</button>';
      }).join('') + '</div>' +
      '<h2>Athlètes du programme</h2><div class="card">' + (athletes().length ? athletes().map(function (a) {
        return '<label class="check"><input type="checkbox" data-a="' + a.id + '"' + (mem.indexOf(a.id) >= 0 ? ' checked' : '') + '>' + avatar(a.id) + esc(a.full_name || 'Sans nom') + '</label>';
      }).join('') : '<span class="muted small">Aucun athlète inscrit. <a href="#/invitations">Inviter</a></span>') + '</div>' +
      '<div class="actions"><button class="btn primary" id="p-save">' + I.check + 'Enregistrer</button>' + (p.id ? '<button class="btn danger" id="p-del">Supprimer</button>' : '') + '</div>';
    var color = p.color;
    on('[data-col]', 'click', function (e, el) { color = el.dataset.col; $$('[data-col]').forEach(function (x) { x.classList.toggle('on', x === el); }); });
    $('#p-save').onclick = async function () {
      var name = $('#p-name').value.trim();
      if (!name) return toast('Donne un nom au programme.', true);
      busy(this, true, 'Enregistrement…');
      try {
        var row = { name: name, description: $('#p-desc').value.trim(), color: color };
        var saved = p.id ? await db.update('programs', p.id, row) : await db.insert('programs', row);
        var want = $$('[data-a]').filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.a; });
        for (var i = 0; i < want.length; i++) if (mem.indexOf(want[i]) < 0) await db.insert('program_members', { program_id: saved.id, athlete_id: want[i] });
        for (var j = 0; j < mem.length; j++) if (want.indexOf(mem[j]) < 0) await db.remove('program_members', { eq: { program_id: saved.id, athlete_id: mem[j] } });
        await loadBase();
        toast('Programme enregistré'); go('#/programmes');
      } catch (e) { fail(e); busy(this, false); }
    };
    if ($('#p-del')) $('#p-del').onclick = async function () {
      if (!confirm('Supprimer ce programme ET toutes ses séances et résultats ? Action définitive.')) return;
      try { await db.remove('programs', { eq: { id: p.id } }); await loadBase(); toast('Programme supprimé'); go('#/programmes'); } catch (e) { fail(e); }
    };
  }

  // ---------- Invitations ----------
  function inviteLink(code) { return location.origin + location.pathname + '?invite=' + encodeURIComponent(code); }
  function newCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  async function vInvites() {
    var v = view();
    var list = await db.select('invites', { order: ['created_at', false] });
    var html = backLink('#/athletes', 'Athlètes') + '<h1>Invitations</h1>' +
      '<p class="muted small">Chaque code sert à créer UN compte athlète. Envoie le lien : l\'athlète choisit son e-mail et son mot de passe, il a ses propres accès.</p>' +
      '<div class="card"><label class="f" style="margin-top:0">Pour qui ? (repère)</label><input type="text" id="i-label" placeholder="Ex. Léa">' +
      '<label class="f">Ajouter directement au programme</label><select id="i-prog"><option value="">— aucun —</option>' +
      S.programs.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<div class="actions"><button class="btn primary" id="i-new">' + I.plus + 'Créer un code</button></div></div><h2>Codes</h2>';
    if (!list.length) html += '<div class="empty">Aucun code.</div>';
    list.forEach(function (i) {
      var p = prog(i.program_id);
      html += '<div class="card"><div class="spread"><div><b style="font-size:20px;letter-spacing:2px">' + esc(i.code) + '</b>' +
        '<div class="small muted">' + esc(i.label || '') + (p ? ' · ' + esc(p.name) : '') + '</div></div>' +
        (i.used_by ? '<span class="chip-ok">Utilisé par ' + esc(nameOf(i.used_by)) + '</span>' : '<span class="chip-todo">Libre</span>') + '</div>' +
        (i.used_by ? '' : '<div class="actions"><button class="btn sm" data-copy="' + esc(i.code) + '">Copier le lien</button>' +
          (navigator.share ? '<button class="btn sm" data-share="' + esc(i.code) + '">Partager</button>' : '') +
          '<button class="btn sm danger" data-del="' + i.id + '">Supprimer</button></div>') + '</div>';
    });
    v.innerHTML = html;
    $('#i-new').onclick = async function () {
      busy(this, true, 'Création…');
      try {
        await db.insert('invites', { code: newCode(), label: $('#i-label').value.trim(), program_id: $('#i-prog').value || null });
        toast('Code créé'); router();
      } catch (e) { fail(e); busy(this, false); }
    };
    on('[data-copy]', 'click', function (e, el) {
      var link = inviteLink(el.dataset.copy);
      var txt = 'Rejoins mon coaching sur ' + APP_NAME + ' : ' + link + ' (code ' + el.dataset.copy + ')';
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('Lien copié, colle-le dans un message'); })
        .catch(function () { prompt('Copie ce lien :', link); });
    });
    on('[data-share]', 'click', function (e, el) {
      navigator.share({ title: APP_NAME, text: 'Rejoins mon coaching (code ' + el.dataset.share + ')', url: inviteLink(el.dataset.share) }).catch(function () { });
    });
    on('[data-del]', 'click', async function (e, el) {
      if (!confirm('Supprimer ce code ?')) return;
      try { await db.remove('invites', { eq: { id: el.dataset.del } }); router(); } catch (err) { fail(err); }
    });
  }

  // ---------- Messages ----------
  async function vThreads() {
    var v = view();
    var msgs = await db.select('messages', { order: ['created_at', false] });
    var list = athletes().map(function (a) {
      var m = msgs.filter(function (x) { return x.athlete_id === a.id; });
      return { a: a, last: m[0], unread: m.filter(function (x) { return !x.seen && x.author_id !== S.me.id; }).length };
    }).sort(function (x, y) { return ((y.last && y.last.created_at) || '').localeCompare((x.last && x.last.created_at) || ''); });
    var html = '<h1>Messages</h1>';
    if (!list.length) html += '<div class="empty">Aucun athlète pour l\'instant.</div>';
    list.forEach(function (t) {
      html += '<a class="card" href="#/messages/' + t.a.id + '"><div class="row">' + avatar(t.a.id) + '<div class="grow"><div class="spread"><b>' + esc(t.a.full_name || 'Sans nom') + '</b>' +
        '<span class="small muted">' + esc(t.last ? ago(t.last.created_at) : '') + '</span></div>' +
        '<div class="small ' + (t.unread ? '' : 'muted') + '" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
        (t.last ? (t.last.author_id === S.me.id ? 'Toi : ' : '') + esc(t.last.body) : 'Aucun message') + '</div></div>' +
        (t.unread ? '<span class="badge" style="position:static;margin:0">' + t.unread + '</span>' : '') + '</div></a>';
    });
    v.innerHTML = html;
  }
  async function vChat(athleteId) {
    var v = view();
    var msgs = await db.select('messages', { eq: { athlete_id: athleteId }, order: ['created_at'] });
    var unseen = msgs.filter(function (m) { return !m.seen && m.author_id !== S.me.id; });
    Promise.all(unseen.map(function (m) { return db.update('messages', m.id, { seen: true }); })).then(refreshBadges).catch(function () { });
    var title = isCoach() ? nameOf(athleteId) : 'Mon coach';
    v.innerHTML = (isCoach() ? backLink('#/messages', 'Messages') : '') + '<h1>' + esc(title) + '</h1>' +
      '<div class="chat" id="chat">' + (msgs.length ? msgs.map(function (m) {
        return '<div class="bub ' + (m.author_id === S.me.id ? 'mine' : 'theirs') + '">' + esc(m.body) + '<span class="tm">' + esc(ago(m.created_at)) + '</span></div>';
      }).join('') : '<div class="empty">Pas encore de message. ' + (isCoach() ? 'Écris à ton athlète.' : 'Pose ta question à ton coach.') + '</div>') + '</div>' +
      '<div class="composer"><form id="mform"><input type="text" id="mbody" placeholder="Écrire un message…" autocomplete="off">' +
      '<button class="btn primary icon" type="submit" aria-label="Envoyer">' + I.send + '</button></form></div>';
    window.scrollTo(0, document.body.scrollHeight);
    $('#mform').onsubmit = async function (e) {
      e.preventDefault();
      var body = $('#mbody').value.trim(); if (!body) return;
      $('#mbody').value = '';
      try { await db.insert('messages', { athlete_id: athleteId, author_id: S.me.id, body: body, seen: false }); await vChat(athleteId); $('#mbody').focus(); }
      catch (err) { fail(err); $('#mbody').value = body; }
    };
  }

  // ============================================================ ATHLÈTE

  async function vHome() {
    var v = view();
    var pids = myProgramIds();
    if (!S.athleteDay) S.athleteDay = today();
    var ws = mondayOf(S.athleteDay), we = addDays(ws, 6);
    if (!pids.length) {
      v.innerHTML = '<h1>Bonjour ' + esc((S.me.full_name || '').split(' ')[0]) + '</h1><div class="empty">Ton coach ne t\'a pas encore ajouté à un programme. Tes séances apparaîtront ici.</div>';
      return;
    }
    var sessions = (await db.select('sessions', { in: { program_id: pids }, gte: { day: ws }, lte: { day: we }, order: ['created_at'] }))
      .filter(function (s) { return s.published; });
    var blocks = await db.select('blocks', { in: { session_id: sessions.map(function (s) { return s.id; }) }, order: ['position'] });
    var res = await db.select('results', { eq: { athlete_id: S.me.id }, in: { block_id: blocks.map(function (b) { return b.id; }) } });
    var cmts = await db.select('comments', { in: { result_id: res.map(function (r) { return r.id; }) } });

    function dayDone(d) {
      var bl = blocks.filter(function (b) { return sessions.some(function (s) { return s.id === b.session_id && s.day === d; }) && b.score_type !== 'aucun'; });
      return bl.length && bl.every(function (b) { return res.some(function (r) { return r.block_id === b.id; }); });
    }
    var html = '<div class="spread"><h1>' + esc(S.athleteDay === today() ? "Aujourd'hui" : dayLabel(S.athleteDay, true)) + '</h1>' +
      '<div class="row"><button class="btn icon sm" id="wprev">' + I.back + '</button><button class="btn icon sm" id="wnext">' + I.next + '</button></div></div>';
    html += '<div class="strip">';
    for (var i = 0; i < 7; i++) {
      var d = addDays(ws, i);
      var has = sessions.some(function (s) { return s.day === d; });
      html += '<button data-d="' + d + '" class="' + (d === S.athleteDay ? 'on ' : '') + (has ? 'has ' : '') + (has && dayDone(d) ? 'done ' : '') + (d === today() ? 'td' : '') + '">' +
        '<span class="wd">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'][i] + '</span><span class="dn">' + parseIso(d).getDate() + '</span><span class="pt"></span></button>';
    }
    html += '</div>';
    var ds = sessions.filter(function (s) { return s.day === S.athleteDay; });
    if (!ds.length) html += '<div class="empty">Repos. Pas de séance prévue ce jour-là.</div>';
    ds.forEach(function (s) {
      var p = prog(s.program_id) || {};
      html += '<div class="card bar" style="--c:' + esc(p.color) + '"><div class="small muted">' + esc(p.name || '') + '</div><h3 style="font-size:18px">' + esc(s.title || 'Séance') + '</h3>' +
        (s.notes ? '<p class="small" style="white-space:pre-wrap;margin:6px 0 4px">' + esc(s.notes) + '</p>' : '') +
        blocks.filter(function (b) { return b.session_id === s.id; }).map(function (b) {
          var r = res.find(function (x) { return x.block_id === b.id; });
          var nc = r ? cmts.filter(function (c) { return c.result_id === r.id && c.author_id !== S.me.id; }).length : 0;
          return '<a class="blk" href="#/bloc/' + b.id + '"><div class="grow">' + kindTag(b.kind) + '<div class="t">' + esc(b.title) + '</div>' +
            '<div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc((b.content || '').split('\n')[0]) + '</div></div>' +
            (r ? '<span class="chip-ok">' + (r.score ? esc(fmtScore(b.score_type, r.score)) : 'Fait') + '</span>' : (b.score_type !== 'aucun' ? '<span class="chip-todo">À noter</span>' : '')) +
            (nc ? '<span class="tag">' + nc + ' retour' + (nc > 1 ? 's' : '') + '</span>' : '') + I.next + '</a>';
        }).join('') + '</div>';
    });
    v.innerHTML = html;
    on('.strip button', 'click', function (e, el) { S.athleteDay = el.dataset.d; router(); });
    $('#wprev').onclick = function () { S.athleteDay = addDays(S.athleteDay, -7); router(); };
    $('#wnext').onclick = function () { S.athleteDay = addDays(S.athleteDay, 7); router(); };
  }

  async function vBlock(id) {
    var v = view();
    var b = (await db.select('blocks', { eq: { id: id } }))[0];
    if (!b) throw new Error('Bloc introuvable');
    var s = (await db.select('sessions', { eq: { id: b.session_id } }))[0] || {};
    var records = await db.select('records', { eq: { athlete_id: S.me.id } });
    var best = bestRecords(records);
    var max = b.lift && best[b.lift] ? Number(best[b.lift].kg) : null;
    var r = (await db.select('results', { eq: { block_id: id, athlete_id: S.me.id } }))[0];
    var comments = r ? await db.select('comments', { eq: { result_id: r.id }, order: ['created_at'] }) : [];
    var url = r && r.video_path ? await db.fileUrl(r.video_path) : '';
    var K = KINDS[b.kind] || KINDS.autre;

    var scoreInput = '';
    if (b.score_type !== 'aucun') {
      var ph = { charge: 'Ex. 72', temps: 'Ex. 7:45', reps: 'Ex. 45', rounds: 'Ex. 5 + 12', texte: 'Ton résultat' }[b.score_type];
      var mode = b.score_type === 'charge' || b.score_type === 'reps' ? ' inputmode="decimal"' : '';
      scoreInput = '<label class="f">' + esc(SCORES[b.score_type]) + '</label><input type="text" id="r-score"' + mode + ' value="' + esc(r ? r.score : '') + '" placeholder="' + ph + '">';
    }
    v.innerHTML = backLink('#/', s.day ? dayLabel(s.day, true) : 'Séances') +
      '<div class="card bar" style="--c:' + K[1] + '">' + kindTag(b.kind) + '<h1 style="margin:4px 0 8px">' + esc(b.title) + '</h1>' +
      '<pre class="content">' + withKg(b.content, max) + '</pre>' + noteHtml(b.note) +
      (b.lift ? '<div class="small muted" style="margin-top:8px">' + (max ? '% calculés sur ton record ' + esc(b.lift) + ' : <b>' + max + ' kg</b>' :
        'Ajoute ton record ' + esc(b.lift) + ' dans <a href="#/records">Records</a> pour voir les charges en kg.') + '</div>' : '') + '</div>' +
      '<h2>' + (r ? 'Mon résultat' : 'Noter ma séance') + '</h2>' +
      '<form id="rform" class="card">' + scoreInput +
      '<label class="f">Commentaire pour le coach</label><textarea id="r-notes" placeholder="Sensations, douleur, charge de chaque série…">' + esc(r ? r.notes : '') + '</textarea>' +
      '<label class="f">Vidéo</label>' +
      (url ? '<video src="' + esc(url) + '" controls playsinline preload="metadata"></video><label class="switch"><input type="checkbox" id="r-delvid"> Supprimer cette vidéo</label>' : '') +
      '<input type="file" id="r-file" accept="video/*"><div class="small muted" style="margin-top:4px">50 Mo max (environ 30 s à 1 min). Ou colle un lien :</div>' +
      '<input type="url" id="r-link" style="margin-top:6px" value="' + esc(r ? r.video_link : '') + '" placeholder="Lien YouTube, Drive… (facultatif)">' +
      '<div class="actions"><button class="btn primary block" type="submit">' + I.check + (r ? 'Mettre à jour' : 'Envoyer au coach') + '</button></div>' +
      (r ? '<div class="small muted">' + (r.reviewed ? 'Vu par le coach' : 'En attente du coach') + ' · envoyé ' + esc(ago(r.updated_at || r.created_at)) + '</div>' : '') + '</form>' +
      (r ? '<h2>Retours du coach</h2><div class="card">' + commentsHtml(comments) + '</div>' +
        '<form id="cform" class="card"><textarea id="cbody" placeholder="Répondre au coach…" required></textarea><div class="actions"><button class="btn" type="submit">' + I.send + 'Répondre</button></div></form>' : '');

    $('#rform').onsubmit = async function (e) {
      e.preventDefault();
      var btn = $('button[type=submit]', this);
      var file = $('#r-file').files[0];
      if (file && file.size > db.MAX_VIDEO) return toast('Vidéo trop lourde (' + Math.round(file.size / 1048576) + ' Mo, max 50). Coupe-la ou envoie un lien.', true);
      busy(btn, true, file ? 'Envoi de la vidéo…' : 'Envoi…');
      try {
        var video_path = r ? r.video_path : null;
        var del = $('#r-delvid') && $('#r-delvid').checked;
        if (file) {
          var ext = ((file.name.split('.').pop() || 'mp4').toLowerCase()).replace(/[^a-z0-9]/g, '') || 'mp4';
          var path = S.me.id + '/' + db.uid() + '.' + ext;
          await db.upload(path, file);
          if (video_path) db.removeFile(video_path).catch(function () { });
          video_path = path;
        } else if (del && video_path) { await db.removeFile(video_path).catch(function () { }); video_path = null; }
        var link = $('#r-link').value.trim();
        if (link && !/^https?:\/\/[^\s<>"]+$/i.test(link)) { busy(btn, false); return toast('Lien vidéo invalide (il doit commencer par https://).', true); }
        await db.upsert('results', {
          block_id: id, athlete_id: S.me.id, score: ($('#r-score') ? $('#r-score').value.trim() : '').slice(0, 50),
          notes: $('#r-notes').value.trim().slice(0, 4000), video_path: video_path,
          video_link: link.slice(0, 500), reviewed: false, updated_at: new Date().toISOString()
        }, 'block_id,athlete_id');
        toast('Envoyé au coach');
        router();
      } catch (err) { fail(err); busy(btn, false); }
    };
    if ($('#cform')) $('#cform').onsubmit = async function (e) {
      e.preventDefault();
      var body = $('#cbody').value.trim(); if (!body) return;
      try { await db.insert('comments', { result_id: r.id, author_id: S.me.id, body: body }); await db.update('results', r.id, { reviewed: false }); toast('Réponse envoyée'); router(); }
      catch (err) { fail(err); }
    };
  }
  function noteHtml(note) {
    if (!note || !String(note).trim()) return '';
    return '<div class="cnote"><span class="cnote-h">Note du coach</span>' + esc(note) + '</div>';
  }

  // ---------- Records ----------
  // Courbe de progression (SVG) : meilleure charge cumulée dans le temps
  function chartHtml(list) {
    var pts = list.slice().sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });
    if (pts.length < 2) return '<div class="muted small" style="padding:10px 0">Ajoute un deuxième record sur ce mouvement pour voir ta courbe.</div>';
    var W = 320, H = 170, L = 34, R = 18, T = 20, B = 26;
    var t0 = parseIso(pts[0].day).getTime(), t1 = parseIso(pts[pts.length - 1].day).getTime();
    var kgs = pts.map(function (p) { return Number(p.kg); });
    var lo = Math.min.apply(null, kgs), hi = Math.max.apply(null, kgs);
    var pad = Math.max(2, (hi - lo) * 0.15); lo = Math.max(0, lo - pad); hi = hi + pad;
    function x(p, i) { return t1 > t0 ? L + (parseIso(p.day).getTime() - t0) / (t1 - t0) * (W - L - R) : L + i / (pts.length - 1) * (W - L - R); }
    function y(kg) { return T + (1 - (kg - lo) / (hi - lo)) * (H - T - B); }
    var line = pts.map(function (p, i) { return x(p, i).toFixed(1) + ',' + y(Number(p.kg)).toFixed(1); }).join(' ');
    var area = 'M' + x(pts[0], 0).toFixed(1) + ',' + (H - B) + ' L' + line.split(' ').join(' L') + ' L' + x(pts[pts.length - 1], pts.length - 1).toFixed(1) + ',' + (H - B) + ' Z';
    var grid = [lo, (lo + hi) / 2, hi].map(function (g) {
      return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g).toFixed(1) + '" y2="' + y(g).toFixed(1) + '" class="ch-grid"/>' +
        '<text x="' + (L - 6) + '" y="' + (y(g) + 4).toFixed(1) + '" class="ch-ax" text-anchor="end">' + Math.round(g) + '</text>';
    }).join('');
    var dots = pts.map(function (p, i) {
      var last = i === pts.length - 1;
      return '<circle cx="' + x(p, i).toFixed(1) + '" cy="' + y(Number(p.kg)).toFixed(1) + '" r="' + (last ? 5 : 3.5) + '" class="ch-dot' + (last ? ' last' : '') + '"/>' +
        (last || i === 0 ? '<text x="' + x(p, i).toFixed(1) + '" y="' + (y(Number(p.kg)) - 9).toFixed(1) + '" class="ch-val" text-anchor="' + (last ? 'end' : 'start') + '">' + esc(p.kg) + '</text>' : '');
    }).join('');
    var fmt = function (d) { return parseIso(d).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }); };
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Progression">' + grid +
      '<path d="' + area + '" class="ch-area"/><polyline points="' + line + '" class="ch-line"/>' + dots +
      '<text x="' + L + '" y="' + (H - 6) + '" class="ch-ax">' + esc(fmt(pts[0].day)) + '</text>' +
      '<text x="' + (W - R) + '" y="' + (H - 6) + '" class="ch-ax" text-anchor="end">' + esc(fmt(pts[pts.length - 1].day)) + '</text></svg>';
  }
  async function vRecords() {
    var v = view();
    var records = await db.select('records', { eq: { athlete_id: S.me.id }, order: ['day', false] });
    var best = bestRecords(records);
    var lifts = Object.keys(best).sort(function (a, b) {
      var ia = LIFTS.indexOf(a), ib = LIFTS.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'fr');
    });
    var tab = S.recTab || 'courbe';
    var html = '<div class="head"><h1>Mes records</h1><button class="btn sm primary" id="rec-add">' + I.plus + 'Ajouter</button></div>' +
      '<form id="recform" class="card" style="margin-bottom:12px"' + (S.recForm ? '' : ' hidden') + '><div class="grid2"><div><label class="f" style="margin-top:0">Mouvement</label><select id="rec-lift">' +
      LIFTS.map(function (l) { return '<option' + (l === S.openLift ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '<option value="__autre">Autre…</option></select></div>' +
      '<div><label class="f" style="margin-top:0">Charge (kg)</label><input type="text" inputmode="decimal" id="rec-kg" placeholder="Ex. 80" required></div></div>' +
      '<input type="text" id="rec-other" placeholder="Nom du mouvement" maxlength="60" style="margin-top:8px" hidden>' +
      '<label class="f">Date</label><input type="date" id="rec-day" value="' + today() + '">' +
      '<div class="actions"><button class="btn primary" type="submit">' + I.check + 'Enregistrer</button><button class="btn" type="button" id="rec-cancel">Annuler</button></div></form>';
    if (!lifts.length) html += '<div class="empty">Ajoute tes records : les pourcentages des séances seront convertis en kg automatiquement.</div>';
    lifts.forEach(function (l) {
      var open = S.openLift === l;
      var list = records.filter(function (r) { return r.lift === l; });
      html += '<div class="card rlift' + (open ? ' open' : '') + '"><button class="rlift-h" data-open="' + esc(l) + '">' +
        '<div class="grow" style="text-align:left"><b>' + esc(l) + '</b><div class="small muted">' + esc(dayLabel(best[l].day)) + '</div></div>' +
        '<span class="kg">' + esc(best[l].kg) + ' kg</span>' + (open ? I.up : I.down) + '</button>';
      if (open) {
        html += '<div class="seg" style="margin-top:12px"><button class="' + (tab === 'courbe' ? 'on' : '') + '" data-tab="courbe">Progression</button>' +
          '<button class="' + (tab === 'pct' ? 'on' : '') + '" data-tab="pct">Pourcentages</button></div>';
        if (tab === 'courbe') {
          html += chartHtml(list);
          var last = list[0];
          if (last) html += '<div class="spread small muted" style="margin-top:6px"><span>Dernière saisie : ' + esc(last.kg) + ' kg, ' + esc(dayLabel(last.day)) + '</span>' +
            '<a href="#" data-del="' + esc(last.id) + '">Supprimer</a></div>';
        } else {
          html += '<div class="pcts">';
          for (var pc = 50; pc <= 105; pc += 5) html += '<div><small>' + pc + '%</small><b>' + Math.round(Number(best[l].kg) * pc / 100) + '</b></div>';
          html += '</div>';
        }
      }
      html += '</div>';
    });
    v.innerHTML = html;
    $('#rec-add').onclick = function () { S.recForm = true; $('#recform').hidden = false; $('#rec-kg').focus(); };
    $('#rec-cancel').onclick = function () { S.recForm = false; $('#recform').hidden = true; };
    $('#rec-lift').onchange = function () { $('#rec-other').hidden = this.value !== '__autre'; };
    $('#recform').onsubmit = async function (e) {
      e.preventDefault();
      var lift = ($('#rec-lift').value === '__autre' ? $('#rec-other').value.trim() : $('#rec-lift').value).slice(0, 60);
      var kg = parseFloat($('#rec-kg').value.replace(',', '.'));
      if (!lift || !(kg > 0 && kg < 1000)) return toast('Mouvement et charge (en kg) obligatoires.', true);
      try {
        var prev = best[lift];
        await db.insert('records', { athlete_id: S.me.id, lift: lift, kg: kg, day: $('#rec-day').value || today() });
        S.openLift = lift; S.recForm = false;
        toast(!prev || kg > Number(prev.kg) ? 'Nouveau record !' : 'Ajouté');
        router();
      } catch (err) { fail(err); }
    };
    on('[data-open]', 'click', function (e, el) { S.openLift = S.openLift === el.dataset.open ? null : el.dataset.open; router(); });
    on('.rlift [data-tab]', 'click', function (e, el) { S.recTab = el.dataset.tab; router(); });
    on('[data-del]', 'click', async function (e, el) {
      e.preventDefault();
      if (!confirm('Supprimer cette saisie ?')) return;
      try { await db.remove('records', { eq: { id: el.dataset.del, athlete_id: S.me.id } }); router(); } catch (err) { fail(err); }
    });
  }

  // ---------- Chrono ----------
  var actx;
  function beep(f, d) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f || 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.35, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + (d || 0.18));
      o.start(); o.stop(actx.currentTime + (d || 0.18));
    } catch (e) { }
  }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); var m = Math.floor(sec / 60), s = sec % 60; return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
  function vChrono() {
    var v = view();
    var C = S.chrono || (S.chrono = { min: 12, emomInt: 60, emomRounds: 10, work: 20, rest: 10, rounds: 8 });
    var mode = S.chronoMode;
    var MODES = { chrono: 'Chrono', minuteur: 'Minuteur', emom: 'EMOM', tabata: 'Tabata' };
    var cfg = {
      chrono: '',
      minuteur: field('min', 'Durée (min)'),
      emom: '<div class="grid2">' + field('emomInt', 'Intervalle (s)') + field('emomRounds', 'Tours') + '</div>',
      tabata: '<div class="grid2">' + field('work', 'Travail (s)') + field('rest', 'Repos (s)') + '</div>' + field('rounds', 'Tours')
    }[mode];
    function field(k, l) { return '<div><label class="f">' + l + '</label><input type="number" min="1" data-k="' + k + '" value="' + C[k] + '"></div>'; }
    v.innerHTML = '<h1>Chrono</h1><div class="chips">' + Object.keys(MODES).map(function (m) {
      return '<button class="chip' + (m === mode ? ' on' : '') + '" data-m="' + m + '">' + MODES[m] + '</button>';
    }).join('') + '</div>' + (cfg ? '<div class="card" id="tcfg">' + cfg + '</div>' : '') +
      '<div class="card timer"><div class="phase" id="tphase">Prêt</div><div class="big" id="tbig">00:00</div><div class="sub" id="tsub">&nbsp;</div></div>' +
      '<div class="actions"><button class="btn primary grow" id="tgo">Démarrer</button><button class="btn grow" id="treset">Remettre à zéro</button></div>';

    var running = false, startTs = 0, acc = 0, timer = null, lastKey = '', finished = false;
    function elapsed() { return acc + (running ? (Date.now() - startTs) / 1000 : 0); }
    function compute(t) {
      var pre = 3;
      if (t < pre && mode !== 'chrono') return { big: String(Math.ceil(pre - t)), phase: 'Prêt', cls: '', key: 'pre' + Math.ceil(pre - t) };
      if (mode !== 'chrono') t -= pre;
      if (mode === 'chrono') return { big: mmss(t), phase: 'En cours', cls: 'work', key: 'c' };
      if (mode === 'minuteur') {
        var tot = C.min * 60; if (t >= tot) return { done: true };
        var rem = tot - t; return { big: mmss(Math.ceil(rem)), phase: 'Travail', cls: 'work', key: 'm', warn: rem <= 3 ? 'w' + Math.ceil(rem) : '' };
      }
      if (mode === 'emom') {
        var I2 = C.emomInt, tot2 = I2 * C.emomRounds; if (t >= tot2) return { done: true };
        var round = Math.floor(t / I2) + 1, rem2 = I2 - (t % I2);
        return { big: mmss(Math.ceil(rem2)), phase: 'Tour ' + round + ' / ' + C.emomRounds, cls: 'work', key: 'e' + round, sub: 'Total ' + mmss(t), warn: rem2 <= 3 ? 'w' + round + Math.ceil(rem2) : '' };
      }
      var cyc = C.work + C.rest, tot3 = cyc * C.rounds; if (t >= tot3) return { done: true };
      var idx = Math.floor(t / cyc), w = t % cyc, isWork = w < C.work, rem3 = isWork ? C.work - w : cyc - w;
      return { big: mmss(Math.ceil(rem3)), phase: isWork ? 'Travail' : 'Repos', cls: isWork ? 'work' : 'rest', key: 't' + idx + isWork, sub: 'Tour ' + (idx + 1) + ' / ' + C.rounds, warn: rem3 <= 3 ? 'w' + idx + isWork + Math.ceil(rem3) : '' };
    }
    var lastWarn = '';
    function tick() {
      var st = compute(elapsed());
      if (st.done) {
        if (!finished) { finished = true; beep(660, 0.6); }
        running = false; clearInterval(timer);
        $('#tphase').textContent = 'Terminé'; $('#tphase').className = 'phase rest'; $('#tbig').textContent = '00:00';
        $('#tgo').textContent = 'Démarrer'; return;
      }
      if (st.key !== lastKey) { if (lastKey) beep(st.cls === 'rest' ? 520 : 990, st.key.indexOf('pre') === 0 ? 0.12 : 0.35); lastKey = st.key; }
      if (st.warn && st.warn !== lastWarn) { lastWarn = st.warn; beep(740, 0.08); }
      $('#tbig').textContent = st.big; $('#tphase').textContent = st.phase; $('#tphase').className = 'phase ' + (st.cls || '');
      $('#tsub').innerHTML = st.sub ? esc(st.sub) : '&nbsp;';
    }
    function reset() { running = false; clearInterval(timer); acc = 0; lastKey = ''; lastWarn = ''; finished = false; $('#tgo').textContent = 'Démarrer'; $('#tbig').textContent = mode === 'minuteur' ? mmss(C.min * 60) : '00:00'; $('#tphase').textContent = 'Prêt'; $('#tphase').className = 'phase'; $('#tsub').innerHTML = '&nbsp;'; }
    $('#tgo').onclick = function () {
      beep(1, 0.01); // débloque le son sur iPhone
      if (running) { acc = elapsed(); running = false; clearInterval(timer); this.textContent = 'Reprendre'; return; }
      if (finished) reset();
      running = true; startTs = Date.now(); this.textContent = 'Pause';
      timer = setInterval(tick, 100); tick();
    };
    $('#treset').onclick = reset;
    on('[data-m]', 'click', function (e, el) { S.chronoMode = el.dataset.m; vChrono(); });
    on('[data-k]', 'change', function (e, el) { var n = parseInt(el.value, 10); if (n > 0) C[el.dataset.k] = n; reset(); });
    var wake = null;
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () { });
    S.cleanup = function () { clearInterval(timer); if (wake) wake.release().catch(function () { }); };
    reset();
  }

  // ---------- Compte ----------
  async function vAccount() {
    var v = view();
    var html = '<h1>Mon compte</h1><div class="card"><div class="row">' + avatar(S.me.id, true) + '<div><b>' + esc(S.me.full_name || 'Sans nom') + '</b>' +
      '<div class="small muted">' + esc(S.me.email || '') + ' · ' + (isCoach() ? 'Coach' : 'Athlète') + '</div></div></div>' +
      '<label class="f">Nom affiché</label><input type="text" id="a-name" value="' + esc(S.me.full_name) + '">' +
      '<div class="actions"><button class="btn" id="a-savename">Enregistrer le nom</button></div></div>';
    if (isCoach()) html += '<div class="actions"><a class="btn" href="#/programmes">Programmes</a><a class="btn" href="#/invitations">Invitations</a></div>';
    if (!db.demo) html += '<h2>Mot de passe</h2><div class="card"><input type="password" id="a-pw" placeholder="Nouveau mot de passe (8 caractères min.)" autocomplete="new-password">' +
      '<div class="actions"><button class="btn" id="a-savepw">Changer le mot de passe</button></div></div>';
    html += '<h2>Installer l\'application</h2><div class="card small">' +
      '<b>iPhone</b> : ouvrir dans Safari, bouton Partager, « Sur l\'écran d\'accueil ».<br><b>Android</b> : menu ⋮ de Chrome, « Installer l\'application ».</div>';
    if (db.demo) {
      html += '<h2>Mode démo</h2><div class="card"><p class="small muted" style="margin-top:0">Données fictives stockées dans ce navigateur. Passe d\'un compte à l\'autre pour tester les deux côtés.</p>' +
        Object.keys(S.profiles).map(function (k) { var p = S.profiles[k]; return '<button class="btn sm" style="margin:0 6px 6px 0" data-sw="' + p.id + '">' + esc(p.full_name) + (p.role === 'coach' ? ' (coach)' : '') + '</button>'; }).join('') +
        '<div class="actions"><button class="btn danger sm" id="a-reset">Réinitialiser la démo</button></div></div>';
    }
    html += '<div class="actions"><button class="btn danger block" id="a-out">Se déconnecter</button></div>';
    v.innerHTML = html;
    $('#a-savename').onclick = async function () {
      var n = $('#a-name').value.trim(); if (!n) return;
      try { await db.update('profiles', S.me.id, { full_name: n }); S.me.full_name = n; S.profiles[S.me.id].full_name = n; toast('Nom enregistré'); router(); } catch (e) { fail(e); }
    };
    if ($('#a-savepw')) $('#a-savepw').onclick = async function () {
      var pw = $('#a-pw').value; if (pw.length < 8) return toast('8 caractères minimum.', true);
      try { await db.updatePassword(pw); $('#a-pw').value = ''; toast('Mot de passe changé'); } catch (e) { fail(e); }
    };
    on('[data-sw]', 'click', function (e, el) { db.switchUser(el.dataset.sw); location.hash = '#/'; boot(); });
    if ($('#a-reset')) $('#a-reset').onclick = function () { if (confirm('Remettre les données de démo à zéro ?')) { db.resetDemo(); location.hash = '#/'; boot(); } };
    $('#a-out').onclick = async function () { await db.signOut(); S.me = null; location.hash = ''; viewAuth(); };
  }

  // ============================================================ Connexion
  function viewAuth(msg) {
    var invite = new URLSearchParams(location.search).get('invite') || '';
    var mode = invite ? 'signup' : 'login';
    function draw() {
      var demo = db.demo ? '<div class="card" style="margin-bottom:16px"><b>Mode démo</b><p class="small muted">Aucune base n\'est encore branchée : teste l\'appli avec des comptes fictifs.</p>' +
        '<div class="actions"><button class="btn primary" data-demo="coach@demo">Entrer comme coach</button><button class="btn" data-demo="lea@demo">Entrer comme athlète</button></div></div>' : '';
      $('#app').innerHTML = '<div class="auth"><div class="logo"><img src="logo.png" alt="' + esc(APP_NAME) + '"></div>' + demo +
        (msg ? '<div class="card small" style="margin-bottom:12px">' + esc(msg) + '</div>' : '') +
        '<div class="seg"><button class="' + (mode === 'login' ? 'on' : '') + '" data-mode="login">Connexion</button><button class="' + (mode === 'signup' ? 'on' : '') + '" data-mode="signup">Créer un compte</button></div>' +
        (mode === 'login'
          ? '<form id="aform"><label class="f">E-mail</label><input type="email" id="au-email" autocomplete="email" required>' +
            '<label class="f">Mot de passe</label><input type="password" id="au-pw" autocomplete="current-password" required>' +
            '<label class="switch"><input type="checkbox" id="au-rem"' + (db.remember() ? ' checked' : '') + '> Rester connecté</label>' +
            '<div class="actions"><button class="btn primary block" type="submit">Se connecter</button></div>' +
            '<p style="text-align:center"><a href="#" id="forgot" class="small">Mot de passe oublié ?</a></p></form>'
          : '<form id="aform"><label class="f">Prénom et nom</label><input type="text" id="au-name" autocomplete="name" required>' +
            '<label class="f">E-mail</label><input type="email" id="au-email" autocomplete="email" required>' +
            '<label class="f">Mot de passe (8 caractères min.)</label><input type="password" id="au-pw" autocomplete="new-password" minlength="8" maxlength="72" required>' +
            '<label class="f">Code d\'invitation du coach</label><input type="text" id="au-code" value="' + esc(invite) + '" placeholder="Ex. K7P2QX" style="text-transform:uppercase">' +
            '<label class="switch"><input type="checkbox" id="au-rem"' + (db.remember() ? ' checked' : '') + '> Rester connecté</label>' +
            '<p class="small muted">Le tout premier compte créé devient le compte coach (pas besoin de code).</p>' +
            '<div class="actions"><button class="btn primary block" type="submit">Créer mon compte</button></div></form>') + '</div>';
      on('[data-mode]', 'click', function (e, el) { mode = el.dataset.mode; msg = ''; draw(); });
      on('[data-demo]', 'click', async function (e, el) { await db.signIn(el.dataset.demo); boot(); });
      $('#aform').onsubmit = async function (e) {
        e.preventDefault();
        var btn = $('button[type=submit]', this); busy(btn, true, 'Patiente…');
        db.setRemember($('#au-rem').checked);
        try {
          if (mode === 'login') { await db.signIn($('#au-email').value.trim(), $('#au-pw').value); await boot(); }
          else {
            var r = await db.signUp($('#au-email').value.trim(), $('#au-pw').value, $('#au-name').value.trim(), $('#au-code').value.trim().toUpperCase());
            if (r.needConfirm) { mode = 'login'; msg = 'Compte créé ! Clique sur le lien reçu par e-mail pour le confirmer, puis connecte-toi.'; draw(); }
            else { history.replaceState(null, '', location.pathname); await boot(); }
          }
        } catch (err) { fail(err); busy(btn, false); }
      };
      if ($('#forgot')) $('#forgot').onclick = async function (e) {
        e.preventDefault();
        var email = $('#au-email').value.trim() || prompt('Ton e-mail :');
        if (!email) return;
        try { await db.resetPassword(email); toast('E-mail de réinitialisation envoyé'); } catch (err) { fail(err); }
      };
    }
    draw();
  }
  function viewNewPassword() {
    $('#app').innerHTML = '<div class="auth"><div class="logo"><img src="logo.png" alt=""><b>Nouveau mot de passe</b></div>' +
      '<form id="npform"><input type="password" id="np" placeholder="8 caractères minimum" minlength="8" required autocomplete="new-password">' +
      '<div class="actions"><button class="btn primary block" type="submit">Enregistrer</button></div></form></div>';
    $('#npform').onsubmit = async function (e) {
      e.preventDefault();
      try { await db.updatePassword($('#np').value); toast('Mot de passe changé'); S.me = null; await boot(); } catch (err) { fail(err); }
    };
  }

  // ============================================================ Démarrage
  async function boot() {
    try {
      S.me = await db.currentProfile();
      if (!S.me) return viewAuth();
      await loadBase();
      renderShell();
      await router();
    } catch (e) {
      console.error(e);
      $('#app').innerHTML = '<div class="auth"><div class="err">' + esc(friendly(e)) + '</div><div class="actions"><button class="btn" id="retry">Réessayer</button></div></div>';
      $('#retry').onclick = function () { location.reload(); };
    }
  }
  window.addEventListener('hashchange', function () { if (S.me) router(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
  // Empêche l'affichage de l'appli dans un cadre d'un autre site (anti-clickjacking)
  if (window.top !== window.self) { document.body.innerHTML = ''; throw new Error('Affichage dans un cadre refusé'); }
  db.onAuth(function (ev) {
    if (ev === 'PASSWORD_RECOVERY') viewNewPassword();
    else if (ev === 'SIGNED_IN' && !S.me) boot();
    else if (ev === 'SIGNED_OUT') { S.me = null; viewAuth(); }
  });
  boot();
})();
