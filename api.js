// Couche d'accès aux données : Supabase (production) ou démo locale (localStorage).
// Les deux exposent la même interface générique.
(function () {
  'use strict';
  var cfg = window.APP_CONFIG || {};
  // ?demo force la démo, seulement en local (aperçus sur le PC)
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var DEMO = !cfg.SUPABASE_URL || (LOCAL && /[?&]demo\b/.test(location.search));

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  var MAX_VIDEO = 50 * 1024 * 1024; // limite par fichier du plan gratuit Supabase

  // ---------------------------------------------------------------- Supabase
  function supaBackend() {
    // « Rester connecté » coché (par défaut) : session gardée sur l'appareil et renouvelée
    // automatiquement jusqu'à « Se déconnecter ». Décoché : session effacée à la fermeture.
    var REM = 'cc-remember';
    function remember() { try { return localStorage.getItem(REM) !== '0'; } catch (e) { return true; } }
    var store = {
      getItem: function (k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } },
      setItem: function (k, v) {
        try {
          if (remember()) { localStorage.setItem(k, v); sessionStorage.removeItem(k); }
          else { sessionStorage.setItem(k, v); localStorage.removeItem(k); }
        } catch (e) { }
      },
      removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) { } }
    };
    var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: store }
    });
    function apply(q, f) {
      f = f || {};
      Object.keys(f.eq || {}).forEach(function (k) { q = q.eq(k, f.eq[k]); });
      Object.keys(f.in || {}).forEach(function (k) { q = q.in(k, f.in[k]); });
      Object.keys(f.gte || {}).forEach(function (k) { q = q.gte(k, f.gte[k]); });
      Object.keys(f.lte || {}).forEach(function (k) { q = q.lte(k, f.lte[k]); });
      if (f.order) q = q.order(f.order[0], { ascending: f.order[1] !== false });
      if (f.limit) q = q.limit(f.limit);
      return q;
    }
    function chk(r) { if (r.error) throw new Error(r.error.message); return r.data; }
    function emptyIn(f) { return f && f.in && Object.keys(f.in).some(function (k) { return !f.in[k].length; }); }

    return {
      demo: false, uid: uid, MAX_VIDEO: MAX_VIDEO,
      remember: remember,
      setRemember: function (on) { try { localStorage.setItem(REM, on ? '1' : '0'); } catch (e) { } },
      select: async function (t, f) { if (emptyIn(f)) return []; return chk(await apply(sb.from(t).select('*'), f)); },
      insert: async function (t, row) { return chk(await sb.from(t).insert(row).select().single()); },
      upsert: async function (t, row, onConflict) { return chk(await sb.from(t).upsert(row, { onConflict: onConflict }).select().single()); },
      update: async function (t, id, patch) { return chk(await sb.from(t).update(patch).eq('id', id).select().maybeSingle()); },
      remove: async function (t, f) { if (emptyIn(f)) return; chk(await apply(sb.from(t).delete(), f)); },

      currentProfile: async function () {
        var s = (await sb.auth.getSession()).data.session;
        if (!s) return null;
        var p = chk(await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle());
        if (!p) return null;
        p.email = s.user.email;
        return p;
      },
      signIn: async function (email, password) { chk(await sb.auth.signInWithPassword({ email: email, password: password })); },
      signUp: async function (email, password, full_name, invite) {
        var d = chk(await sb.auth.signUp({
          email: email, password: password,
          options: { data: { full_name: full_name, invite: invite }, emailRedirectTo: location.origin + location.pathname }
        }));
        return { needConfirm: !d.session };
      },
      signOut: async function () { await sb.auth.signOut(); },
      resetPassword: async function (email) { chk(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
      updatePassword: async function (pw) { chk(await sb.auth.updateUser({ password: pw })); },
      onAuth: function (cb) { sb.auth.onAuthStateChange(function (ev) { setTimeout(function () { cb(ev); }, 0); }); },

      upload: async function (path, file) {
        chk(await sb.storage.from('videos').upload(path, file, { contentType: file.type || 'video/mp4', upsert: false }));
        return path;
      },
      fileUrl: async function (path) { return chk(await sb.storage.from('videos').createSignedUrl(path, 3600)).signedUrl; },
      removeFile: async function (path) { chk(await sb.storage.from('videos').remove([path])); }
    };
  }

  // ---------------------------------------------------------------- Démo
  function demoBackend() {
    var KEY = 'coaching-demo-v1';
    var blobs = {};
    var CASCADE = {
      programs: [['sessions', 'program_id'], ['program_members', 'program_id'], ['invites', 'program_id']],
      sessions: [['blocks', 'session_id']],
      blocks: [['results', 'block_id']],
      results: [['comments', 'result_id']]
    };
    var db = load();

    function clone(x) { return JSON.parse(JSON.stringify(x)); }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } }
    function load() {
      try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { }
      var d = seed(); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { }
      return d;
    }
    function match(r, f) {
      f = f || {};
      var k;
      for (k in (f.eq || {})) if (r[k] !== f.eq[k]) return false;
      for (k in (f.in || {})) if (f.in[k].indexOf(r[k]) < 0) return false;
      for (k in (f.gte || {})) if (!(r[k] >= f.gte[k])) return false;
      for (k in (f.lte || {})) if (!(r[k] <= f.lte[k])) return false;
      return true;
    }
    function table(t) { return db[t] || (db[t] = []); }
    function now() { return new Date().toISOString(); }
    function removeRows(t, f) {
      var gone = table(t).filter(function (r) { return match(r, f); });
      db[t] = table(t).filter(function (r) { return !match(r, f); });
      (CASCADE[t] || []).forEach(function (c) {
        var ids = gone.map(function (r) { return r.id; });
        if (ids.length) { var ff = { in: {} }; ff.in[c[1]] = ids; removeRows(c[0], ff); }
      });
    }

    return {
      demo: true, uid: uid, MAX_VIDEO: MAX_VIDEO,
      remember: function () { return true; }, setRemember: function () { },
      select: async function (t, f) {
        f = f || {};
        var rows = table(t).filter(function (r) { return match(r, f); });
        if (f.order) {
          var c = f.order[0], asc = f.order[1] !== false;
          rows.sort(function (a, b) { var x = a[c], y = b[c]; return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1); });
        }
        if (f.limit) rows = rows.slice(0, f.limit);
        return clone(rows);
      },
      insert: async function (t, row) {
        var r = Object.assign({ id: uid(), created_at: now() }, row);
        table(t).push(r); save(); return clone(r);
      },
      upsert: async function (t, row, onConflict) {
        var keys = (onConflict || 'id').split(',');
        var ex = table(t).find(function (r) { return keys.every(function (k) { return row[k] !== undefined && r[k] === row[k]; }); });
        if (ex) { Object.assign(ex, row); save(); return clone(ex); }
        return this.insert(t, row);
      },
      update: async function (t, id, patch) {
        var r = table(t).find(function (x) { return x.id === id; });
        if (r) Object.assign(r, patch);
        save(); return r ? clone(r) : null;
      },
      remove: async function (t, f) { removeRows(t, f); save(); },

      currentProfile: async function () {
        var p = table('profiles').find(function (x) { return x.id === db.me; });
        return p ? clone(p) : null;
      },
      signIn: async function (email) {
        var p = table('profiles').find(function (x) { return x.email === email; });
        if (!p) throw new Error('Compte démo inconnu');
        db.me = p.id; save();
      },
      signUp: async function (email, pw, full_name, invite) {
        var inv = table('invites').find(function (i) { return i.code === String(invite || '').trim().toUpperCase() && !i.used_by; });
        if (!inv) throw new Error("Code d'invitation invalide ou déjà utilisé");
        var p = { id: uid(), full_name: full_name, role: 'athlete', email: email, created_at: now() };
        table('profiles').push(p);
        inv.used_by = p.id;
        if (inv.program_id) table('program_members').push({ program_id: inv.program_id, athlete_id: p.id });
        db.me = p.id; save();
        return { needConfirm: false };
      },
      signOut: async function () { db.me = null; save(); },
      resetPassword: async function () { throw new Error('Indisponible en mode démo'); },
      updatePassword: async function () { },
      onAuth: function () { },
      upload: async function (path, file) { blobs[path] = URL.createObjectURL(file); return path; },
      fileUrl: async function (path) { return blobs[path] || ''; },
      removeFile: async function (path) { delete blobs[path]; },
      switchUser: function (id) { db.me = id; save(); },
      resetDemo: function () { var me = db.me; db = seed(); db.me = me && table('profiles').some(function (p) { return p.id === me; }) ? me : null; save(); }
    };
  }

  function seed() {
    function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    var t = new Date(); var monday = new Date(t); monday.setDate(t.getDate() - ((t.getDay() + 6) % 7));
    function day(n) { var d = new Date(monday); d.setDate(monday.getDate() + n); return iso(d); }
    var now = new Date().toISOString();
    var coach = uid(), lea = uid(), tom = uid(), ines = uid(), prog = uid(), prog2 = uid();
    var s1 = uid(), s2 = uid(), s3 = uid(), s4 = uid();
    var b = [uid(), uid(), uid(), uid(), uid(), uid(), uid(), uid()];
    var r1 = uid(), r2 = uid();
    return {
      me: null,
      profiles: [
        { id: coach, full_name: 'Coach', role: 'coach', email: 'coach@demo', created_at: now },
        { id: lea, full_name: 'Léa Martin', role: 'athlete', email: 'lea@demo', created_at: now },
        { id: tom, full_name: 'Tom Durand', role: 'athlete', email: 'tom@demo', created_at: now },
        { id: ines, full_name: 'Inès Bernard', role: 'athlete', email: 'ines@demo', created_at: now }
      ],
      programs: [
        { id: prog, name: 'Haltéro – Groupe', description: 'Programmation commune du club', color: '#6cace3', created_at: now },
        { id: prog2, name: 'Suivi perso – Tom', description: 'Préparation championnat', color: '#ff8a3d', created_at: now }
      ],
      program_members: [
        { program_id: prog, athlete_id: lea }, { program_id: prog, athlete_id: tom },
        { program_id: prog, athlete_id: ines }, { program_id: prog2, athlete_id: tom }
      ],
      sessions: [
        { id: s1, program_id: prog, day: day(0), title: 'Technique arraché', notes: 'Focus vitesse sous la barre.', published: true, created_at: now },
        { id: s2, program_id: prog, day: day(2), title: 'Épaulé-jeté lourd', notes: '', published: true, created_at: now },
        { id: s3, program_id: prog, day: day(4), title: 'Force + métcon', notes: '', published: true, created_at: now },
        { id: s4, program_id: prog2, day: day(1), title: 'Jeté – travail spécifique', notes: 'Attention au placement du dip.', published: true, created_at: now }
      ],
      blocks: [
        { id: b[0], session_id: s1, position: 0, kind: 'echauffement', title: 'Échauffement', content: '10 min de mobilité épaules / hanches\n3 tours : 10 overhead squats barre vide, 5 muscle snatch', lift: '', score_type: 'aucun', created_at: now },
        { id: b[1], session_id: s1, position: 1, kind: 'haltero', title: 'Arraché', content: '3 x 2 @ 70%\n3 x 2 @ 75%\n3 x 1 @ 80%', note: 'Reste sur les talons, finis bien la tirée avant de passer sous la barre.', lift: 'Arraché', score_type: 'charge', created_at: now },
        { id: b[2], session_id: s1, position: 2, kind: 'force', title: 'Squat clavicule', content: '5 x 3 @ 80%', lift: 'Squat clavicule', score_type: 'charge', created_at: now },
        { id: b[3], session_id: s2, position: 0, kind: 'haltero', title: 'Épaulé-jeté', content: 'Monter jusqu\'à un 1 lourd du jour (max 90%)', lift: 'Épaulé-jeté', score_type: 'charge', created_at: now },
        { id: b[4], session_id: s2, position: 1, kind: 'accessoires', title: 'Gainage', content: '3 x 45 s planche\n3 x 12 hollow rocks', lift: '', score_type: 'aucun', created_at: now },
        { id: b[5], session_id: s3, position: 0, kind: 'force', title: 'Squat nuque', content: '4 x 5 @ 75%', lift: 'Squat nuque', score_type: 'charge', created_at: now },
        { id: b[6], session_id: s3, position: 1, kind: 'metcon', title: 'For time', content: '21-15-9\nThrusters 40/30 kg\nPull-ups', lift: '', score_type: 'temps', created_at: now },
        { id: b[7], session_id: s4, position: 0, kind: 'haltero', title: 'Jeté des blocs', content: '6 x 1 @ 85%', lift: 'Jeté', score_type: 'charge', created_at: now }
      ],
      results: [
        { id: r1, block_id: b[1], athlete_id: lea, score: '62', notes: 'Bonnes sensations, dernière série un peu en avant.', video_path: null, video_link: '', reviewed: false, created_at: now, updated_at: now },
        { id: r2, block_id: b[1], athlete_id: tom, score: '85', notes: '', video_path: null, video_link: '', reviewed: true, created_at: now, updated_at: now }
      ],
      comments: [
        { id: uid(), result_id: r2, author_id: coach, body: 'Très propre, garde ce timing sur la 2e traction.', created_at: now }
      ],
      messages: [
        { id: uid(), athlete_id: lea, author_id: lea, body: 'Salut coach, je peux décaler la séance de mercredi à jeudi ?', seen: false, created_at: now }
      ],
      records: [
        { id: uid(), athlete_id: lea, lift: 'Arraché', kg: 64, day: day(-200), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Arraché', kg: 68, day: day(-140), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Arraché', kg: 71, day: day(-90), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Arraché', kg: 75, day: day(-30), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Épaulé-jeté', kg: 88, day: day(-120), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Épaulé-jeté', kg: 95, day: day(-30), created_at: now },
        { id: uid(), athlete_id: lea, lift: 'Squat clavicule', kg: 110, day: day(-20), created_at: now },
        { id: uid(), athlete_id: tom, lift: 'Arraché', kg: 105, day: day(-40), created_at: now },
        { id: uid(), athlete_id: tom, lift: 'Épaulé-jeté', kg: 130, day: day(-40), created_at: now },
        { id: uid(), athlete_id: tom, lift: 'Jeté', kg: 135, day: day(-40), created_at: now }
      ],
      invites: [
        { id: uid(), code: 'DEMO01', label: 'Exemple', program_id: prog, used_by: null, created_at: now }
      ]
    };
  }

  window.API = DEMO ? demoBackend() : supaBackend();
})();
