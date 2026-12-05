/* pedeinggris - prototipe lokal.
   Semua data tersimpan di localStorage browser pada komputer ini. */
(function () {
  'use strict';

  const COURSE = window.COURSE;
  const LESSONS = COURSE.lessons;
  const GRAMMAR = window.GRAMMAR;
  const GRAM_READY = GRAMMAR.lessons.filter((l) => !l.soon);
  const COURSES = {
    speaking: { key: 'speaking', hash: '#dashboard', course: COURSE, lessons: LESSONS, all: LESSONS, unit: 'Pelajaran' },
    grammar: { key: 'grammar', hash: '#grammar', course: GRAMMAR, lessons: GRAM_READY, all: GRAMMAR.lessons, unit: 'Topik' }
  };
  const courseOf = (l) => (GRAM_READY.indexOf(l) >= 0 ? COURSES.grammar : COURSES.speaking);
  const unitOf = (l) => l.unit || courseOf(l).unit;
  const STEPS = [
    { key: 'pelajari', label: 'Pelajari', src: 'learn' },
    { key: 'pahami', label: 'Pahami', src: 'understand' },
    { key: 'latihan', label: 'Latihan', src: 'practice' },
    { key: 'praktik', label: 'Praktikkan', src: 'apply' },
    { key: 'ulas', label: 'Ulas', src: 'review' }
  ];
  const PLACEHOLDER_PRICE = '[HARGA]';
  const PLACEHOLDER_DURATION = '[DURASI AKSES]';

  /* ---------- ikon ---------- */
  const svg = (d, size, color) => '<svg aria-hidden="true" width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || '#0F2747') + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const ICON = {
    check: (s) => svg('<path d="M5 12.5l4.5 4.5L19 7.5"></path>', s),
    lock: (s) => svg('<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>', s),
    play: (s) => svg('<path d="M8 5l11 7-11 7z"></path>', s),
    back: (s) => svg('<path d="M15 5l-7 7 7 7"></path>', s),
    eye: (s) => svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle>', s),
    eyeoff: (s) => svg('<path d="M3 3l18 18"></path><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.2 6.7C3.7 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4-.9"></path><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path>', s),
    next: (s) => svg('<path d="M9 5l7 7-7 7"></path>', s),
    sound: (s) => svg('<path d="M4 10v4h4l5 4V6L8 10z"></path><path d="M16.5 9a4 4 0 0 1 0 6"></path>', s),
    x: (s) => svg('<path d="M6 6l12 12M18 6L6 18"></path>', s),
    mute: (s) => svg('<path d="M4 10v4h4l5 4V6L8 10z"></path><path d="M17 9.5l4 5M21 9.5l-4 5"></path>', s)
  };

  /* ---------- penyimpanan lokal ---------- */
  const KEY = 'ypi.lokal.v1';
  let DB = { accounts: {}, session: null, testMode: false };
  let storageOK = true;
  const played = () => (DB.played && typeof DB.played === 'object' ? DB.played : (DB.played = {}));
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') DB = Object.assign(DB, parsed); }
    localStorage.setItem(KEY + '.cek', '1'); localStorage.removeItem(KEY + '.cek');
  } catch (e) { storageOK = false; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { storageOK = false; } }

  const GUEST = { progress: {} };
  const user = () => (DB.session && DB.accounts[DB.session]) || null;
  const store = () => user() || GUEST;
  function prog(id) {
    const s = store();
    if (!s.progress[id]) s.progress[id] = { done: false, stepsDone: {}, scores: {}, apply: { text: '', checks: [], reads: {} } };
    return s.progress[id];
  }

  /* ---------- aturan akses ---------- */
  function gate(lesson) {
    if (lesson.access === 'open') return null;
    if (!user()) return 'login';
    if (lesson.access === 'premium' && !DB.testMode) return 'premium';
    return null;
  }
  function lessonById(id) { return LESSONS.find((l) => l.id === id) || GRAM_READY.find((l) => l.id === id); }
  function stepFirstUndone(lesson) {
    const p = prog(lesson.id);
    const s = STEPS.find((x) => !p.stepsDone[x.key]);
    return s ? s.key : STEPS[0].key;
  }
  function nextLesson(c) {
    return (c || COURSES.speaking).lessons.find((l) => gate(l) === null && !prog(l.id).done) || null;
  }
  function doneCount(c) { return (c || COURSES.speaking).lessons.filter((l) => prog(l.id).done).length; }

  /* ---------- util ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffledIdx(n, seed, avoidIdentity) {
    const a = Array.from({ length: n }, (_, i) => i);
    const r = rng(hashStr(seed));
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    if (avoidIdentity && n > 1 && a.every((v, i) => v === i)) a.push(a.shift());
    return a;
  }
  let toastTimer = null;
  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3200);
  }

  /* ---------- suara (bawaan browser) ---------- */
  const LETTER_SOUND = { A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'eff', G: 'jee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'ell', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'are', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee' };
  /* teks berwarna: **tebal**, ==stabilo kuning==, {{istilah}}, {{g|hijau}}, {{c|merah}} */
  function rich(t) {
    return esc(t == null ? '' : t)
      .replace(/\[\[ipa:([A-Za-z]+)\]\]/g, (m, w) => ipaSpan(w))
      .replace(/\{\{V\|([^|{}]+)\|([^|{}]+)\}\}/g, (m, a, b) => '<span class="r-v">' + a + '<span class="r-end">' + b + '</span></span>')
      .replace(/\{\{([SVAJO])\|(.+?)\}\}/g, (m, c, x) => '<span class="r-' + c.toLowerCase() + '">' + x + '</span>')
      .replace(/\{\{(?:([gce])\|)?(.+?)\}\}/g, (m, c, x) => (c === 'e' ? '<span class="sfx">' + x + '</span>' : '<span class="kw' + (c ? ' ' + c : '') + '">' + x + '</span>'))
      .replace(/\*\*(.+?)\*\*/g, '<strong class="k">$1</strong>')
      .replace(/==(.+?)==/g, '<mark class="hl">$1</mark>');
  }
  function plain(t) {
    return String(t == null ? '' : t).replace(/\[\[ipa:[A-Za-z]+\]\]/g, '').replace(/\{\{V\|([^|{}]+)\|([^|{}]+)\}\}/g, '$1$2').replace(/\{\{(?:[gceSVAJO]\|)?(.+?)\}\}/g, '$1').replace(/\*\*(.+?)\*\*/g, '$1').replace(/==(.+?)==/g, '$1');
  }

  /* tanda "sudah diputar": kunci tiap tombol suara disimpan di DB.played */
  function audioKey(el) {
    const act = el.getAttribute('data-act');
    if (act === 'say') return 'say:' + el.getAttribute('data-text');
    if (act === 'letter') return 'letter:' + el.getAttribute('data-l');
    if (act === 'spell') return 'spell:' + el.getAttribute('data-w');
    return null;
  }
  const AUDIO_SEL = '[data-act="say"],[data-act="letter"],[data-act="spell"],[data-act="spellx"],[data-act="sayx"]';
  function showHeard(el) {
    el.classList.add('heard');
    const box = el.closest('li, .dlg-line, .bub, .word, .qa-q, .qa-a, .fix-good');
    if (box) box.classList.add('heard');
  }
  function updateHeardBar() {
    const bar = $('#heard-bar');
    if (!bar) return;
    const all = document.querySelectorAll('#main ' + AUDIO_SEL);
    if (!all.length) { bar.hidden = true; return; }
    const n = document.querySelectorAll('#main ' + AUDIO_SEL.split(',').map((x) => x + '.heard').join(',#main ')).length;
    const pct = Math.round((n / all.length) * 100);
    bar.hidden = false;
    bar.className = 'heard-bar' + (n === all.length ? ' all' : '');
    bar.innerHTML = '<span class="hb-ico" aria-hidden="true">' + (n === all.length ? ICON.check(16) : ICON.sound(16)) + '</span>' +
      '<strong>' + (n === all.length ? 'Semua suara sudah didengar. Mantap!' : 'Suara didengar: ' + n + ' dari ' + all.length) + '</strong>' +
      '<span class="mini" aria-hidden="true"><span style="width:' + pct + '%"></span></span>' +
      '<span class="legend">Titik biru = belum diputar, centang hijau = sudah diputar.</span>';
  }
  function applyHeard() {
    document.querySelectorAll('#main ' + AUDIO_SEL).forEach((el) => { const k = audioKey(el); if (k && played()[k]) showHeard(el); });
    updateHeardBar();
    refreshAudioUI();
    applyIpa();
  }
  /* ---------- pengaturan suara: aksen (Amerika / British), kecepatan, pilihan suara ---------- */
  const ACCENTS = { us: { label: 'Amerika', lang: 'en-US' }, gb: { label: 'British', lang: 'en-GB' } };
  const SPEEDS = { normal: { label: 'Normal', rate: 0.95 }, slow: { label: 'Pelan', rate: 0.8 }, vslow: { label: 'Sangat pelan', rate: 0.62 } };
  const accentKey = () => (DB.accent === 'gb' ? 'gb' : 'us');
  /* simbol bunyi (IPA, gaya kamus Oxford): string biasa, atau {gb:'..', us:'..'} bila aksen berbeda */
  const ipaOf = (v) => (typeof v === 'string' ? v : (v[accentKey()] || v.us || v.gb));
  /* simbol bunyi nama huruf; O, R, Z berbeda antar aksen */
  const LETTER_IPA = { A: 'eɪ', B: 'biː', C: 'siː', D: 'diː', E: 'iː', F: 'ef', G: 'dʒiː', H: 'eɪtʃ', I: 'aɪ', J: 'dʒeɪ', K: 'keɪ', L: 'el', M: 'em', N: 'en', O: { gb: 'əʊ', us: 'oʊ' }, P: 'piː', Q: 'kjuː', R: { gb: 'ɑː', us: 'ɑːr' }, S: 'es', T: 'tiː', U: 'juː', V: 'viː', W: 'ˈdʌbljuː', X: 'eks', Y: 'waɪ', Z: { gb: 'zed', us: 'ziː' } };
  function ipaSeq(word) {
    const L = String(word).toUpperCase().split('').filter((c) => LETTER_IPA[c]);
    const out = [];
    for (let i = 0; i < L.length; i++) {
      const sym = ipaOf(LETTER_IPA[L[i]]);
      if (L[i + 1] === L[i]) { out.push('/ˈdʌbl ' + sym + '/'); i++; } else out.push('/' + sym + '/');
    }
    return out.join(' ');
  }
  const ipaSpan = (word, cls) => '<span class="ipa-seq' + (cls ? ' ' + cls : '') + '" data-spell="' + esc(word) + '">' + esc(ipaSeq(word)) + '</span>';
  function applyIpa() {
    document.querySelectorAll('.ipa[data-ipa]').forEach((el) => { try { el.textContent = ipaOf(JSON.parse(el.getAttribute('data-ipa'))); } catch (e) { /* abaikan */ } });
    document.querySelectorAll('.ipa-seq[data-spell]').forEach((el) => { el.textContent = ipaSeq(el.getAttribute('data-spell')); });
  }
  const speedKey = () => (SPEEDS[DB.speed] ? DB.speed : 'slow');
  const hasTTS = () => 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const langOf = (v) => String((v && v.lang) || '').replace(/_/g, '-').toLowerCase();
  function allVoices() { try { return (hasTTS() && window.speechSynthesis.getVoices()) || []; } catch (e) { return []; } }
  /* nilai lebih tinggi = biasanya terdengar lebih natural */
  function voiceScore(v) {
    const n = String(v.name || '');
    let sc = 0;
    if (/natural|neural/i.test(n)) sc += 60;
    if (/online/i.test(n)) sc += 20;
    if (/google/i.test(n)) sc += 25;
    if (/premium|enhanced/i.test(n)) sc += 15;
    if (/samantha|ava|allison|susan|serena|daniel|kate|oliver|jenny|aria|guy|sonia|ryan|libby|zira|davis|hazel|emma|brian|arthur|martha|stephanie/i.test(n)) sc += 12;
    if (/compact|espeak|novelty|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|albert|fred|junior|kathy|ralph|organ/i.test(n)) sc -= 40;
    if (v.localService === false) sc += 5;
    return sc;
  }
  function voicesFor(acc) {
    const want = ACCENTS[acc].lang.toLowerCase();
    return allVoices().filter((v) => langOf(v) === want).sort((x, y) => voiceScore(y) - voiceScore(x));
  }
  function chosenVoice(acc) {
    const list = voicesFor(acc);
    const saved = DB['voice_' + acc];
    if (saved) { const f = list.find((v) => v.name === saved); if (f) return f; }
    if (list.length) return list[0];
    /* tidak ada suara untuk aksen ini: pakai suara Inggris apa pun yang ada */
    const any = allVoices().filter((v) => langOf(v).indexOf('en') === 0).sort((x, y) => voiceScore(y) - voiceScore(x));
    return any[0] || null;
  }
  const letterSound = (l) => (l === 'Z' && accentKey() === 'gb' ? 'zed' : LETTER_SOUND[l]);
  /* huruf yang dieja di dalam kalimat, misalnya "R – I – N – A" atau "P – I – double L – O – W", dibaca sebagai nama huruf */
  const SPELL_RUN = /(?<![A-Za-z])(?:double\s+)?[A-Z](?:\s*[-–]\s*(?:double\s+)?[A-Z])+(?![A-Za-z])/g;
  function spellRun(m) {
    return m.split(/\s*[-–]\s*/).map((part) => { const d = /^double\s+([A-Z])$/.exec(part); return d ? 'double ' + letterSound(d[1]) : letterSound(part); }).join(', ');
  }
  function prepText(t) {
    return String(t).replace(/…/g, ' ').replace(SPELL_RUN, spellRun).replace(/\ba\/an\b/gi, 'a or an').replace(/\s*\/\s*/g, ', ').replace(/\s+/g, ' ').trim();
  }
  /* ---------- rekaman penutur asli (file audio); suara browser jadi cadangan ---------- */
  const AUD = window.YPI_AUDIO || { speakers: [], files: {} };
  function clipSlug(t) {
    let q = String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (q.length > 70) q = q.slice(0, 70).replace(/-+$/, '') + '-' + (hashStr(q) % 46656).toString(36).padStart(3, '0');
    return q || 'x';
  }
  window.YPI_CLIP_KEY = clipSlug;
  const speakersFor = (acc) => (AUD.speakers || []).filter((x) => x.accent === acc);
  const hasClip = (id, key) => !!(AUD.files && AUD.files[id] && AUD.files[id][key]);
  let lastClipSpeaker = null; let curAudio = null;
  function pickClip(key) {
    const acc = accentKey(); const choice = DB['speaker_' + acc] || 'auto';
    if (choice === 'browser') return null;
    const all = speakersFor(acc).filter((x) => hasClip(x.id, key));
    if (!all.length) return null;
    let sp = choice !== 'auto' ? all.find((x) => x.id === choice) : null;
    if (!sp) { const pool = all.length > 1 ? all.filter((x) => x.id !== lastClipSpeaker) : all; sp = pool[Math.floor(Math.random() * pool.length)]; }
    lastClipSpeaker = sp.id;
    return 'audio/' + sp.id + '/' + key + '.' + AUD.files[sp.id][key];
  }
  function pauseVideos() { document.querySelectorAll('video.lesson-video').forEach((v) => { try { if (!v.paused) v.pause(); } catch (e) { /* abaikan */ } }); }
  function stopAudio() { pauseVideos(); if (curAudio) { try { curAudio.pause(); } catch (e) { /* abaikan */ } curAudio = null; } }
  function markPlayed(el) { const k = audioKey(el); if (k) { played()[k] = 1; save(); showHeard(el); updateHeardBar(); } }
  function speakClip(key, ttsText, el, rate) {
    const url = pickClip(key);
    if (!url) { speakRaw(ttsText, el, rate); return; }
    try {
      stopAudio();
      document.querySelectorAll('.say.playing, .letter.playing, .listen-btn.playing').forEach((x) => x.classList.remove('playing'));
      if (hasTTS()) window.speechSynthesis.cancel();
      const a = new Audio(url);
      a.preservesPitch = true;
      a.playbackRate = Math.min(1, Math.max(0.5, (rate || SPEEDS[speedKey()].rate) / 0.95));
      curAudio = a;
      if (el) el.classList.add('playing');
      const done = () => { if (el) el.classList.remove('playing'); };
      const fallback = () => { done(); if (curAudio === a) { curAudio = null; speakRaw(ttsText, el, rate); } };
      a.onended = done; a.onerror = fallback;
      const pr = a.play(); if (pr && pr.catch) pr.catch(fallback);
      if (el) markPlayed(el);
    } catch (e) { speakRaw(ttsText, el, rate); }
  }
  function speakRaw(text, el, rateOverride) {
    if (!hasTTS()) { toast('Suara belum tersedia di browser ini. Coba Chrome atau Edge.'); return; }
    try {
      stopAudio();
      document.querySelectorAll('.say.playing, .letter.playing, .listen-btn.playing').forEach((x) => x.classList.remove('playing'));
      window.speechSynthesis.cancel();
      const acc = accentKey();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = ACCENTS[acc].lang;
      u.rate = rateOverride || SPEEDS[speedKey()].rate;
      u.pitch = 1; u.volume = 1;
      const v = chosenVoice(acc);
      if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
      if (el) {
        el.classList.add('playing');
        let tm = null;
        const stop = () => { clearTimeout(tm); el.classList.remove('playing'); };
        u.onend = stop; u.onerror = stop;
        tm = setTimeout(stop, Math.max(1800, (text.length * 110 + 800) / u.rate));
      }
      window.speechSynthesis.speak(u);
      if (el) {
        const k = audioKey(el);
        if (k) { played()[k] = 1; save(); showHeard(el); updateHeardBar(); }
      }
    } catch (e) { toast('Suara tidak bisa diputar.'); }
  }
  function speakText(t, el) { speakClip(clipSlug(t), prepText(t), el); }
  function spellWords(w) {
    const L = String(w).toUpperCase().split('').filter((c) => LETTER_SOUND[c]);
    const out = [];
    for (let i = 0; i < L.length; i++) {
      if (L[i + 1] === L[i]) { out.push('double ' + letterSound(L[i])); i++; } else out.push(letterSound(L[i]));
    }
    return out.join(', ');
  }
  function speakSpell(w, el, rate) { speakClip('spell-' + clipSlug(w), spellWords(w), el, rate); }
  const SAMPLE = 'Hello. How are you? I am fine, thank you.';
  let audioOpen = false;
  const FLAG = {
    us: '<svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#fff"/><g fill="#C8102E"><rect y="0" width="28" height="2.2"/><rect y="4.4" width="28" height="2.2"/><rect y="8.8" width="28" height="2.2"/><rect y="13.2" width="28" height="2.2"/><rect y="17.6" width="28" height="2.4"/></g><rect width="12" height="11" fill="#1F3A93"/><g fill="#fff"><circle cx="3" cy="3" r="1"/><circle cx="6" cy="3" r="1"/><circle cx="9" cy="3" r="1"/><circle cx="4.5" cy="6" r="1"/><circle cx="7.5" cy="6" r="1"/><circle cx="3" cy="9" r="1"/><circle cx="6" cy="9" r="1"/><circle cx="9" cy="9" r="1"/></g><rect width="28" height="20" rx="3" fill="none" stroke="#0F2747" stroke-width="1"/></svg>',
    gb: '<svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#1F3A93"/><path d="M0 0L28 20M28 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M14 0V20M0 10H28" stroke="#fff" stroke-width="6.4"/><path d="M14 0V20M0 10H28" stroke="#C8102E" stroke-width="3.6"/><rect width="28" height="20" rx="3" fill="none" stroke="#0F2747" stroke-width="1"/></svg>'
  };
  const SPEED_ICO = { vslow: '🐢', slow: '🚶', normal: '🐇' };
  const SPEED_ORDER = ['vslow', 'slow', 'normal'];
  function shortVoice(v) {
    if (!v) return 'Otomatis';
    const raw = String(v.name || '');
    const brand = /google/i.test(raw) ? 'Google' : '';
    let n = raw.replace(/^(Microsoft|Google)\s+/i, '').replace(/\s*-\s*English.*$/i, '').replace(/\s*\([^)]*\)/g, '').replace(/\b(Online|English|UK|US|British|American|Female|Male)\b/gi, '').replace(/\s+/g, ' ').trim();
    if (!n) n = brand || 'Standar';
    const g = /female/i.test(raw) ? ' (wanita)' : (/\bmale\b/i.test(raw) ? ' (pria)' : '');
    return n + g + (voiceScore(v) >= 60 ? ' ★' : '');
  }
  function audioPanel() {
    const acc = accentKey(); const spd = speedKey();
    const list = voicesFor(acc);
    const cur = chosenVoice(acc);
    let tip;
    if (!hasTTS()) tip = 'Browser ini belum mendukung suara. Coba Chrome atau Edge.';
    else if (!allVoices().length) tip = 'Daftar suara sedang dimuat. Kalau tetap kosong, tutup lalu buka lagi halaman ini.';
    else if (!list.length) tip = 'Perangkat ini belum punya suara ' + ACCENTS[acc].label + ', jadi dipakai suara Inggris yang ada. Microsoft Edge punya banyak suara Natural.';
    else if (cur && voiceScore(cur) < 30) tip = 'Kalau suara terdengar seperti robot: di Microsoft Edge pilih suara “Natural”, di Chrome pilih suara “Google”, di iPhone/Mac pilih “Enhanced/Premium”. Tekan tombol suara untuk berganti.';
    else tip = 'Suara natural terdeteksi. Tanda ★ berarti suara natural. Tekan tombol suara untuk mencoba suara lain.';
    const accBtns = Object.keys(ACCENTS).map((k) => '<button type="button" class="ic" data-act="setAccent" data-v="' + k + '" aria-pressed="' + (k === acc ? 'true' : 'false') + '" aria-label="Aksen ' + ACCENTS[k].label + '"><span class="ic-pic">' + FLAG[k] + '</span><span class="ic-t">' + (k === 'us' ? 'Amerika' : 'British') + '</span></button>').join('');
    const spdBtns = SPEED_ORDER.map((k) => '<button type="button" class="ic" data-act="setSpeed" data-v="' + k + '" aria-pressed="' + (k === spd ? 'true' : 'false') + '" aria-label="Kecepatan ' + SPEEDS[k].label + '"><span class="ic-pic ic-emoji" aria-hidden="true">' + SPEED_ICO[k] + '</span><span class="ic-t">' + SPEEDS[k].label + '</span></button>').join('');
    const many = list.length > 1;
    const spk = speakersFor(acc); const spkChoice = DB['speaker_' + acc] || 'auto';
    const useBrowser = !spk.length || spkChoice === 'browser';
    const spkItems = [['auto', 'Acak']].concat(spk.map((x) => [x.id, x.name + (x.gender === 'm' ? ' (pria)' : x.gender === 'f' ? ' (wanita)' : '')])).concat([['browser', 'Suara komputer']]);
    const spkRow = spk.length ? '<div class="spk-row" role="group" aria-label="Penutur rekaman"><span class="spk-lbl">Penutur:</span>' + spkItems.map((it) => '<button type="button" class="spk-btn" data-act="setSpeaker" data-v="' + esc(it[0]) + '" aria-pressed="' + (spkChoice === it[0] ? 'true' : 'false') + '">' + esc(it[1]) + '</button>').join('') + '</div>' : '';
    const voiceBtn = '<button type="button" class="ic ic-voice" data-act="nextVoice"' + (many ? '' : ' aria-disabled="true"') + ' aria-label="Ganti suara. Sekarang: ' + esc(shortVoice(cur)) + '"><span class="ic-pic">' + ICON.sound(22) + '</span><span class="ic-t">Suara: <strong>' + esc(shortVoice(cur)) + '</strong>' + (many ? ' <span class="ic-n">(' + (Math.max(0, list.indexOf(cur)) + 1) + '/' + list.length + ')</span>' : '') + '</span><span class="ic-chev" aria-hidden="true">⟳</span></button>';
    return '<div class="audio-settings"><div class="ic-blocks"><div class="ic-block"><span class="ic-lab">Aksen</span><div class="ic-group" role="group" aria-label="Aksen">' + accBtns + '</div></div><div class="ic-block"><span class="ic-lab">Kecepatan</span><div class="ic-group" role="group" aria-label="Kecepatan">' + spdBtns + '</div></div></div>' +
      spkRow + '<div class="ic-row ic-voice-row">' + (useBrowser ? voiceBtn : '') +
      '<button type="button" class="ic ic-play" data-act="testVoice" aria-label="Tes suara"><span class="ic-pic"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="ic-t">Tes</span></button></div>' +
      (useBrowser ? '<details class="ic-tip"' + (audioOpen ? ' open' : '') + '><summary>Suara kurang natural?</summary><p class="muted aset-tip">' + tip + '</p></details>' : '') + '</div>';
  }
  let asetOpen = false; /* pengaturan suara di halaman pelajaran: tertutup supaya materi langsung terlihat */
  function refreshAudioUI() {
    const bar = $('#audio-bar');
    if (bar) {
      if (document.querySelector('#main ' + AUDIO_SEL.split(',').join(',#main '))) { bar.hidden = false; bar.innerHTML = '<details class="aset-fold"' + (asetOpen ? ' open' : '') + '><summary>' + ICON.sound(18) + ' Pengaturan suara</summary>' + audioPanel() + '</details>'; bar.firstChild.addEventListener('toggle', (e) => { asetOpen = e.target.open; }); } else { bar.hidden = true; bar.innerHTML = ''; }
    }
    const d = $('#audio-data');
    if (d) d.innerHTML = audioPanel();
  }
  function sayBtn(text, extraClass) {
    const t = String(text).replace(/…/g, '').trim();
    return '<button type="button" class="say ' + (extraClass || '') + '" data-act="say" data-text="' + esc(text) + '" aria-label="Dengarkan: ' + esc(t) + '">' + ICON.sound(18) + '</button>';
  }

  /* ---------- efek suara benar/salah (dibuat dengan Web Audio, tanpa file) ---------- */
  let actx = null;
  function soundOn() { return DB.sound !== false; }
  function tone(freq, start, dur, type, vol, freqEnd) {
    const o = actx.createOscillator(); const g = actx.createGain();
    const t0 = actx.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function sfx(correct) {
    if (!soundOn()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      if (correct === 'reveal') { tone(392, 0, 0.12, 'triangle', 0.16); tone(523, 0.08, 0.14, 'sine', 0.2); tone(659, 0.16, 0.16, 'sine', 0.2); tone(784, 0.25, 0.4, 'sine', 0.22); tone(1175, 0.25, 0.4, 'sine', 0.05); }
      else if (correct === 'finish') { [523, 659, 784, 1047].forEach((f, k) => tone(f, k * 0.11, k === 3 ? 0.6 : 0.22, 'sine', 0.2)); tone(1568, 0.33, 0.6, 'sine', 0.05); }
      else if (correct) { tone(784, 0, 0.22, 'sine', 0.22); tone(1047, 0.11, 0.38, 'sine', 0.22); tone(1568, 0.11, 0.38, 'sine', 0.05); }
      else { tone(220, 0, 0.32, 'triangle', 0.22, 150); tone(165, 0.12, 0.34, 'triangle', 0.18, 110); }
    } catch (e) { /* suara tidak tersedia */ }
  }

  /* ---------- bagian tampilan umum ---------- */
  const FOOT = '<footer class="site-footer"><div class="container"><span>pedeinggris. Dibuat oleh Kang Aldo, English tutor, Rumah Inggris.</span><span>Prototipe lokal: data tersimpan hanya di browser komputer ini.</span></div></footer>';

  /* menu "Program": pilihan Pede Speaking dan Pede Grammar */
  function progMenu(u) {
    const chev = '<svg class="dd-ch" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4.2l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '<div class="nav-dd"><button type="button" class="linklike nav-dd-btn" data-act="ddToggle" aria-expanded="false" aria-haspopup="true">Program' + chev + '</button>' +
      '<div class="nav-dd-menu">' +
        '<a href="' + (u ? '#dashboard' : '#pelajaran-salam') + '"><strong>Pede Speaking</strong><span>Berani ngomong Inggris sehari-hari</span></a>' +
        '<a href="#grammar"><strong>Pede Grammar</strong><span>Tenses dan kalimat, dijelaskan runtut</span></a>' +
        '<a href="#reading"><strong>Pede Reading</strong><span>Baca cerita, suaramu langsung diperiksa</span></a>' +
      '</div></div>';
  }

  function header(parts) {
    const u = user();
    const onLanding = parts.length === 0;
    let main = ''; let cta = '';
    if (u) {
      main = progMenu(u) + '<a href="#dashboard">Beranda</a><a href="#kuis">Kuis</a><a href="#laporan">Laporan</a><a href="#data">Data saya</a>';
      cta = '<span class="avatar" aria-hidden="true">' + esc((u.name || '?').charAt(0).toUpperCase()) + '</span>' +
        '<button type="button" class="linklike" data-act="logout">Keluar</button>';
    } else if (onLanding) {
      main = progMenu(u) + '<button type="button" class="linklike" data-scroll="cara">Cara belajar</button><button type="button" class="linklike" data-scroll="harga">Harga</button><button type="button" class="linklike" data-scroll="faq">FAQ</button><a href="#kuis">Kuis</a>';
      cta = '<a class="nav-login" href="#masuk">Masuk</a><a class="btn btn-yellow btn-small" href="#pelajaran-salam">Mulai gratis</a>';
    } else {
      main = progMenu(u) + '<a href="#beranda">Beranda</a><a href="#kuis">Kuis</a><a href="#data">Data saya</a>';
      cta = '<a class="btn btn-yellow btn-small" href="#masuk">Masuk</a>';
    }
    return (storageOK ? '' : '<div class="warn" role="alert">Penyimpanan di browser ini tidak tersedia, jadi kemajuan belajarmu tidak akan tersimpan. Coba buka dengan Chrome atau Edge.</div>') +
      '<header class="site-header" id="sitehdr"><a class="logo" href="#beranda" aria-label="pedeinggris, ke halaman utama"><span class="logo-mark" aria-hidden="true">P</span><span class="logo-text">pedeinggris</span></a>' +
      '<button type="button" class="theme-toggle" data-act="theme" aria-label="Ganti mode terang atau gelap" title="Mode terang / gelap">' +
      '<svg class="i-moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
      '<svg class="i-sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>' +
      '<button type="button" class="nav-toggle" data-act="menu" aria-expanded="false" aria-controls="mainnav" aria-label="Buka menu"><span></span><span></span><span></span></button>' +
      '<nav class="nav" id="mainnav" aria-label="Menu utama"><div class="nav-main">' + main + '</div><div class="nav-cta' + (u ? ' user' : '') + '">' + cta + '</div></nav></header>';
  }

  function accessChip(l) {
    if (l.access === 'open') return '<span class="chip chip-mint">Gratis, tanpa akun</span>';
    if (l.access === 'free') return '<span class="chip chip-mint">Gratis, dengan akun</span>';
    return '<span class="chip chip-yellow">' + ICON.lock(14) + 'Premium</span>';
  }
  function statusChip(l) {
    const g = gate(l);
    const p = prog(l.id);
    if (p.done) return '<span class="chip chip-mint">' + ICON.check(14) + 'Selesai</span>';
    if (g === 'premium') return '<span class="chip chip-yellow">' + ICON.lock(14) + 'Premium</span>';
    if (g === 'login') return '<span class="chip chip-lav">Perlu akun gratis</span>';
    if (Object.keys(p.stepsDone).length) return '<span class="chip chip-lav">' + ICON.play(14) + 'Sedang dikerjakan</span>';
    return '<span class="chip">Belum mulai</span>';
  }
  function isTeaser(l) { return !!l.teaser && l.access === 'premium' && gate(l) !== null; }
  function lessonTitle(l) {
    return isTeaser(l) ? l.teaser + ': lebih seru dari yang kamu kira' : l.title;
  }
  function lessonSummary(l) {
    return isTeaser(l) ? 'Topik spesial yang hanya terbuka untuk pemilik course. Penasaran isinya?' : l.summary;
  }
  function lessonRow(l, mode) {
    if (l.soon) return '<div class="lesson-row dashed soon" aria-disabled="true"><span class="num" style="background:var(--lav)" aria-hidden="true">' + l.no + '</span><span class="grow"><strong>' + esc(l.title) + '</strong><span>' + esc(l.summary) + '</span></span><span class="chip">Segera hadir</span></div>';
    const g = gate(l);
    const p = prog(l.id);
    const cls = ['lesson-row'];
    if (isTeaser(l)) cls.push('dashed');
    else if (g === 'premium') cls.push('locked');
    if (mode === 'app' && !p.done && Object.keys(p.stepsDone).length && !g) cls.push('active');
    const chip = mode === 'landing' ? accessChip(l) : statusChip(l);
    return '<a class="' + cls.join(' ') + '" href="#pelajaran-' + l.id + '"><span class="num" style="background:' + (p.done && mode === 'app' ? 'var(--mint)' : (g === 'premium' ? 'var(--yellow)' : 'var(--lav)')) + '" aria-hidden="true">' + l.no + '</span>' +
      '<span class="grow"><strong>' + esc(lessonTitle(l)) + '</strong><span>' + esc(lessonSummary(l)) + '</span></span>' + chip + '</a>';
  }

  /* ---------- halaman: landing ---------- */
  let demoPick = null;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 7 17 11 24 12 17 13 13 17 12 24 11 17 7 13 0 12 7 11 11 7 12 0Z"></path></svg>';
  const PORTRAIT = '<div class="portrait"><span class="ring" aria-hidden="true"></span><span class="blob" aria-hidden="true"></span>' +
    '<img src="images/profil.webp" width="760" height="760" alt="Foto tutor pengajar pedeinggris">' +
    '<span class="spark s1">' + STAR + '</span><span class="spark s2">' + STAR + '</span>' +
    '<span class="pbadge b1">Let\'s practice!</span>' +
    '<span class="pbadge b2"><span class="pb-ico" aria-hidden="true">' + ICON.check(18) + '</span><span><b>English Tutor</b><small>Rumah Inggris</small></span></span></div>';
  /* ---------- Masalah yang umum: tiga kartu, bergaya sama dengan kartu ulasan ---------- */
  const PB_ITEMS = [
    { q: 'Mau bilang sesuatu, tapi katanya nggak ketemu.', t: 'Kosakata terasa kurang' },
    { q: 'Sebenarnya tahu jawabannya, tapi malu kalau salah.', t: 'Takut salah ngomong' },
    { q: 'Kata-katanya ada, tapi susunannya belum pas.', t: 'Bingung menyusun kalimat' }
  ];
  function pbSection(btnHtml) {
    const cards = PB_ITEMS.map((it) => '<li class="testi-card pb-point"><div class="pb-label"><h3>' + it.t + '?</h3></div>' +
      '<p>' + it.q + '</p></li>').join('');
    return '<section id="masalah" class="container section testi"><div class="testi-head"><span class="testi-tag">Masalah yang umum</span><h2>Kamu nggak sendirian kalau merasa begini</h2><p class="muted">Tiga hal yang sering bikin belajar Inggris terasa berat. Pernah merasakan salah satunya?</p></div>' +
      '<ul class="testi-grid">' + cards + '</ul>' +
      '<p class="testi-more">Kalau kamu pernah merasa begini, course ini dibuat untukmu.</p>' +
      '<div class="btn-row" style="justify-content:center">' + btnHtml + '</div></section>';
  }

  /* ---------- Cerita peserta: ulasan asli dari Google Maps (dikutip apa adanya, "…" = dipotong) ---------- */
  const MAPS_URL = 'https://maps.app.goo.gl/gRNWqpW9efqeDVPj7';
  const TESTI = [
    ['Meilly Putriano', '…bener bener merasa fun dan juga nyaman belajarnya karna ga bikin terlalu tegang dan terlalu serius banyak bercanda an juga jadi bikin enjoy belajarnya… Coach nya juga ramahh bangett jadi belajarnya juga fun dan enjoyy…', 'https://lh3.googleusercontent.com/a-/ALV-UjXQ6K00IKHuQT2q0xBsNby9ApwuDnyKPpdPgYmh_A7Kn6E5mfFK=w96-h96-p-rp-mo-br100'],
    ['Fajar Berlian', '…Pengajar profesional, metode belajar interaktif, dan suasana kelas yang nyaman membuat saya cepat percaya diri berbicara bahasa Inggris. Materinya mudah dipahami dan langsung bisa dipraktikkan. …', 'https://lh3.googleusercontent.com/a/ACg8ocIztAdTjHAolTNTx0WLNDomR-YoiRzEd8efwY5kKuZMl5tqMg=w96-h96-p-rp-mo-br100'],
    ['Mufidah Syakira', '…Disini tuh harganya terjangkau, tutornya seru banget tapi tetep fokus, materinya bisa disesuaikan dengan apa yang kita butuhkan, juga waktunya very fleksibel…', 'https://lh3.googleusercontent.com/a-/ALV-UjXIkEvs1pRe-T_NlwwjeZWwTS9k8dymfTaX6ddnMX-24M_sbVou=w96-h96-p-rp-mo-br100'],
    ['Naszya kaila Kawilana', '…Tempatnya super nyamaaaan & wangiii. tutornya asikk bgtt haha (Mr. Aldo & Mr. Fauzan helloooo!! 😆). Cara belajarnya asikk dan jadwalnya bisa disesuaikaann jadi bener bener memudahkan 🌟 …', 'https://lh3.googleusercontent.com/a/ACg8ocLqD--LVLGmvRa7IyQLVRpp_oBo3xsHH6pXRUvvfK-HofBIG5k=w96-h96-p-rp-mo-br100'],
    ['Luthfiyyah Rulaa Jembaran', '…selama belajar enjoy, seru, asik dan mudah dipahami, bener2 dijelasin sampe paham.. rekomen banget buat kalian yang lagi cari kursus les bahasa inggris🤩👌 …', 'https://lh3.googleusercontent.com/a/ACg8ocLsOz9e3SH-DtrLDCkJxk2fTAAGYNDlo10hvnpPcs33FzMyGA=w96-h96-p-rp-mo-br100']
  ];
  function testiSection() {
    const cards = TESTI.map((t) => '<li class="testi-card"><span class="testi-q" aria-hidden="true">“</span><p>' + esc(t[1]) + '</p>' +
      '<div class="testi-who"><span class="testi-ava" aria-hidden="true">' + esc(t[0].charAt(0)) + '<img src="' + t[2] + '" alt="" width="48" height="48" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></span><span><b>' + esc(t[0]) + '</b><small><span class="testi-stars" role="img" aria-label="5 dari 5 bintang">★★★★★</span> Ulasan Google</small></span></div></li>').join('');
    return '<section id="cerita" class="container section testi"><div class="testi-head"><span class="testi-tag">Kata mereka</span><h2>Cerita mereka yang sudah mengikuti kelas ini</h2><p class="muted">Dikutip dari ulasan peserta kelas di Google Maps.</p></div>' +
      '<div class="testi-wrap"><button type="button" class="testi-nav prev" data-act="testi" data-dir="-1" aria-label="Ulasan sebelumnya">‹</button><ul class="testi-track" tabindex="0" aria-label="Daftar ulasan">' + cards + '</ul>' +
      '<button type="button" class="testi-nav next" data-act="testi" data-dir="1" aria-label="Ulasan berikutnya">›</button></div>' +
      '<p class="testi-more"><a href="' + MAPS_URL + '" target="_blank" rel="noopener noreferrer">Lihat semua ulasan di Google Maps</a></p></section>';
  }
  function landing() {
    const u = user();
    const heroBtn = u
      ? '<a class="btn btn-primary" href="#dashboard">Lanjutkan belajar</a>'
      : '<a class="btn btn-primary" href="#pelajaran-salam">Coba pelajaran 1 gratis</a>';
    const demoOpts = [['I from Bandung.', false], ['I am from Bandung.', true], ['I am comes from Bandung.', false]];
    const demo = demoOpts.map((o, i) => {
      let cls = 'opt'; let tag = '';
      if (demoPick !== null) {
        if (o[1]) { cls += ' right'; tag = '<span class="tag">' + ICON.check(16) + 'Jawaban yang benar</span>'; }
        else if (demoPick === i) { cls += ' wrong'; tag = '<span class="tag">' + ICON.x(16) + 'Belum tepat</span>'; }
      }
      return '<button type="button" class="' + cls + '" data-act="demo" data-i="' + i + '"' + (demoPick !== null ? ' disabled' : '') + '><span>' + esc(o[0]) + '</span>' + tag + '</button>';
    }).join('');
    const demoFb = demoPick === null ? '' : (demoOpts[demoPick][1]
      ? '<div class="feedback right" role="status"><h3>Tepat!</h3><p>Setelah "am" kita pakai "from", bukan kata kerja. Kamu juga bisa bilang "I come from Bandung."</p></div>'
      : '<div class="feedback wrong" role="status"><h3>Belum tepat.</h3><p>Jawaban yang benar: "I am from Bandung." Kalimat Inggris butuh kata kerja (am), lalu "from" untuk asal.</p></div>');

    return header([]) + '<main id="main">' +
      '<section class="container hero hero-center" aria-labelledby="main-title">' +
        '<p class="hero-tag">Belajar bahasa Inggris untuk pemula</p>' +
        '<h1 id="main-title" tabindex="-1"><span class="hero-acc">Berani</span> ngomong Inggris, <br>mulai dari sini.</h1>' +
        '<p class="lead">Belajar kosakata dan ekspresi sehari-hari lewat pelajaran pendek. Salah itu wajar, karena setiap jawaban punya penjelasan singkat seperti dikoreksi langsung oleh guru.</p>' +
        '<div class="btn-row hero-cta">' + heroBtn + '<button type="button" class="hero-link" data-scroll="cara">' + ICON.play(20) + 'Lihat cara belajar</button></div>' +
        '<p class="hero-note">Pelajaran 1 gratis, langsung belajar tanpa daftar.</p></section>' +

      pbSection('<a class="btn btn-primary" href="#pelajaran-salam">Coba pelajaran 1 gratis</a><a class="btn" href="#beli">Beli course</a>') +

      cbSection(heroBtn) +

      '<section id="program" class="band" style="background:var(--lav-light)"><div class="container section"><div class="sec-head"><span class="eyebrow">Program</span><h2>Pilih program belajarmu</h2><p class="muted" style="margin-top:10px;max-width:640px">Tiga program dengan satu tujuan: berani memakai bahasa Inggris. Mulai dari yang paling kamu butuhkan, dan boleh ikut semuanya.</p></div>' +
        '<div class="price-grid prog-grid">' +
          '<div class="price-card card-shadow"><span class="chip chip-mint prog-chip">' + esc(COURSE.level) + '</span><h3 style="font-size:26px">Pede Speaking</h3><p class="muted">Berani ngomong Inggris lewat pelajaran pendek: kosakata dan ekspresi sehari-hari, lengkap dengan koreksi langsung.</p>' +
            '<ul><li>' + LESSONS.length + ' pelajaran, sekitar 10 menit per pelajaran</li><li>Latihan dengan penjelasan di setiap jawaban</li><li>Pelajaran 1 gratis, tanpa akun</li></ul>' +
            '<div class="btn-row">' + (u ? '<a class="btn btn-primary" href="#dashboard">Lanjutkan belajar</a>' : '<a class="btn btn-primary" href="#pelajaran-salam">Coba pelajaran 1 gratis</a>') + '<a class="btn" href="#beli">Beli course</a></div></div>' +
          '<div class="price-card"><span class="chip chip-lav prog-chip">' + esc(GRAMMAR.level) + '</span><h3 style="font-size:26px">Pede Grammar</h3><p class="muted">Paham aturan kalimat Inggris langkah demi langkah, dari kapan dipakai sampai rumus dan kesalahan umumnya.</p>' +
            '<ul><li>Tenses dijelaskan runtut, dengan rumus berwarna dan contoh</li><li>Latihan, kuis, dan video penjelasan</li><li>Gratis dengan akun</li></ul>' +
            '<div class="btn-row"><a class="btn btn-primary" href="#grammar">' + (u ? 'Buka Pede Grammar' : 'Mulai Pede Grammar') + '</a></div></div>' +
          '<div class="price-card"><span class="chip chip-mint prog-chip">Pemula</span><h3 style="font-size:26px">Pede Reading</h3><p class="muted">Baca cerita pendek dengan suara. Teksnya berjalan dan kata yang salah langsung ditandai.</p>' +
            '<ul><li>Koreksi sambil membaca (perkiraan)</li><li>Bisa memakai teksmu sendiri</li><li>Cerita pertama tanpa akun</li></ul>' +
            '<div class="btn-row"><a class="btn btn-primary" href="#reading">Buka Pede Reading</a></div></div>' +
        '</div></div></section>' +

      '<section class="container section" style="flex-direction:row;flex-wrap:wrap;align-items:center;gap:40px 56px"><div style="flex:1 1 360px;min-width:0;display:flex;flex-direction:column;gap:14px"><span class="eyebrow">Koreksi langsung</span><h2>Salah? Langsung dijelaskan.</h2><p class="muted">Tiap jawaban salah punya penjelasan singkat yang meniru cara Kang Aldo mengoreksi di kelas. Kamu bisa salah sebanyak yang kamu mau, tanpa ada yang melihat. Coba contoh di sebelah.</p></div>' +
        '<div class="card card-shadow demo stack" style="flex:1 1 380px"><p class="q-label">Perbaiki kalimat ini</p><p class="q-text" style="font-size:24px">I am come from Bandung.</p><div class="opts">' + demo + '</div>' + demoFb + '</div></section>' +

      testiSection() +

      '<section id="harga" class="band" style="background:var(--cream)"><div class="container section"><div class="sec-head"><span class="eyebrow">Harga</span><h2>Mulai gratis, lanjut kalau cocok</h2></div><div class="price-grid">' +
        '<div class="price-card"><h3 style="font-size:22px">Gratis</h3><p class="price">Rp0</p><ul><li>Pelajaran 1 tanpa akun</li><li>Pelajaran 2, 3, dan 7 dengan akun gratis</li><li>Latihan dengan koreksi instan</li></ul><a class="btn" href="#pelajaran-salam">Mulai gratis</a></div>' +
        '<div class="price-card card-shadow"><h3 style="font-size:22px">Course ' + esc(COURSE.title) + '</h3><p class="price">' + PLACEHOLDER_PRICE + '</p><ul><li>Semua pelajaran di course, sekali bayar</li><li>Latihan dan kuis di setiap pelajaran</li><li>Akses selama ' + PLACEHOLDER_DURATION + '</li></ul><a class="btn btn-primary" href="#beli">Beli course</a></div>' +
      '</div></div></section>' +

      '<section id="faq" class="container section" style="max-width:820px"><div class="sec-head"><span class="eyebrow">FAQ</span><h2>Pertanyaan yang sering muncul</h2></div><div class="list">' +
        [['Harus daftar dulu?', 'Pelajaran 1 bisa dibuka tanpa akun. Untuk pelajaran 2, 3, dan 7, kamu cukup membuat akun gratis.'],
         ['Bisa belajar lewat HP?', 'Bisa. Website dirancang untuk HP lebih dulu, lalu menyesuaikan untuk tablet dan komputer.'],
         ['Bayarnya langganan?', 'Saat ini course dibeli sekali bayar. Pilihan langganan baru dipertimbangkan setelah materi bertambah.'],
         ['Level apa yang cocok?', 'Course pertama untuk level Elementary: kamu sudah paham dasar, tapi kosakatanya terbatas dan masih takut berbicara.']].map((f) =>
          '<details class="faq"><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>').join('') +
      '</div></section>' +

      '<section class="cta"><div class="container"><h2>Yang penting berani, benar menyusul.</h2><a class="btn btn-yellow" href="#pelajaran-salam">Coba pelajaran 1 gratis</a></div></section>' +
      '</main>' + FOOT;
  }

  /* ---------- Cara belajar: tur lima langkah yang bergerak ---------- */
  const CB = { i: 0, hold: false, io: null };
  const CB_STEPS = [
    ['Pelajari', 'Dengar ekspresi kunci dalam situasi nyata.', '#4585ED', '#0F2747'],
    ['Pahami', 'Penjelasan singkat dalam bahasa Indonesia.', '#3B7BEA', '#fff'],
    ['Latihan', 'Jawab soal dan dapat koreksi langsung.', '#2F77EA', '#0F2747'],
    ['Praktikkan', 'Baca kalimat dengan suara dan dapat koreksi.', '#1D5FD6', '#fff'],
    ['Ulas', 'Kuis singkat untuk mengecek.', '#0F2747', '#fff']
  ];
  function cbStar(cx, cy, R, d) {
    let p = '';
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const rr = k % 2 ? R * 0.45 : R; p += (k ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
    return '<path class="c5-star" style="--d:' + d + 's" d="' + p + 'Z" fill="#4585ED" stroke="#0F2747" stroke-width="2.5" stroke-linejoin="round"/>';
  }
  function cbScene(k) {
    const N = '#0F2747';
    const head = '<svg viewBox="0 0 480 360" focusable="false" aria-hidden="true">' +
      '<g class="cb-dec"><circle cx="18" cy="22" r="6" fill="#fff" opacity=".7"/><circle cx="462" cy="342" r="8" fill="#fff" opacity=".55"/><path d="M452 20v14M445 27h14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>';
    const pill = (x, y, w, t) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="13" fill="#D2E3FF" stroke="' + N + '" stroke-width="2"/><text x="' + (x + w / 2) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="13.5" font-weight="700" fill="' + N + '">' + t + '</text>';
    const card = (y, h) => '<rect x="34" y="' + y + '" width="412" height="' + h + '" rx="26" fill="#fff" stroke="' + N + '" stroke-width="3.5"/>';
    if (k === 0) {
      return head + '<g class="k-pop" style="--d:.05s">' + card(40, 200) + pill(56, 58, 104, 'Di stasiun') + '</g>' +
        '<rect class="k-wipe" style="--d:.9s;--t:.8s" x="52" y="100" width="252" height="46" rx="10" fill="#B0CBF7"/>' +
        '<text class="k-in" style="--d:.6s" x="64" y="136" font-size="36" font-weight="700" fill="' + N + '">Excuse me,</text>' +
        '<rect class="k-wipe" style="--d:1.9s;--t:1.3s" x="52" y="158" width="340" height="40" rx="10" fill="#B0CBF7"/>' +
        '<text class="k-in" style="--d:1.6s" x="64" y="188" font-size="27" font-weight="700" fill="' + N + '">Where is the station?</text>' +
        '<text class="k-up" style="--d:3.3s" x="64" y="224" font-size="17" font-weight="600" fill="#4A5F7F">Permisi, stasiunnya di mana?</text>' +
        '<g class="c1-spk"><circle class="c1-ring" style="--d:0s" cx="402" cy="104" r="27" fill="none" stroke="#1D5FD6" stroke-width="3"/><circle class="c1-ring" style="--d:.9s" cx="402" cy="104" r="27" fill="none" stroke="#1D5FD6" stroke-width="3"/>' +
        '<circle cx="402" cy="104" r="27" fill="#1D5FD6" stroke="' + N + '" stroke-width="3.5"/><path d="M390 98h7l9-7v26l-9-7h-7z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path class="c1-w" d="M411 97q5 7 0 14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path class="c1-w w2" d="M416 91q9 13 0 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' +
        '<g class="k-up" style="--d:1s"><rect x="40" y="272" width="250" height="44" rx="22" fill="#fff" stroke="' + N + '" stroke-width="3"/><text x="165" y="300" text-anchor="middle" font-size="16" font-weight="700" fill="' + N + '">Dengarkan, lalu tirukan</text></g>' +
        '<g class="k-pop" style="--d:.5s"><g class="m-happy" transform="translate(332 238)">' + qMascot('happy', 112) + '</g></g></svg>';
    }
    if (k === 1) {
      const chip = (x, w, f, s, t, tc, fs) => '<rect x="' + x + '" y="142" width="' + w + '" height="50" rx="14" fill="' + f + '" stroke="' + s + '" stroke-width="3"/><text x="' + (x + w / 2) + '" y="' + (142 + 34) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + tc + '">' + t + '</text>';
      const lab = (x, t, c, d) => '<text class="k-in" style="--d:' + d + 's" x="' + x + '" y="134" text-anchor="middle" font-size="13" font-weight="700" fill="' + c + '">' + t + '</text>';
      return head + '<g class="k-pop" style="--d:.05s">' + card(40, 250) + pill(56, 58, 118, 'Pola kalimat') + '</g>' +
        '<g class="c2-bulb"><circle class="c2-glow" cx="392" cy="82" r="30" fill="#B0CBF7"/><g class="c2-rays" fill="none" stroke="' + N + '" stroke-width="3" stroke-linecap="round"><path d="M392 48v7M365 60l5 5M419 60l-5 5M358 84h7M426 84h-7"/></g>' +
        '<path d="M392 67a15 15 0 0 0-8 27v6h16v-6a15 15 0 0 0-8-27z" fill="#4585ED" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/><path d="M386 106h12" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/></g>' +
        '<g class="k-pop" style="--d:.8s">' + chip(60, 56, '#DCEBFF', '#3B82F6', 'I', '#1D4ED8', 28) + '</g>' + lab(88, 'siapa', '#1D4ED8', 1.1) +
        '<g class="k-pop" style="--d:1.6s">' + chip(128, 84, '#DDE9FF', '#4D8EFF', 'am', '#2B6DE0', 28) + '</g>' + lab(170, 'kata kerja', '#2B6DE0', 1.9) +
        '<g class="k-pop" style="--d:2.4s">' + chip(224, 170, '#D8F5EA', '#19B394', 'a teacher', '#0B7A63', 24) + '</g>' + lab(309, 'pekerjaan', '#0B7A63', 2.7) +
        '<path class="k-in" style="--d:3.2s" d="M240 200v20M231 213l9 9 9-9" fill="none" stroke="' + N + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g class="k-up" style="--d:3.4s"><rect x="62" y="232" width="356" height="42" rx="21" fill="#E8F1FF" stroke="' + N + '" stroke-width="2.5"/><text x="240" y="260" text-anchor="middle" font-size="21" font-weight="700"><tspan fill="#1D4ED8">Saya </tspan><tspan fill="#2B6DE0">adalah </tspan><tspan fill="#0B7A63">seorang guru.</tspan></text></g>' +
        '<text class="k-in" style="--d:4.2s" x="240" y="330" text-anchor="middle" font-size="16" font-weight="700" fill="' + N + '">Pola kalimat yang tinggal diganti isinya</text></svg>';
    }
    if (k === 2) {
      const row = (y, l, w, cls) => '<g class="' + cls + '"><rect x="60" y="' + y + '" width="360" height="46" rx="14" fill="#fff" stroke="' + N + '" stroke-width="2.5"/>' +
        (cls === 'c3-a' ? '<rect class="c3-bad" x="60" y="' + y + '" width="360" height="46" rx="14" fill="#D4E4FF" stroke="#E5532F" stroke-width="3"/>' : '') +
        (cls === 'c3-b' ? '<rect class="c3-ok" x="60" y="' + y + '" width="360" height="46" rx="14" fill="#D8F5EA" stroke="#19B394" stroke-width="3"/>' : '') +
        '<circle cx="86" cy="' + (y + 23) + '" r="14" fill="#F0F6FF" stroke="' + N + '" stroke-width="2"/><text x="86" y="' + (y + 29) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + N + '">' + l + '</text>' +
        '<text x="116" y="' + (y + 31) + '" font-size="22" font-weight="700" fill="' + N + '">' + w + '</text>' +
        (cls === 'c3-a' ? '<text class="c3-badt" x="404" y="' + (y + 29) + '" text-anchor="end" font-size="14" font-weight="700" fill="#C2381A">Belum tepat</text>' : '') +
        (cls === 'c3-b' ? '<g class="c3-okt"><text x="368" y="' + (y + 29) + '" text-anchor="end" font-size="14" font-weight="700" fill="#0B7A63">Tepat!</text><circle cx="388" cy="' + (y + 23) + '" r="12" fill="#19B394" stroke="' + N + '" stroke-width="2"/><path d="M382 ' + (y + 23) + 'l4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') + '</g>';
      let conf = '';
      const cc = ['#2F77EA', '#4585ED', '#19B394', '#3B7BEA', '#74A4F1'];
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; conf += '<circle class="c3-cf" cx="388" cy="213" r="' + (i % 2 ? 4 : 3) + '" fill="' + cc[i % 5] + '" style="--x:' + Math.round(Math.cos(a) * 46) + 'px;--y:' + Math.round(Math.sin(a) * 34 - 6) + 'px"/>'; }
      return head + '<g class="k-pop" style="--d:.05s">' + card(30, 300) + pill(56, 46, 72, 'Soal 1') + '</g>' +
        '<text class="k-in" style="--d:.4s" x="240" y="112" text-anchor="middle" font-size="30" font-weight="700" fill="' + N + '">I ____ a teacher.</text>' +
        '<g class="k-up" style="--d:.5s">' + row(128, 'A', 'is', 'c3-a') + '</g><g class="k-up" style="--d:.65s">' + row(182, 'B', 'am', 'c3-b') + '</g><g class="k-up" style="--d:.8s">' + row(236, 'C', 'are', 'c3-c') + '</g>' +
        '<text class="c3-fb" x="240" y="311" text-anchor="middle" font-size="16" font-weight="700" fill="#0B7A63">Untuk I, pakai am.</text>' + conf +
        '<g class="c3-cur"><g class="c3-press"><path d="M0 0v26l7-6 5 11 5-2-5-11h9z" fill="#fff" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/></g></g></svg>';
    }
    if (k === 3) {
      let bars = '';
      const hs = [14, 26, 38, 22, 32, 16];
      for (let i = 0; i < 6; i++) {
        bars += '<rect class="c4-bar" style="--d:' + (i * 0.13).toFixed(2) + 's" x="' + (70 + i * 16) + '" y="' + (206 - hs[i] / 2) + '" width="8" height="' + hs[i] + '" rx="4" fill="#1D5FD6"/>';
        bars += '<rect class="c4-bar" style="--d:' + (0.4 + i * 0.11).toFixed(2) + 's" x="' + (312 + i * 16) + '" y="' + (206 - hs[5 - i] / 2) + '" width="8" height="' + hs[5 - i] + '" rx="4" fill="#19B394"/>';
      }
      return head + '<g class="k-pop" style="--d:.05s">' + card(30, 300) + pill(56, 46, 148, 'Baca dengan suara') + '</g>' +
        '<text class="k-in" style="--d:.4s" x="240" y="118" text-anchor="middle" font-size="32" font-weight="700" fill="' + N + '"><tspan class="c4-w a">I </tspan><tspan class="c4-w b">am </tspan><tspan class="c4-w c">a </tspan><tspan class="c4-w d">teacher.</tspan></text>' +
        bars + '<circle class="c4-ring" style="--d:0s" cx="240" cy="206" r="36" fill="none" stroke="#1D5FD6" stroke-width="3"/><circle class="c4-ring" style="--d:.8s" cx="240" cy="206" r="36" fill="none" stroke="#1D5FD6" stroke-width="3"/>' +
        '<g class="c4-mic"><circle cx="240" cy="206" r="36" fill="#1D5FD6" stroke="' + N + '" stroke-width="3.5"/><rect x="231" y="189" width="18" height="30" rx="9" fill="#fff"/><path d="M224 208v3a16 16 0 0 0 32 0v-3M240 227v8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>' +
        '<g class="c4-res"><rect x="86" y="266" width="308" height="42" rx="21" fill="#D4E4FF" stroke="#E5532F" stroke-width="3"/><text x="240" y="293" text-anchor="middle" font-size="16" font-weight="700" fill="#B8391C">Hampir! Ulangi kata: teacher</text></g></svg>';
    }
    let cf = '';
    const cols = ['#2F77EA', '#4585ED', '#19B394', '#86B2FF', '#74A4F1', '#4FC3F7'];
    for (let i = 0; i < 16; i++) cf += '<rect class="c5-cf" x="' + (24 + ((i * 59) % 440)) + '" y="-20" width="' + (i % 3 ? 8 : 6) + '" height="' + (i % 3 ? 12 : 6) + '" rx="2" fill="' + cols[i % 6] + '" style="--d:' + (2.2 + (i % 8) * 0.28).toFixed(2) + 's;--s:' + (2.6 + (i % 5) * 0.35).toFixed(2) + 's;--r:' + ((i * 97) % 540 - 270) + 'deg"/>';
    return head + '<g class="k-pop" style="--d:.05s">' + card(30, 300) + pill(56, 46, 110, 'Kuis singkat') + '</g>' +
      '<circle cx="160" cy="176" r="64" fill="none" stroke="#EEF0FA" stroke-width="16"/>' +
      '<circle class="c5-arc" cx="160" cy="176" r="64" fill="none" stroke="#19B394" stroke-width="16" stroke-linecap="round" stroke-dasharray="402.1" stroke-dashoffset="80.4" transform="rotate(-90 160 176)"/>' +
      '<text class="k-in" style="--d:1.2s" x="160" y="192" text-anchor="middle" font-size="44" font-weight="700" fill="' + N + '">4/5</text>' +
      '<text class="k-in" style="--d:1.4s" x="160" y="278" text-anchor="middle" font-size="16" font-weight="700" fill="#4A5F7F">4 dari 5 benar</text>' +
      cbStar(290, 128, 22, 1.5) + cbStar(342, 128, 22, 1.9) + cbStar(394, 128, 22, 2.3) +
      '<text class="k-up" style="--d:2.6s" x="342" y="196" text-anchor="middle" font-size="28" font-weight="700" fill="' + N + '">Mantap!</text>' +
      '<text class="k-up" style="--d:2.8s" x="342" y="222" text-anchor="middle" font-size="17" font-weight="600" fill="#4A5F7F">Nilai 80%</text>' +
      '<g class="k-pop" style="--d:3.1s"><rect x="262" y="242" width="160" height="36" rx="18" fill="#D8F5EA" stroke="#19B394" stroke-width="2.5"/><text x="342" y="266" text-anchor="middle" font-size="15" font-weight="700" fill="#0B7A63">Pelajaran selesai</text></g>' +
      cf + '</svg>';
  }
  function cbSection(btnHtml) {
    const i = CB.i;
    const items = CB_STEPS.map((s, k) =>
      '<button type="button" class="cb-step' + (k === i ? ' on' : '') + (k < i ? ' done' : '') + '" data-act="cbGo" data-i="' + k + '" aria-pressed="' + (k === i) + '" style="--c:' + s[2] + ';--f:' + s[3] + '">' +
      '<span class="cb-n" aria-hidden="true">' + (k + 1) + '</span><span class="cb-tx"><strong>' + s[0] + '</strong><span>' + s[1] + '</span></span><span class="cb-fill" aria-hidden="true"></span></button>').join('');
    const scenes = CB_STEPS.map((s, k) => '<div class="cb-scene s' + k + (k === i ? ' on' : '') + '" data-k="' + k + '">' + cbScene(k) + '</div>').join('');
    return '<section id="cara" class="container section"><div class="sec-head"><span class="eyebrow">Cara belajar</span><h2>Satu pelajaran, lima langkah singkat</h2><p class="muted" style="margin-top:10px;max-width:640px">Sekitar 10 menit per pelajaran, pas diselipkan di sela sekolah atau kuliah. Begini rasanya belajar di sini:</p></div>' +
      '<div id="cb" class="cb' + (CB.hold ? ' hold' : '') + '" data-i="' + i + '"><div class="cb-list" role="group" aria-label="Lima langkah belajar">' + items + '<div class="cb-cta">' + btnHtml + '</div></div>' +
      '<div class="cb-right"><div class="cb-stage">' + scenes + '</div><div class="cb-ctl"><span class="muted">Klik langkah untuk melihat contohnya.</span><button type="button" class="cb-pause" data-act="cbToggle" aria-pressed="' + CB.hold + '">' + (CB.hold ? 'Putar animasi' : 'Jeda animasi') + '</button></div></div></div></section>';
  }
  function cbSet(i) {
    CB.i = i;
    const el = document.getElementById('cb'); if (!el) return;
    el.setAttribute('data-i', i);
    el.querySelectorAll('.cb-step').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); b.setAttribute('aria-pressed', String(k === i)); });
    el.querySelectorAll('.cb-scene').forEach((s, k) => s.classList.toggle('on', k === i));
  }
  function cbInit() {
    if (CB.io) { CB.io.disconnect(); CB.io = null; }
    const el = document.getElementById('cb'); if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('live'); return; }
    CB.io = new IntersectionObserver((es) => es.forEach((e) => el.classList.toggle('live', e.isIntersecting)), { threshold: 0.3 });
    CB.io.observe(el);
  }
  document.addEventListener('animationend', (e) => {
    const t = e.target;
    if (t && t.classList && t.classList.contains('cb-fill') && t.closest('.cb-step.on')) cbSet((CB.i + 1) % CB_STEPS.length);
  });

  /* ---------- spanduk halaman + penanda masuk bertahap ---------- */
  let PGF = true;
  window.addEventListener('hashchange', () => { PGF = true; });
  function pgEnter() { const e = PGF; PGF = false; return e ? ' pg-enter' : ''; }
  function pgHero(o) {
    const m = o.mood === 'right' ? 'happy' : (o.mood === 'wrong' ? 'oops' : 'think');
    return '<section class="qz-hero pg-hero ' + (o.tone || '') + '">' + qDeco() + '<div class="qz-hero-txt"><h1 id="main-title" tabindex="-1">' + o.title + '</h1>' +
      (o.sub ? '<p class="pg-sub">' + o.sub + '</p>' : '') + (o.actions ? '<div class="qz-tools no-print">' + o.actions + '</div>' : '') + '</div>' +
      '<div class="qz-mascot qx-mas m-' + m + ' no-print" aria-hidden="true"><p class="qz-says">' + esc(o.say) + '</p>' + qMascot(m, 120) + '</div></section>';
  }

  /* ---------- halaman: masuk / daftar ---------- */
  function authView(query) {
    const next = query.lesson ? '#pelajaran-' + query.lesson : '';
    return header(['masuk']) + '<main id="main" class="page wide pg-auth' + pgEnter() + '">' +
      pgHero({ tone: 'tone-sun', title: '<span class="t1">Masuk</span> atau <span class="t2">buat akun</span> <span class="t3">gratis</span>',
        sub: 'Versi lokal: akun hanya tersimpan di browser komputer ini, tanpa kata sandi. Login sungguhan dengan kata sandi dibuat di tahap berikutnya.', mood: 'think', say: 'Halo! Isi nama dan emailmu, lalu langsung belajar.' }) +
      '<div class="auth-grid"><div class="card card-shadow acard reg"><div class="dc-head"><span class="dc-ico" aria-hidden="true">🎒</span><h2>Buat akun gratis</h2></div>' +
      '<ul class="auth-perks" aria-label="Yang kamu dapat"><li>✓ Kemajuan belajar tersimpan</li><li>✓ Laporan hasil belajar</li><li>✓ Gratis</li></ul>' +
      '<form class="form" data-form="register" data-next="' + esc(next) + '" novalidate>' +
        '<div class="field"><label for="reg-name">Nama panggilan</label><input id="reg-name" type="text" autocomplete="nickname" maxlength="40" required></div>' +
        '<div class="field"><label for="reg-email">Email</label><input id="reg-email" type="email" autocomplete="email" required></div>' +
        '<p class="err" id="reg-err" role="alert"></p>' +
        '<button class="btn btn-primary" type="submit">Buat akun gratis</button></form></div>' +
      '<div class="card card-shadow acard log"><div class="dc-head"><span class="dc-ico" aria-hidden="true">👋</span><h2>Sudah punya akun di komputer ini?</h2></div>' +
      '<p class="muted" style="margin:0">Masukkan email yang dulu kamu pakai untuk melanjutkan belajar.</p>' +
      '<form class="form" data-form="login" data-next="' + esc(next) + '" novalidate>' +
        '<div class="field"><label for="log-email">Email</label><input id="log-email" type="email" autocomplete="email" required></div>' +
        '<p class="err" id="log-err" role="alert"></p>' +
        '<button class="btn" type="submit">Masuk</button></form></div></div></main>' + FOOT;
  }

  /* ---------- halaman: dashboard ---------- */
  const GRAM_GROUPS = [['pos', 'Part of Speech'], ['tenses', 'Tenses'], ['lain', 'Topik lainnya']];
  const TENSE_SETS = [['Present Tense', 1, 4], ['Past Tense', 5, 8], ['Future Tense', 9, 12], ['Past Future Tense', 13, 16]];
  const FOLD = {}; // bagian yang sedang dibuka atau ditutup
  document.addEventListener('toggle', (e) => {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-fold')) FOLD[t.getAttribute('data-fold')] = t.open;
  }, true);

  /* bagian materi grammar bisa dibuka dan ditutup lewat judulnya */
  function foldSet(sec, open) {
    sec.classList.toggle('closed', !open);
    const b = sec.querySelector(':scope > .fold-top > .fold-btn');
    if (b) b.setAttribute('aria-expanded', String(open));
    if (!open) sec.querySelectorAll('video').forEach((v) => v.pause());
    FOLD[sec.getAttribute('data-sec')] = open;
  }
  function foldInit(prefix) {
    const secs = Array.from(document.querySelectorAll('#main .stack > section.card:not(.dl-card)'));
    if (secs.length < 2) return;
    secs.forEach((sec, i) => {
      const top = sec.firstElementChild;
      const h = top.matches('h3') ? top : top.querySelector('h3, h2');
      const key = prefix + ':' + i;
      sec.setAttribute('data-sec', key);
      sec.classList.add('fold');
      top.classList.add('fold-top');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fold-btn';
      b.setAttribute('aria-label', 'Buka atau tutup: ' + (h || top).textContent.trim());
      b.addEventListener('click', () => foldSet(sec, sec.classList.contains('closed')));
      top.appendChild(b);
      foldSet(sec, FOLD[key] === true);
    });
    const bar = document.createElement('div');
    bar.className = 'fold-bar';
    bar.innerHTML = '<p>' + secs.length + ' bahasan. Klik judul untuk membuka atau menutup.</p><button type="button" class="btn btn-small">Buka semua</button><button type="button" class="btn btn-small">Tutup semua</button>';
    bar.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => secs.forEach((s) => foldSet(s, i === 0))));
    secs[0].parentNode.insertBefore(bar, secs[0]);
  }
  function lessonList(c) {
    const list = (ls) => '<div class="list">' + ls.map((l) => lessonRow(l, 'app')).join('') + '</div>';
    if (c.key !== 'grammar') return list(c.all);
    const nl = nextLesson(c);
    return GRAM_GROUPS.map((g) => {
      const ls = c.all.filter((l) => (l.group || 'tenses') === g[0]);
      if (!ls.length) return '';
      const posOpen = 'set:pos' in FOLD ? FOLD['set:pos'] : !!(nl && ls.indexOf(nl) >= 0);
      const posSet = () => '<details class="tense-set" data-fold="set:pos"' + (posOpen ? ' open' : '') + '><summary><span class="ts-txt"><strong>Part of Speech</strong><span>' + ls.map((l) => l.no + '. ' + esc(l.title)).join(' \u00b7 ') + '</span></span><span class="chip">' + ls.filter((l) => prog(l.id).done).length + '/' + ls.length + ' selesai</span></summary>' + list(ls) + '</details>';
      const body = g[0] === 'pos' ? posSet() : g[0] !== 'tenses' ? list(ls) : TENSE_SETS.map((t) => {
        const part = ls.filter((l) => l.no >= t[1] && l.no <= t[2]);
        const key = 'set:' + t[0];
        const open = key in FOLD ? FOLD[key] : !!(nl && part.indexOf(nl) >= 0);
        const done = part.filter((l) => prog(l.id).done).length;
        return '<details class="tense-set" data-fold="' + key + '"' + (open ? ' open' : '') + '><summary><span class="ts-txt"><strong>' + t[0] + '</strong><span>' + part.map((l) => l.no + '. ' + esc(l.title)).join(' \u00b7 ') + '</span></span><span class="chip">' + done + '/' + part.length + ' selesai</span></summary>' + list(part) + '</details>';
      }).join('');
      return '<h3 class="list-sub">' + g[1] + ' <span>' + ls.length + ' topik</span></h3>' + body;
    }).join('');
  }
  function dashboard(courseKey) {
    const c = COURSES[courseKey] || COURSES.speaking;
    const u = user();
    const nl = nextLesson(c);
    const nextCard = nl
      ? (function () {
          const p = prog(nl.id);
          const doneN = Object.keys(p.stepsDone).length;
          const key = stepFirstUndone(nl);
          const st = STEPS.find((s) => s.key === key);
          return '<section class="hero-card" aria-labelledby="lanjut"><p id="lanjut" style="font-weight:700;font-size:14px">Lanjutkan belajar</p><h2>' + unitOf(nl) + ' ' + nl.no + ': ' + esc(nl.title) + '</h2>' +
            '<div class="bar" role="progressbar" aria-label="Kemajuan pelajaran" aria-valuenow="' + (doneN * 20) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + (doneN * 20) + '%"></span></div>' +
            '<p style="font-size:15px">Langkah ' + (STEPS.indexOf(st) + 1) + ' dari 5: ' + st.label + '</p>' +
            '<a class="btn btn-primary" href="#pelajaran-' + nl.id + '-' + key + '">' + (doneN ? 'Lanjutkan' : 'Mulai') + '</a></section>';
        })()
      : '<section class="hero-card"><h2>Semua ' + c.unit.toLowerCase() + ' yang tersedia sudah selesai. Mantap!</h2><p>' + (c.key === 'speaking' ? 'Pelajaran premium akan terbuka setelah kamu memiliki course-nya.' : 'Topik grammar berikutnya akan hadir segera.') + '</p></section>';
    const locked = c.key === 'speaking' && LESSONS.some((l) => gate(l) === 'premium');
    const upsell = locked
      ? '<section class="card card-shadow stack" aria-labelledby="up"><h2 id="up" style="font-size:20px">Buka semua pelajaran</h2><p class="price" style="font-size:30px">' + PLACEHOLDER_PRICE + '</p><ul style="margin:0;padding-left:20px;font-size:15px"><li>Sekali bayar</li><li>Pelajaran premium di course ini</li><li>Akses selama ' + PLACEHOLDER_DURATION + '</li></ul><a class="btn btn-primary" href="#beli">Beli course</a></section>'
      : '';
    return header(['dashboard']) + '<main id="main" class="page"><div class="stack" style="gap:10px"><span class="chip chip-mint" style="align-self:flex-start">' + (DB.testMode ? 'Mode uji: pelajaran premium terbuka' : 'Akun gratis') + '</span>' +
      '<h1 id="main-title" tabindex="-1">Halo, ' + esc(u.name) + '! Siap lanjut belajar?</h1></div>' +
      '<nav class="course-tabs" aria-label="Pilih course"><a href="#dashboard"' + (c.key === 'speaking' ? ' aria-current="page"' : '') + '>Pede Speaking</a><a href="#grammar"' + (c.key === 'grammar' ? ' aria-current="page"' : '') + '>Pede Grammar</a><a href="#reading">Pede Reading</a></nav>' +
      '<div class="cols"><div class="main">' + nextCard +
      '<section aria-labelledby="cm" class="stack"><div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px"><h2 id="cm" style="font-size:22px">' + esc(c.key === 'speaking' ? 'Pede Speaking' : 'Pede Grammar') + '</h2><span class="muted" style="font-size:15px">' + doneCount(c) + ' dari ' + c.lessons.length + ' ' + c.unit.toLowerCase() + ' selesai' + (c.all.length > c.lessons.length ? ' · ' + (c.all.length - c.lessons.length) + ' segera hadir' : '') + '</span></div>' +
      lessonList(c) + '</section></div>' +
      '<aside class="side">' + upsell + '<section class="card" style="background:var(--lav-light)"><h2 style="font-size:17px;margin-bottom:6px">Laporan hasil belajar</h2><p class="muted" style="font-size:15px;margin-bottom:12px">Lihat nilai Latihan dan Ulas di setiap pelajaran, lalu cetak atau simpan sebagai PDF.</p><a class="btn btn-small btn-flat" href="#laporan">Buka laporan</a></section><section class="card" style="background:var(--lav-light)"><h2 style="font-size:17px;margin-bottom:6px">Data saya</h2><p class="muted" style="font-size:15px;margin-bottom:12px">Unduh cadangan kemajuan belajarmu, atau buka mode uji.</p><a class="btn btn-small btn-flat" href="#data">Buka Data saya</a></section></aside></div></main>' + FOOT;
  }

  /* ---------- blok isi pelajaran ---------- */
  function sayX(text) {
    const t = String(text).replace(/…/g, '').trim();
    return '<button type="button" class="say nodot" data-act="sayx" data-text="' + esc(text) + '" aria-label="Dengarkan: ' + esc(t) + '">' + ICON.sound(18) + '</button>';
  }
  function spellX(word) {
    return '<button type="button" class="say nodot" data-act="spellx" data-w="' + esc(word) + '" aria-label="Dengarkan ejaan">' + ICON.sound(18) + '</button>';
  }
  const attrFind = (name, val) => Array.prototype.find.call(document.querySelectorAll('[' + name + ']'), (e) => e.getAttribute(name) === val);

  /* ---------- kuis mini (di dalam halaman belajar) ---------- */
  const MQ = {};
  function mqHTML(key, def) {
    MQ[key] = def;
    const st = P.mq[key] || {};
    const n = def.items.length;
    const done = def.items.filter((_, i) => st[i] !== undefined).length;
    const right = def.items.filter((_, i) => st[i] === 0).length;
    const k = esc(key);
    const body = def.items.map((it, qi) => {
      const picked = st[qi];
      const answered = picked !== undefined;
      const order = shuffledIdx(it.options.length, key + ':' + qi, false);
      const longOpt = it.options.some((o) => String(o).length > 18);
      const opts = order.map((oi, pos) => {
        let cls = 'opt'; let tag = '';
        if (answered) {
          if (oi === 0) { cls += ' right'; tag = '<span class="tag">' + ICON.check(16) + 'Benar</span>'; }
          else if (oi === picked) { cls += ' wrong'; tag = '<span class="tag">' + ICON.x(16) + 'Belum tepat</span>'; }
          else cls += ' dim';
        }
        return '<button type="button" class="' + cls + '" data-act="mq" data-k="' + k + '" data-q="' + qi + '" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="opt-t"><i class="opt-l" aria-hidden="true">' + String.fromCharCode(65 + pos) + '</i><span>' + esc(it.options[oi]) + '</span></span>' + tag + '</button>';
      }).join('');
      const fb = answered ? '<p class="mq-why ' + (picked === 0 ? 'right' : 'wrong') + '" role="status"><strong>' + (picked === 0 ? 'Tepat!' : 'Belum tepat.') + '</strong> ' + rich(it.why) + '</p>' : '';
      return '<div class="mq-q"><p class="mq-qt"><span>' + (qi + 1) + '. ' + esc(it.q) + '</span>' + (it.say ? sayX(it.say) : (it.spell ? spellX(it.spell) : '')) + '</p><div class="opts mq-opts n' + it.options.length + (longOpt ? ' long' : '') + '" role="group" aria-label="Pilihan jawaban">' + opts + '</div>' + fb + '</div>';
    }).join('');
    const perfect = right === n;
    const end = done === n
      ? '<div class="mq-done' + (perfect ? ' all' : '') + '"><span><strong>' + (perfect ? 'Sempurna! ' + n + ' dari ' + n + ' benar.' : 'Skor: ' + right + ' dari ' + n + '.') + '</strong>' + (perfect ? '' : ' Baca lagi bagian di atas, lalu coba lagi.') + '</span>' +
        (perfect ? '' : '<button type="button" class="btn" data-act="mqReset" data-k="' + k + '">Coba lagi</button>') + '</div>'
      : '';
    return '<div class="mq" data-mq="' + k + '"><div class="mq-head"><span class="mq-badge">Kuis mini</span><span class="mq-title">' + esc(def.title || 'Cek pemahamanmu') + '</span><span class="mq-score" aria-label="Terjawab ' + done + ' dari ' + n + '">' + done + '/' + n + '</span></div>' + body + end + '</div>';
  }
  function refreshMq(k) {
    const el = attrFind('data-mq', k);
    if (el && MQ[k]) el.outerHTML = mqHTML(k, MQ[k]);
  }

  /* ---------- tabel + kartu hafalan ---------- */
  const CARDS = {};
  function cardState(key) { return (P.cards[key] = P.cards[key] || { mode: 'list', i: 0, flip: false, rev: false, only: false, order: null }); }
  function knownSet(key) { const pr = prog(P.id); pr.cards = pr.cards || {}; return (pr.cards[key] = pr.cards[key] || []); }
  function deckOf(key, n) {
    const st = cardState(key); const kn = knownSet(key);
    const base = st.order && st.order.length === n ? st.order : Array.from({ length: n }, (_, i) => i);
    return st.only ? base.filter((i) => kn.indexOf(i) < 0) : base;
  }
  /* animasi kecil (tampak dari atas) untuk kata arah di kartu hafalan: mobil atau orang bergerak */
  const MV = { navy: '#0F2747', acc: '#1D5FD6', road: '#CFD3E6', route: '#2F77EA', sun: '#4585ED', mint: '#DDF6EF' };
  function mvCar(brake) {
    const bl = brake ? ' class="mv-brake" style="animation-duration:' + brake + 's"' : '';
    return '<rect x="-16" y="-9" width="32" height="18" rx="6" fill="' + MV.acc + '" stroke="' + MV.navy + '" stroke-width="2"/>' +
      '<rect x="-8" y="-6" width="10" height="12" rx="2" fill="#3066C4"/>' +
      '<rect x="2" y="-6" width="7" height="12" rx="2" fill="' + MV.mint + '" stroke="' + MV.navy + '" stroke-width="1"/>' +
      '<rect x="13" y="-7.5" width="3.5" height="4.5" rx="1" fill="' + MV.sun + '"/><rect x="13" y="3" width="3.5" height="4.5" rx="1" fill="' + MV.sun + '"/>' +
      '<rect x="-17" y="-7.5" width="3.5" height="4.5" rx="1" fill="#FF3B30"' + (brake ? bl : ' opacity=".55"') + '/><rect x="-17" y="3" width="3.5" height="4.5" rx="1" fill="#FF3B30"' + (brake ? bl : ' opacity=".55"') + '/>';
  }
  function mvPerson() {
    return '<ellipse cx="0" cy="0" rx="4.5" ry="9" fill="' + MV.route + '" stroke="' + MV.navy + '" stroke-width="2"/><circle cx="1" cy="0" r="4.6" fill="#BFD8FF" stroke="' + MV.navy + '" stroke-width="2"/>';
  }
  /* gerak mengikuti jalur: keyframes CSS dihitung dari bentuk jalur (posisi + arah hadap), berhenti sebentar di ujung supaya ulangan tidak meloncat */
  const MV_KF = {};
  function mvKeyframes(name, d, move) {
    if (MV_KF[name]) return;
    let holder = document.getElementById('mv-hold');
    if (!holder) { holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); holder.id = 'mv-hold'; holder.setAttribute('width', '0'); holder.setAttribute('height', '0'); holder.setAttribute('aria-hidden', 'true'); holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(holder); }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); holder.appendChild(path);
    const L = path.getTotalLength(), N = 32, pts = [];
    for (let i = 0; i <= N; i++) { const q = path.getPointAtLength(L * i / N); pts.push([q.x, q.y]); }
    holder.removeChild(path);
    let prev = null; const fr = [];
    for (let i = 0; i <= N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      if (prev !== null) { while (ang - prev > 180) ang -= 360; while (ang - prev < -180) ang += 360; }
      prev = ang;
      fr.push(((i / N) * move * 100).toFixed(2) + '%{transform:translate(' + pts[i][0].toFixed(1) + 'px,' + pts[i][1].toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg)}');
    }
    const last = fr[fr.length - 1].replace(/^[\d.]+%/, '100%');
    let st = document.getElementById('mv-kf');
    if (!st) { st = document.createElement('style'); st.id = 'mv-kf'; document.head.appendChild(st); }
    st.appendChild(document.createTextNode('@keyframes mv-' + name + '{' + fr.join('') + last + '}'));
    MV_KF[name] = true;
  }
  function mvMover(inner, path, still, dur, move, name) {
    move = move || 0.78;
    mvKeyframes(name, path, move);
    return '<g class="mv" style="transform:translate(' + still[0] + 'px,' + still[1] + 'px) rotate(' + still[2] + 'deg);animation:mv-' + name + ' ' + dur + 's linear infinite">' + inner + '</g>';
  }
  function mvRoute(d, head) {
    return '<path d="' + d + '" fill="none" stroke="' + MV.route + '" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/><polygon points="' + head + '" fill="' + MV.route + '"/>';
  }
  function mvOct(cx, cy, r) {
    const pts = []; for (let i = 0; i < 8; i++) { const a = (22.5 + 45 * i) * Math.PI / 180; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return '<line x1="' + cx + '" y1="' + (cy + r) + '" x2="' + cx + '" y2="' + (cy + r + 16) + '" stroke="' + MV.navy + '" stroke-width="3"/><polygon points="' + pts.join(' ') + '" fill="#E5322D" stroke="' + MV.navy + '" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 3.2) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" font-family="Poppins,Arial,sans-serif">STOP</text>';
  }
  const MV_SCENES = {
    'turn right': () => '<path d="M100 30h40v110h-40z M100 30h140v40H100z" fill="' + MV.road + '"/>' + mvRoute('M120 132V82Q120 50 152 50H208', '206,41 224,50 206,59') + mvMover(mvCar(), 'M120 160V82Q120 50 152 50H262', [120, 96, -90], 4.2, 0, 'right'),
    'turn left': () => '<g transform="translate(240 0) scale(-1 1)"><path d="M100 30h40v110h-40z M100 30h140v40H100z" fill="' + MV.road + '"/>' + mvRoute('M120 132V82Q120 50 152 50H208', '206,41 224,50 206,59') + mvMover(mvCar(), 'M120 160V82Q120 50 152 50H262', [120, 96, -90], 4.2, 0, 'right') + '</g>',
    'turn back': () => '<path d="M90 140V44a30 30 0 0 1 60 0V140z" fill="' + MV.road + '"/><path d="M120 76V140" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 7"/>' + mvRoute('M105 132V62a15 15 0 0 1 30 0V110', '126,106 135,124 144,106') + mvMover(mvCar(), 'M105 165V62a15 15 0 0 1 30 0V165', [105, 100, -90], 4.6, 0, 'back'),
    'go straight': () => '<path d="M100 0h40v140h-40z M0 50h240v40H0z" fill="' + MV.road + '"/>' + mvRoute('M120 128V28', '111,30 120,10 129,30') + mvMover(mvCar(), 'M120 165V-25', [120, 108, -90], 3.6, 0, 'straight'),
    'stop': () => '<path d="M100 0h40v140h-40z" fill="' + MV.road + '"/><rect x="100" y="62" width="40" height="5" fill="#fff"/>' + mvOct(168, 44, 14) + mvMover(mvCar(4), 'M120 165V92', [120, 92, -90], 4, 0.5, 'stop'),
    'pass': () => '<path d="M100 0h40v140h-40z" fill="' + MV.road + '"/><rect x="156" y="46" width="52" height="44" rx="6" fill="' + MV.sun + '" stroke="' + MV.navy + '" stroke-width="2"/><rect x="176" y="66" width="12" height="24" fill="#fff" stroke="' + MV.navy + '" stroke-width="2"/><rect x="162" y="54" width="10" height="8" fill="' + MV.mint + '" stroke="' + MV.navy + '" stroke-width="1.5"/><rect x="192" y="54" width="10" height="8" fill="' + MV.mint + '" stroke="' + MV.navy + '" stroke-width="1.5"/>' + mvRoute('M120 128V28', '111,30 120,10 129,30') + mvMover(mvCar(), 'M120 165V-25', [120, 108, -90], 3.8, 0, 'pass'),
    'cross': () => '<path d="M0 40h240v60H0z" fill="' + MV.road + '"/>' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<rect x="98" y="' + (44 + i * 8.6) + '" width="44" height="4.6" fill="#fff"/>').join('') +
      '<g transform="translate(46 80)">' + mvCar() + '</g>' + mvRoute('M120 14V112', '111,108 120,128 129,108') + mvMover(mvPerson(), 'M120 -12V152', [120, 70, 90], 4.4, 0, 'cross')
  };
  /* kata posisi: gedung sasaran (kuning) berdenyut, gedung acuan berwarna ungu muda */
  function mvB(x, y, w, h, kind) {
    const f = kind === 't' ? MV.sun : '#E1EDFF';
    return '<g' + (kind === 'f' ? ' opacity=".45"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + f + '" stroke="' + MV.navy + '" stroke-width="2"/>' +
      '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="8" height="6" fill="' + MV.mint + '" stroke="' + MV.navy + '" stroke-width="1"/><rect x="' + (x + w - 16) + '" y="' + (y + 8) + '" width="8" height="6" fill="' + MV.mint + '" stroke="' + MV.navy + '" stroke-width="1"/>' +
      (kind === 't' ? '<rect class="mv-pulse" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="none" stroke="' + MV.route + '" stroke-width="3"/>' : '') + '</g>';
  }
  const mvRoadH = '<rect x="0" y="104" width="240" height="36" fill="' + MV.road + '"/>';
  const mvCarH = () => mvMover(mvCar(), 'M-30 122H270', [40, 122, 0], 5, 0.85, 'roadh');
  Object.assign(MV_SCENES, {
    'left side': () => '<path d="M100 0h40v140h-40z" fill="' + MV.road + '"/>' + mvB(40, 40, 44, 44, 't') + mvB(160, 62, 44, 44, 'r') + mvMover(mvCar(), 'M120 165V-25', [120, 108, -90], 3.6, 0, 'straight'),
    'right side': () => '<g transform="translate(240 0) scale(-1 1)"><path d="M100 0h40v140h-40z" fill="' + MV.road + '"/>' + mvB(40, 40, 44, 44, 't') + mvB(160, 62, 44, 44, 'r') + mvMover(mvCar(), 'M120 165V-25', [120, 108, -90], 3.6, 0, 'straight') + '</g>',
    'between': () => mvRoadH + mvB(20, 48, 52, 44, 'r') + mvB(94, 48, 52, 44, 't') + mvB(168, 48, 52, 44, 'r') + mvCarH(),
    'behind': () => mvRoadH + mvB(88, 52, 64, 40, 'r') + mvB(88, 6, 64, 40, 't') + mvCarH(),
    'in front of': () => mvRoadH + mvB(88, 6, 64, 40, 'r') + mvB(88, 52, 64, 40, 't') + mvCarH(),
    'beside': () => mvRoadH + mvB(48, 50, 56, 42, 'r') + mvB(112, 50, 56, 42, 't') + mvCarH(),
    'near': () => mvRoadH + mvB(24, 44, 52, 48, 'r') + mvB(100, 56, 44, 36, 't') + mvB(176, 14, 46, 38, 'f') + '<path d="M78 74H98" stroke="' + MV.route + '" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>' + mvCarH(),
    'in the corner': () => '<path d="M0 62h240v38H0z M100 0h40v140h-40z" fill="' + MV.road + '"/>' + mvB(148, 14, 62, 38, 't') + mvB(30, 14, 62, 38, 'f') + mvMover(mvCar(), 'M-30 81H270', [40, 81, 0], 5, 0.85, 'roadc'),
    'opposite': () => '<path d="M0 56h240v36H0z" fill="' + MV.road + '"/>' + mvB(88, 8, 64, 40, 'r') + mvB(88, 100, 64, 36, 't') + '<path d="M120 60V88" stroke="' + MV.route + '" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/><polygon points="113,61 120,50 127,61" fill="' + MV.route + '"/><polygon points="113,87 120,98 127,87" fill="' + MV.route + '"/>' + mvMover(mvCar(), 'M-30 74H270', [40, 74, 0], 5, 0.85, 'roadm'),
    'until': () => '<path d="M100 0h40v140h-40z" fill="' + MV.road + '"/>' + mvB(84, 4, 72, 34, 't') + '<path d="M120 132V70" stroke="' + MV.route + '" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>' + mvMover(mvCar(4), 'M120 165V64', [120, 64, -90], 4, 0.5, 'stop-far')
  });
  function sceneFn(en) {
    const k = String(en || '').trim().toLowerCase();
    return MV_SCENES[k] || (window.VOCAB_ART && window.VOCAB_ART[k]) || null;
  }
  function moveScene(en) {
    const f = sceneFn(en);
    return f ? '<span class="fc-anim" aria-hidden="true"><svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" focusable="false">' + f() + '</svg></span>' : '';
  }
  function cardsHTML(b, key, st) {
    const n = b.rows.length;
    const kn = knownSet(key);
    const known = kn.filter((i) => i < n).length;
    const d = deckOf(key, n);
    const pct = Math.round((known / n) * 100);
    const k = esc(key);
    const head = '<div class="fc-top"><span>Hafal <b>' + known + '</b> dari ' + n + '</span><span class="mini" aria-hidden="true"><span style="width:' + pct + '%"></span></span></div>' +
      '<div class="fc-opts"><div class="fc-switch" role="group" aria-label="Arah kartu"><button type="button" data-act="fcDir" data-k="' + k + '" data-v="en" aria-pressed="' + (!st.rev) + '" aria-label="Tampilkan bahasa Inggris dulu">EN → ID</button><button type="button" data-act="fcDir" data-k="' + k + '" data-v="id" aria-pressed="' + (!!st.rev) + '" aria-label="Tampilkan bahasa Indonesia dulu">ID → EN</button></div>' +
      '<button type="button" class="chip-btn" data-act="fcShuffle" data-k="' + k + '">Acak urutan</button>' +
      '<button type="button" class="chip-btn" data-act="fcOnly" data-k="' + k + '" aria-pressed="' + (!!st.only) + '">Belum hafal saja</button></div>';
    if (!d.length) {
      return head + '<div class="fc-empty"><strong>Semua kartu sudah hafal. Hebat!</strong><p class="muted">Ulangi dari awal untuk menguji ingatanmu lagi, atau kembali ke daftar.</p><button type="button" class="btn btn-primary" data-act="fcReset" data-k="' + k + '">Ulangi dari awal</button></div>';
    }
    if (st.i >= d.length || st.i < 0) st.i = 0;
    const idx = d[st.i]; const row = b.rows[idx];
    const front = st.rev ? row[1] : row[0]; const back = st.rev ? row[0] : row[1];
    const shown = st.flip ? back : front;
    const showsEn = st.rev ? st.flip : !st.flip;
    const isKnown = kn.indexOf(idx) >= 0;
    const card = '<div class="fc-stage"><button type="button" class="fc-card' + (st.flip ? ' flip' : '') + (isKnown ? ' known' : '') + (sceneFn(row[0]) ? ' has-anim' : '') + '" data-act="fcFlip" data-k="' + k + '" aria-label="Kartu: ' + esc(shown) + '. Tekan untuk membalik.">' +
      moveScene(row[0]) + '<small class="fc-cap">' + (showsEn ? 'English' : 'Artinya') + '</small><span class="fc-word">' + esc(shown) + '</span><small class="fc-hint">' + (st.flip ? (showsEn ? 'Ucapkan kata ini dengan keras' : 'Cocokkan dengan tebakanmu') : 'Tebak dulu, lalu tekan kartu untuk melihat jawabannya') + '</small></button>' +
      '<span class="fc-say">' + sayX(row[0]) + '</span>' + (isKnown ? '<span class="fc-known">' + ICON.check(14) + ' hafal</span>' : '') + '</div>';
    const nav = '<div class="fc-nav"><button type="button" class="btn" data-act="fcPrev" data-k="' + k + '" aria-label="Kartu sebelumnya">' + ICON.back(18) + '</button><span class="fc-pos">Kartu ' + (st.i + 1) + ' dari ' + d.length + '</span><button type="button" class="btn" data-act="fcNext" data-k="' + k + '" aria-label="Kartu berikutnya">' + ICON.next(18) + '</button></div>';
    const judge = st.flip
      ? '<div class="fc-judge"><button type="button" class="btn" data-act="fcKnow" data-k="' + k + '" data-v="0">Belum hafal</button><button type="button" class="btn btn-primary" data-act="fcKnow" data-k="' + k + '" data-v="1">Sudah hafal</button></div>'
      : '<div class="fc-judge"><button type="button" class="btn btn-primary" data-act="fcFlip" data-k="' + k + '">Balik kartu</button></div>';
    return head + card + nav + judge;
  }
  /* tabel dua gaya (British dan American) dengan bendera di kepala kolom, sejajar dengan isi */
  function duoTable(b) {
    const say = b.say || [];
    const head = b.head.map((h, i) => b.flags[i] ? '<span class="thflag"><i>' + FLAG[b.flags[i]] + '</i><b>' + esc(h) + '</b></span>' : '<span>' + esc(h) + '</span>').join('');
    const rows = b.rows.map((r) => '<div class="duo-row">' + r.map((c, i) => say.indexOf(i) >= 0
      ? '<div class="duo-cell">' + sayBtn(plain(c), 'inline') + '<span>' + rich(c) + '</span></div>'
      : '<div class="duo-time">' + rich(c) + '</div>').join('') + '</div>').join('');
    return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="duo" role="table"><div class="duo-head" role="row">' + head + '</div>' + rows + '</div></section>';
  }
  function duoNote(b) {
    return '<section class="card stack duo-note-wrap">' + (b.title ? '<h3 style="font-size:20px">' + esc(b.title) + '</h3>' : '') + '<div class="duo-note">' +
      b.cols.map((c) => '<div class="duo-col ' + esc(c.tone || '') + '"><div class="duo-col-head"><i>' + FLAG[c.flag] + '</i><span><b>' + esc(c.label) + '</b><small>' + rich(c.sub) + '</small></span></div><ul>' +
        c.points.map((p) => '<li>' + rich(p) + '</li>').join('') + '</ul></div>').join('') + '</div></section>';
  }
  /* daftar kosakata bergambar: satu kartu per kata, gambar bergerak, ketuk untuk mendengar */
  function tilesHTML(b) {
    return '<p class="muted vt-hint">Ketuk gambar untuk mendengar ucapannya.</p><div class="vt-grid">' + b.rows.map((r) => {
      const w = plain(r[0]); const f = sceneFn(w);
      const art = f ? '<button type="button" class="vt-art" data-act="say" data-text="' + esc(w) + '" aria-label="Dengarkan: ' + esc(w) + '"><svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + f() + '</svg><span class="vt-spk" aria-hidden="true">' + ICON.sound(16) + '</span></button>' : '';
      return '<div class="vt">' + art + '<div class="vt-info"><span class="vt-en">' + rich(r[0]) + '</span><span class="vt-mean">' + rich(r[1]) + '</span></div></div>';
    }).join('') + '</div>';
  }
  function tableSection(b, key) {
    const say = b.say || [];
    const stack = b.head.length >= 3;
    const st = b.cards ? cardState(key) : null;
    if (b.cards) CARDS[key] = b;
    const k = esc(key);
    const sw = b.cards ? '<div class="fc-switch" role="group" aria-label="Cara belajar"><button type="button" data-act="fcMode" data-k="' + k + '" data-v="list" aria-pressed="' + (st.mode === 'list') + '">Daftar</button><button type="button" data-act="fcMode" data-k="' + k + '" data-v="card" aria-pressed="' + (st.mode === 'card') + '">Kartu hafalan</button></div>' : '';
    let inner;
    if (b.cards && st.mode === 'card') inner = cardsHTML(b, key, st);
    else if (b.pics) inner = tilesHTML(b);
    else {
      inner = '<div class="tbl-wrap' + (stack ? ' stack-wrap' : '') + '"><table class="tbl' + (stack ? ' stack' : '') + '"><thead><tr>' +
        b.head.map((h) => '<th scope="col">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
        b.rows.map((r) => '<tr>' + r.map((c, i) => '<td data-label="' + esc(b.head[i]) + '"' + (say.indexOf(i) < 0 && /^artinya$/i.test(b.head[i]) ? ' class="mean"' : '') + '>' + (say.indexOf(i) >= 0 ? '<span class="cellsay">' + sayBtn(plain(c), 'inline') + '<span>' + rich(c) + '</span></span>' : rich(c)) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>';
    }
    return '<section class="card stack" data-cardsec="' + k + '"><div class="sec-row"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + sw + '</div>' + inner + '</section>';
  }
  function refreshCardSec(k) {
    const el = attrFind('data-cardsec', k);
    if (el && CARDS[k]) { el.outerHTML = tableSection(CARDS[k], k); }
  }
  function cardAct(act, k, v) {
    const b = CARDS[k]; if (!b) return;
    const st = cardState(k); const n = b.rows.length;
    const d = deckOf(k, n);
    if (act === 'fcMode') { st.mode = v === 'card' ? 'card' : 'list'; st.i = 0; st.flip = false; }
    else if (act === 'fcFlip') { st.flip = !st.flip; }
    else if (act === 'fcPrev') { st.i = d.length ? (st.i - 1 + d.length) % d.length : 0; st.flip = false; }
    else if (act === 'fcNext') { st.i = d.length ? (st.i + 1) % d.length : 0; st.flip = false; }
    else if (act === 'fcDir') { st.rev = v === 'id'; st.flip = false; }
    else if (act === 'fcShuffle') { const o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; } st.order = o; st.i = 0; st.flip = false; }
    else if (act === 'fcOnly') { st.only = !st.only; st.i = 0; st.flip = false; }
    else if (act === 'fcReset') { prog(P.id).cards[k] = []; save(); st.only = false; st.i = 0; st.flip = false; }
    else if (act === 'fcKnow') {
      const idx = d[st.i]; const kn = knownSet(k);
      const at = kn.indexOf(idx);
      if (v === '1' && at < 0) kn.push(idx);
      if (v !== '1' && at >= 0) kn.splice(at, 1);
      save();
      const d2 = deckOf(k, n);
      st.i = st.only ? (d2.length ? Math.min(st.i, d2.length - 1) : 0) : (d2.length ? (st.i + 1) % d2.length : 0);
      st.flip = false;
      if (v === '1') sfx(true);
    }
    refreshCardSec(k);
  }

  /* ---------- tombol sembunyikan arti ---------- */
  function refreshStudyUI() {
    const bar = $('#study-bar');
    document.body.classList.toggle('hide-id', !!DB.hideId);
    if (!bar) return;
    const has = document.querySelector('#main .phr .id, #main .ent-head .id, #main .dlg-line .id, #main .bub .id, #main .qa small.id, #main td.mean, #main .vt-mean');
    if (!has) { bar.hidden = true; bar.innerHTML = ''; return; }
    const on = !!DB.hideId;
    bar.hidden = false;
    bar.innerHTML = '<button type="button" class="study-btn' + (on ? ' on' : '') + '" data-act="toggleHide" aria-pressed="' + on + '"><span class="study-ico" aria-hidden="true">' + (on ? ICON.eyeoff(22) : ICON.eye(22)) + '</span><span class="study-t"><strong>' + (on ? 'Arti sedang disembunyikan' : 'Sembunyikan arti') + '</strong><small>' + (on ? 'Tebak dulu, lalu tekan sebuah baris untuk mengintip artinya. Tekan di sini untuk menampilkan semuanya.' : 'Tutup terjemahan Indonesia supaya kamu bisa menebak dulu. Bagus untuk menghafal.') + '</small></span></button>';
  }

  /* ---------- tebak dulu, lalu buka jawaban (satu per satu) ---------- */
  const RVS = {};
  function rvState(k) { return (P.rv[k] = P.rv[k] || { open: {} }); }
  function miniClock(h, m) {
    const ah = (h % 12) * 30 + m * 0.5; const am = m * 6; let t = '';
    for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; t += '<line x1="' + (50 + 37 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - 37 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 42 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 42 * Math.cos(a)).toFixed(1) + '" stroke="' + (i % 3 === 0 ? '#0F2747' : '#899FC4') + '" stroke-width="' + (i % 3 === 0 ? 3 : 2) + '" stroke-linecap="round"/>'; }
    return '<svg viewBox="0 0 100 100" class="rv-clock" aria-hidden="true"><defs><radialGradient id="mclkf" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFF4FC"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="47" fill="url(#mclkf)" stroke="#0F2747" stroke-width="3"/>' + t +
      '<polygon points="48,54 52,54 51,26 49,26" fill="#0F2747" stroke="#0F2747" stroke-width="2" stroke-linejoin="round" transform="rotate(' + ah + ' 50 50)"/>' +
      '<polygon points="49,56 51,56 50.6,14 49.4,14" fill="#1D5FD6" stroke="#1D5FD6" stroke-width="1.6" stroke-linejoin="round" transform="rotate(' + am + ' 50 50)"/>' +
      '<circle cx="50" cy="50" r="4.2" fill="#FFFFFF" stroke="#0F2747" stroke-width="2"/><circle cx="50" cy="50" r="1.6" fill="#1D5FD6"/></svg>';
  }
  function flipEx(it, x) {
    if (!it.flip) return '';
    const tm = /(\d{1,2})\.(\d{2})/.exec(x[2] || x[1]);
    if (!tm) return '';
    const extra = (/\((.*?)\)/.exec(x[1]) || [])[1] || (x[2] ? x[1] : '');
    return '<li class="flip"><div class="flip-q">' + miniClock(Number(tm[1]), Number(tm[2])) + '<b class="flip-time">' + tm[0] + '</b></div>' +
      '<div class="flip-a">' + sayBtn(plain(x[0]), 'inline') + '<div><span class="en2">' + rich(x[0]) + '</span>' + (extra ? '<span class="fx">' + rich(extra) + '</span>' : '') + '</div></div></li>';
  }
  function revealHTML(b, key) {
    RVS[key] = b; const st = rvState(key); const k = esc(key);
    const n = b.items.length; const openN = b.items.filter((_, i) => st.open[i]).length;
    const rows = b.items.map((it, i) => {
      if (b.spell) {
        const w = Array.isArray(it) ? it[0] : it; const hint = Array.isArray(it) ? it[1] : '';
        const open = !!st.open[i];
        const L = String(w).toUpperCase().split('').filter((c) => LETTER_SOUND[c]);
        return '<li class="rv-item' + (open ? ' open' : '') + '">' +
          '<div class="rv-q"><div class="rv-front"><b>' + esc(w) + '</b><small>' + esc(b.ask || 'Coba eja dengan suara pelan.') + '</small></div></div>' +
          '<div class="rv-a">' + (open ? '<div class="rv-ans"><button type="button" class="say inline" data-act="spell" data-w="' + esc(w) + '" aria-label="Dengarkan ejaan ' + esc(w) + '">' + ICON.sound(18) + '</button><div class="rv-spell"><span class="rv-letters">' + L.join(' - ') + '</span>' + ipaSpan(w, 'rv-en') + '</div></div>' + (hint ? '<p class="rv-hint">' + rich(hint) + '</p>' : '') :
            '<span class="rv-ph" aria-hidden="true">? ? ?</span><span class="rv-ph-t">Tebak dulu, ucapkan huruf demi huruf.</span><span class="sr-only">Jawaban disembunyikan.</span>') + '</div>' +
          '<button type="button" class="rv-btn' + (open ? ' on' : '') + '" data-act="rvToggle" data-k="' + k + '" data-i="' + i + '" aria-expanded="' + open + '">' + (open ? ICON.eyeoff(18) + '<span>Sembunyikan</span>' : ICON.eye(18) + '<span>Lihat ejaan</span>') + '</button></li>';
      }
      const open = !!st.open[i]; const tm = /^(\d{1,2})[.:](\d{2})$/.exec(it[0]);
      const say = it[1].replace(/\s*\(.*?\)\s*/g, ' ').trim();
      return '<li class="rv-item' + (open ? ' open' : '') + '">' +
        '<div class="rv-q">' + (tm ? miniClock(Number(tm[1]), Number(tm[2])) : '') + '<div class="rv-front"><b>' + esc(it[0]) + '</b><small>' + esc(b.ask || 'Bagaimana cara membacanya?') + '</small></div></div>' +
        '<div class="rv-a">' + (open ? '<div class="rv-ans">' + sayBtn(say, 'inline') + '<span class="rv-en">' + esc(it[1]) + '</span></div>' + (it[2] ? '<p class="rv-hint">' + esc(it[2]) + '</p>' : '') :
          '<span class="rv-ph" aria-hidden="true">? ? ?</span><span class="rv-ph-t">Tebak dulu, ucapkan dengan suara pelan.</span>' + '<span class="sr-only">Jawaban disembunyikan.</span>') + '</div>' +
        '<button type="button" class="rv-btn' + (open ? ' on' : '') + '" data-act="rvToggle" data-k="' + k + '" data-i="' + i + '" aria-expanded="' + open + '">' + (open ? ICON.eyeoff(18) + '<span>Sembunyikan</span>' : ICON.eye(18) + '<span>Lihat jawaban</span>') + '</button></li>';
    }).join('');
    return '<section class="card stack rv-sec" data-rv="' + k + '"><div class="sec-row"><h3 style="font-size:20px">' + esc(b.title) + '</h3><span class="rv-count">Dibuka ' + openN + ' dari ' + n + '</span></div>' +
      (b.lead ? '<p class="muted">' + b.lead + '</p>' : '') +
      '<ul class="rv-list">' + rows + '</ul>' +
      '<div class="rv-tools"><button type="button" class="chip-btn" data-act="rvAll" data-k="' + k + '" data-v="open">Buka semua ' + (b.spell ? 'ejaan' : 'jawaban') + '</button><button type="button" class="chip-btn" data-act="rvAll" data-k="' + k + '" data-v="close">Tutup semua</button></div></section>';
  }
  function refreshReveal(k) {
    const el = attrFind('data-rv', k);
    if (el && RVS[k]) { el.outerHTML = revealHTML(RVS[k], k); applyHeard(); }
  }
  function revealAct(act, k, v, i) {
    const b = RVS[k]; if (!b) return;
    const st = rvState(k);
    if (act === 'rvToggle') { st.open[i] = !st.open[i]; }
    else { b.items.forEach((_, j) => { st.open[j] = v === 'open'; }); }
    refreshReveal(k);
  }

  /* ---------- blok "Penjelasan dulu" ---------- */
  function videoHTML(b) {
    return '<section class="card stack vid-card"><h3 class="vid-title"><span class="vid-ico" aria-hidden="true">▶</span>' + esc(b.title) + '</h3>' +
      '<div class="vid-wrap"><video class="lesson-video" controls preload="metadata" playsinline data-src="' + esc(b.src) + '" poster="' + esc(b.poster || '') + '" aria-label="' + esc(b.title) + '"><source src="' + esc(b.src) + '" type="video/mp4">Browser ini belum bisa memutar video.</video></div>' +
      (b.text ? '<p class="vid-note">' + esc(b.text) + '</p>' : '') + '</section>';
  }
  function roleKeyHTML(b) {
    const rows = [['s', 'Subject', 'pelaku, atau yang sedang dibicarakan'], ['v', 'Verb / Auxiliary verb', 'kata kerja dan kata bantu (' + esc(b.aux || 'do, does, is') + ')'], ['o', 'Object', 'yang dikenai pekerjaan'], ['a', 'Adverb', 'keterangan: kapan, di mana, atau seberapa sering'], ['j', 'Adjective', 'kata sifat']];
    return '<section class="card stack rk-sec"><h3 style="font-size:20px">' + esc(b.title || 'Kunci warna kalimat') + '</h3><ul class="rk-list">' +
      rows.map((r) => '<li class="rk-' + r[0] + '"><span class="rk-name r-' + r[0] + '">' + r[1] + '</span><span class="rk-mean">' + r[2] + '</span></li>').join('') + '</ul>' +
      (b.example ? '<p class="rk-ex">' + rich(b.example) + '</p>' : '') + (b.note ? '<p class="rk-note">' + rich(b.note) + '</p>' : '') + '</section>';
  }
  function keyHTML(b) {
    return '<div class="key-box"><span class="key-label">' + esc(b.label || 'Inti materi') + '</span><p>' + rich(b.text) + '</p></div>';
  }
  function formulaHTML(b) {
    const legend = '<p class="fm-legend"><span class="fm-chip s">Subject</span><span class="fm-chip v">Verb / Auxiliary</span><span class="fm-chip x">' + esc(b.end || 'Akhiran s / es') + '</span></p>';
    const rows = (b.rows || []).map((r) => '<div class="fm-row"><span class="fm-label">' + esc(r.label) + '</span><div class="fm-line">' +
      r.parts.map((q, i) => (i ? '<span class="fm-plus" aria-hidden="true">+</span>' : '') + '<span class="fm-chip ' + q[1] + '">' + rich(q[0]) + '</span>').join('') + '</div>' +
      (r.ex ? '<div class="fm-ex">' + sayBtn(plain(r.ex)) + '<span>' + rich(r.ex) + '</span></div>' : '') + '</div>').join('');
    return '<section class="card stack fm-sec"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + legend + rows + '</section>';
  }
  function fmlChips(t) {
    const parts = String(t).split(' + ');
    const KIND = { S: 's', V: 'v', A: 'adv', J: 'adj', O: 'obj', e: 'x' };
    const out = [];
    let q = '';
    for (let i = 0; i < parts.length; i++) {
      let x = parts[i].trim();
      if (i === parts.length - 1 && /\?$/.test(x)) { q = '?'; x = x.slice(0, -1); }
      const m = /^\{\{([SVOAJe])\|([^{}]+)\}\}$/.exec(x);
      if (!m) return '';
      out.push('<span class="fm-chip ' + KIND[m[1]] + '">' + esc(m[2]) + '</span>');
    }
    return '<div class="ent-fml"><b class="fm-label">Rumus</b><div class="fm-line">' + out.join('<span class="fm-plus" aria-hidden="true">+</span>') + (q ? '<span class="fm-plus" aria-hidden="true">?</span>' : '') + '</div></div>';
  }
  function spellHTML(rules) {
    return '<div class="sp-grid">' + rules.map((r) => '<div class="sp tone-' + r.tone + '"><div class="sp-badge">' + esc(r.badge) + '</div><div class="sp-body"><b class="sp-title">' + esc(r.title) + '</b>' +
      (r.tags ? '<span class="sp-tags">' + r.tags.map((t) => '<span class="sp-tag">' + esc(t) + '</span>').join('') + '</span>' : '') +
      (r.hint ? '<span class="sp-hint">' + rich(r.hint) + '</span>' : '') +
      '<span class="sp-words">' + r.words.map((w) => '<span class="sp-w"><i>' + (w[3] ? esc(w[0].slice(0, -w[3].length)) + '<s>' + esc(w[3]) + '</s>' : esc(w[0])) + '</i><em aria-hidden="true">→</em><span class="sp-res">' + esc(w[1]) + '<u>' + esc(w[2]) + '</u></span></span>').join('') + '</span></div></div>').join('') + '</div>';
  }
  function svCards(b) {
    const cards = b.rows.map((r) => {
      const plus = /\{\{e\|/.test(r[1]);
      return '<div class="sv' + (plus ? ' plus' : '') + '"><div class="sv-top"><span class="fm-chip s">' + rich(r[0]) + '</span><span class="fm-plus" aria-hidden="true">→</span><span class="fm-chip v">' + rich(r[1]) + '</span></div>' +
        '<div class="fm-ex">' + sayBtn(plain(r[2])) + '<span>' + rich(r[2]) + '</span></div></div>';
    }).join('');
    return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="sv-grid">' + cards + '</div></section>';
  }
  function wordChips(b) {
    return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="tw-grid">' +
      b.rows.map((r) => '<div class="tw">' + sayBtn(plain(r[0]), 'inline') + '<div><span class="fm-chip adv">' + rich(r[0]) + '</span><span class="tw-id">' + esc(r[1]) + '</span></div></div>').join('') + '</div></section>';
  }
  function explainHTML(b) {
    const pts = (b.points || []).map((x) => '<div class="xp' + (x.tone ? ' tone-' + x.tone : '') + '"><span class="xp-ico" aria-hidden="true">' + x.icon + '</span><b>' + esc(x.title) + '</b><p>' + rich(x.text) + '</p>' +
      (x.ex ? '<div class="xp-ex"><span>' + rich(x.ex) + '</span></div>' : '') + '</div>').join('');
    return '<section class="card stack xp-sec"><div class="xp-top"><span class="xp-badge">Penjelasan dulu</span><h3>' + esc(b.title) + '</h3></div>' +
      (b.lead ? '<p class="xp-lead">' + b.lead + '</p>' : '') +
      '<div class="xp-grid' + (b.flow ? ' flow' : '') + ' n' + (b.points || []).length + '">' + pts + '</div>' +
      (b.note ? '<p class="xp-note">' + b.note + '</p>' : '') + '</section>';
  }

  /* ---------- generator jam (analog + digital) ---------- */
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty' };
  const numWord = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const h12 = (h) => (h % 12) || 12;
  const minWord = (n) => numWord(n) + (n % 5 === 0 ? '' : (n === 1 ? ' minute' : ' minutes'));
  function readBritish(h, m) {
    const H = numWord(h12(h)); const N = numWord(h12(h + 1));
    if (m === 0) return { t: H + " o'clock", why: 'Menit 00 berarti jam tepat, jadi cukup sebut jamnya lalu o\'clock.' };
    if (m === 15) return { t: 'a quarter past ' + H, why: 'Menit 15 = a quarter (seperempat) lewat jam ' + h12(h) + '. Bisa juga fifteen past ' + H + '.' };
    if (m === 30) return { t: 'half past ' + H, why: 'Menit 30 = half (setengah) lewat jam ' + h12(h) + '.' };
    if (m === 45) return { t: 'a quarter to ' + N, why: 'Menit 45 = tinggal 15 menit menuju jam ' + h12(h + 1) + ', yaitu a quarter to. Bisa juga fifteen to ' + N + '.' };
    if (m < 30) return { t: minWord(m) + ' past ' + H, why: 'Menit ' + m + ' ada di 1–30, jadi pakai past: sebut menitnya dulu, lalu past, lalu jam ' + h12(h) + '.' };
    const r = 60 - m;
    return { t: minWord(r) + ' to ' + N, why: 'Menit ' + m + ' lebih dari 30, jadi pakai to. Sisa 60 − ' + m + ' = ' + r + ' menit menuju jam ' + h12(h + 1) + '.' };
  }
  function readAmerican(h, m) {
    const H = numWord(h12(h));
    if (m === 0) return { t: H + " o'clock", why: 'Menit 00: sebut jam lalu o\'clock.' };
    if (m < 10) return { t: H + ' oh ' + numWord(m), why: 'Jam dulu, lalu menit. Menit di bawah 10 dibaca dengan oh di depannya.' };
    return { t: H + ' ' + numWord(m), why: 'Jam dulu, lalu menit, dibaca seperti angka biasa.' };
  }
  function dayPart(h) { return h < 4 ? 'dini hari' : h >= 4 && h < 11 ? 'pagi' : h >= 11 && h < 15 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam'; }
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  function clockState(key, b) {
    return (P.clock[key] = P.clock[key] || { h: 14, m: 10, fmt: '12', step: 5, face: 'num', tebak: true, reveal: false, full: false, ah: null, am: null });
  }
  const targetAngles = (st) => ({ ah: (st.h % 12) * 30 + st.m * 0.5, am: st.m * 6 });
  function nearest(cur, target) { const d = ((target - (((cur % 360) + 360) % 360) + 540) % 360) - 180; return cur + d; }
  function analogSVG(face, ah, am) {
    let t = '';
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 * Math.PI) / 180; const big = i % 5 === 0;
      const r1 = big ? 122 : 128; const r2 = 134;
      t += '<line x1="' + (150 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (150 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (150 + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (150 - r2 * Math.cos(a)).toFixed(1) + '" stroke="' + (big ? '#0F2747' : '#B4C3DC') + '" stroke-width="' + (big ? 3 : 1.2) + '" stroke-linecap="round"/>';
    }
    let nums = '';
    for (let n = 1; n <= 12; n++) {
      const a = (n * 30 * Math.PI) / 180; const main = n % 3 === 0;
      nums += '<text x="' + (150 + 101 * Math.sin(a)).toFixed(1) + '" y="' + (150 - 101 * Math.cos(a)).toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-family="Poppins,Segoe UI,sans-serif" font-weight="' + (main ? 700 : 500) + '" font-size="' + (face === 'roman' ? 16 : 23) + '" stroke="#F5F9FF" stroke-width="5" stroke-linejoin="round" paint-order="stroke" fill="' + (main ? '#0F2747' : '#4A4E78') + '">' + (face === 'roman' ? ROMAN[n % 12] : n) + '</text>';
    }
    return '<svg viewBox="0 0 300 300" class="clk-svg" aria-hidden="true"><defs><radialGradient id="clkf" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFF4FC"/></radialGradient></defs>' +
      '<circle cx="150" cy="150" r="146" fill="#FFFFFF" stroke="#0F2747" stroke-width="3"/><circle cx="150" cy="150" r="139" fill="url(#clkf)" stroke="#DFE7F5" stroke-width="2"/>' + t +
      '<g class="hand hh" style="transform:rotate(' + ah + 'deg)"><polygon points="145,162 155,162 153,88 147,88" fill="#0F2747" stroke="#0F2747" stroke-width="3" stroke-linejoin="round"/></g>' +
      '<g class="hand hm" style="transform:rotate(' + am + 'deg)"><polygon points="147,168 153,168 151.6,42 148.4,42" fill="#1D5FD6" stroke="#1D5FD6" stroke-width="2.5" stroke-linejoin="round"/></g>' + nums +
      '<circle cx="150" cy="150" r="9" fill="#FFFFFF" stroke="#0F2747" stroke-width="3"/><circle cx="150" cy="150" r="3.5" fill="#1D5FD6"/></svg>';
  }
  function clockReading(st, k) {
    const br = readBritish(st.h, st.m); const am = readAmerican(st.h, st.m);
    if (st.tebak && !st.reveal) {
      return '<div class="clk-read"><p class="clk-guess"><b>Mode tebak</b>Lihat jamnya, lalu coba ucapkan dalam bahasa Inggris. Setelah itu tekan tombol di bawah untuk mengecek.</p><button type="button" class="btn btn-primary" data-act="clkReveal" data-k="' + k + '">Lihat jawaban</button></div>';
    }
    const row = (cls, tag, r) => '<div class="clk-row ' + cls + '"><span class="clk-tag">' + tag + '</span><b>' + esc(cap(r.t)) + '</b>' + sayX("It's " + r.t + '.') + '</div><p class="clk-why">' + esc(r.why) + '</p>';
    return '<div class="clk-read" aria-live="polite">' + row('brit', 'British', br) + row('amer', 'American', am) + '<p class="clk-meta">Waktu: <strong>' + dayPart(st.h) + '</strong> (' + (st.h < 12 ? 'a.m.' : 'p.m.') + ')</p></div>';
  }
  function clockHTML(b, key, st, angles) {
    const k = esc(key);
    const digital = st.fmt === '24' ? pad2(st.h) + ':' + pad2(st.m) : h12(st.h) + ':' + pad2(st.m);
    const ampm = st.fmt === '24' ? '' : '<span class="clk-ampm">' + (st.h < 12 ? 'AM' : 'PM') + '</span>';
    const chip = (act, v, label, on) => '<button type="button" class="chip-btn" data-act="' + act + '" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + on + '">' + label + '</button>';
    const steps = [['1', '1 menit'], ['5', '5 menit'], ['15', '15 menit'], ['30', '30 menit'], ['60', 'Jam tepat']];
    return '<section class="card stack clk-sec' + (st.full ? ' clk-full' : '') + '" data-clock="' + k + '">' +
      '<div class="sec-row"><h3 style="font-size:20px">' + esc(b.title) + '</h3><button type="button" class="chip-btn" data-act="clkFull" data-k="' + k + '">' + (st.full ? 'Tutup layar penuh' : 'Layar penuh') + '</button></div>' +
      (b.lead ? '<p class="muted">' + b.lead + '</p>' : '') +
      '<div class="clk-main"><button type="button" class="clk-face" data-act="clkNew" data-k="' + k + '" role="img" aria-label="Jam analog menunjukkan ' + digital + '. Tekan untuk jam acak berikutnya.">' + analogSVG(st.face, angles.ah, angles.am) + '</button>' +
      '<div class="clk-side"><button type="button" class="clk-digital" data-act="clkNew" data-k="' + k + '" aria-label="Jam digital ' + digital + '. Tekan untuk jam acak berikutnya."><span class="clk-time">' + digital.replace(':', '<i class="clk-colon">:</i>') + '</span>' + ampm + '</button>' + clockReading(st, k) + '</div></div>' +
      '<div class="clk-actions"><button type="button" class="btn btn-primary clk-new" data-act="clkNew" data-k="' + k + '">Jam acak</button>' +
      '<div class="clk-nudge" role="group" aria-label="Geser waktu"><button type="button" class="chip-btn" data-act="clkStep" data-k="' + k + '" data-v="-60">− 1 jam</button><button type="button" class="chip-btn" data-act="clkStep" data-k="' + k + '" data-v="-5">− 5 mnt</button><button type="button" class="chip-btn" data-act="clkStep" data-k="' + k + '" data-v="5">+ 5 mnt</button><button type="button" class="chip-btn" data-act="clkStep" data-k="' + k + '" data-v="60">+ 1 jam</button></div></div>' +
      '<details class="clk-set"' + (st.setOpen ? ' open' : '') + '><summary>Pengaturan jam</summary><div class="clk-opts">' +
      '<div class="clk-og"><span class="aset-l">Interval menit acak</span><div class="clk-chips">' + steps.map((x) => chip('clkStepSet', x[0], x[1], String(st.step) === x[0])).join('') + '</div></div>' +
      '<div class="clk-og"><span class="aset-l">Format jam digital</span><div class="clk-chips">' + chip('clkFmt', '12', '12 jam (AM/PM)', st.fmt === '12') + chip('clkFmt', '24', '24 jam', st.fmt === '24') + '</div></div>' +
      '<div class="clk-og"><span class="aset-l">Angka di jam analog</span><div class="clk-chips">' + chip('clkFace', 'num', 'Angka biasa', st.face === 'num') + chip('clkFace', 'roman', 'Angka Romawi', st.face === 'roman') + '</div></div>' +
      '<div class="clk-og"><span class="aset-l">Mode tebak</span><div class="clk-chips">' + chip('clkTebak', '1', st.tebak ? 'Aktif: jawaban disembunyikan' : 'Mati: jawaban langsung tampil', st.tebak) + '</div></div>' +
      '</div></details></section>';
  }
  function clockSection(b, key) {
    CLOCKS[key] = b;
    const st = clockState(key, b);
    const tg = targetAngles(st);
    if (st.ah === null) { st.ah = tg.ah; st.am = tg.am; }
    return clockHTML(b, key, st, { ah: st.ah, am: st.am });
  }
  const CLOCKS = {};
  function refreshClock(k) {
    const b = CLOCKS[k]; const root = attrFind('data-clock', k);
    if (!b || !root) return;
    const st = clockState(k, b);
    const tg = targetAngles(st);
    const from = { ah: st.ah, am: st.am };
    const to = { ah: nearest(st.ah, tg.ah), am: nearest(st.am, tg.am) };
    const wasOpen = root.querySelector('details.clk-set'); st.setOpen = !!(wasOpen && wasOpen.open);
    root.outerHTML = clockHTML(b, k, st, from);
    st.ah = to.ah; st.am = to.am;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const r = attrFind('data-clock', k); if (!r) return;
      const hh = r.querySelector('.hh'); const hm = r.querySelector('.hm');
      if (hh) hh.style.transform = 'rotate(' + to.ah + 'deg)';
      if (hm) hm.style.transform = 'rotate(' + to.am + 'deg)';
    }));
  }
  function clockAct(act, k, v) {
    const b = CLOCKS[k]; if (!b) return;
    const st = clockState(k, b);
    if (act === 'clkNew') {
      const step = st.step; const per = step >= 60 ? 1 : Math.floor(60 / step);
      let h; let m; let guard = 0;
      do { h = Math.floor(Math.random() * 24); m = (step >= 60 ? 0 : Math.floor(Math.random() * per) * step); guard++; } while (h === st.h && m === st.m && guard < 20);
      st.h = h; st.m = m; st.reveal = false;
    } else if (act === 'clkStep') {
      let total = st.h * 60 + st.m + Number(v);
      total = ((total % 1440) + 1440) % 1440;
      st.h = Math.floor(total / 60); st.m = total % 60; st.reveal = false;
    } else if (act === 'clkStepSet') { st.step = Number(v); }
    else if (act === 'clkFmt') { st.fmt = v === '24' ? '24' : '12'; }
    else if (act === 'clkFace') { st.face = v === 'roman' ? 'roman' : 'num'; }
    else if (act === 'clkTebak') { st.tebak = !st.tebak; st.reveal = false; }
    else if (act === 'clkReveal') { st.reveal = true; }
    else if (act === 'clkFull') { st.full = !st.full; document.body.classList.toggle('clk-lock', st.full); }
    refreshClock(k);
  }

  /* Pembicara pertama di kiri, lawan bicaranya di kanan. Satu pembicara saja (monolog) tetap di kanan. */
  function dlgSide(d, who) {
    const order = [];
    d.lines.forEach((ln) => { if (order.indexOf(ln[0]) < 0) order.push(ln[0]); });
    return order.length > 1 && order[0] === who ? 'l' : 'r';
  }
  function chatScenes(scenes) {
    return scenes.map((sc) => '<div class="chat"><p class="chat-title">' + esc(sc.title) + '</p>' + sc.msgs.map((m, mi) => {
      const right = m.side === 'r';
      return '<div class="bub-row ' + (right ? 'r' : 'l') + '" style="animation-delay:' + Math.min(mi * 0.06, 0.5) + 's"><span class="bub-av ' + (right ? 'r' : 'l') + '" aria-hidden="true">' + esc(m.who.charAt(0)) + '</span><div class="bub ' + (right ? 'r' : 'l') + '">' + (m.tag ? '<span class="bub-tag">' + esc(m.tag) + '</span>' : '') + '<span class="bub-who">' + esc(m.who) + '</span><div class="bub-main"><span class="bub-en">' + rich(m.en) + '</span>' + sayBtn(plain(m.en), 'inline') + '</div>' + (m.id ? '<small class="id">' + rich(m.id) + '</small>' : '') + '</div></div>';
    }).join('') + '</div>').join('');
  }
  function blocks(list, kp) {
    return list.map((b, bi) => {
      const bkey = kp + ':' + bi;
      if (b.t === 'text' && b.g) return '<div class="intro-g"><span class="xp-badge">Yuk mulai</span><p>' + b.html + '</p></div>';
      if (b.t === 'text') return '<p>' + b.html + '</p>';
      if (b.t === 'note') return '<div class="note">' + b.html + '</div>';
      if (b.t === 'phrases') {
        const pg = b.g && /^([A-Z])\.\s*(.+)$/.exec(b.title);
        if (pg) {
          return '<section class="card stack ph-g tone-' + b.g + '"><div class="ph-head"><span class="ph-letter">' + pg[1] + '</span><h3>' + esc(pg[2]) + '</h3></div><ul class="phr">' +
            b.items.map((it) => '<li>' + sayBtn(plain(it[0])) + '<div><span class="en">' + rich(it[0]) + '</span><span class="id">' + esc(it[1]) + '</span></div></li>').join('') + '</ul></section>';
        }
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><ul class="phr">' +
          b.items.map((it) => '<li>' + sayBtn(plain(it[0])) + '<div><span class="en">' + rich(it[0]) + '</span><span class="id">' + esc(it[1]) + '</span></div></li>').join('') + '</ul></section>';
      }
      if (b.t === 'table' && b.g) return svCards(b);
      if (b.t === 'table' && b.adv) return wordChips(b);
      if (b.t === 'table' && b.flags) return duoTable(b);
      if (b.t === 'duonote') return duoNote(b);
      if (b.t === 'table') return tableSection(b, bkey);
      if (b.t === 'miniquiz') return mqHTML(bkey, b);
      if (b.t === 'explain') return explainHTML(b);
      if (b.t === 'key') return keyHTML(b);
      if (b.t === 'video') return videoHTML(b);
      if (b.t === 'rolekey') return roleKeyHTML(b);
      if (b.t === 'formula') return formulaHTML(b);
      if (b.t === 'reveal') return revealHTML(b, bkey);
      if (b.t === 'clock') return clockSection(b, bkey);
      if (b.t === 'figure') return '<figure class="card stack fig"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="fig-box">' + b.svg + '</div>' + (b.caption ? '<figcaption class="muted">' + b.caption + '</figcaption>' : '') + '</figure>';
      if (b.t === 'qa') {
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + (b.hint ? '<p class="muted" style="font-size:15px">' + esc(b.hint) + '</p>' : '') +
          b.groups.map((g, gi) => '<details class="qa-group"' + (gi === 0 ? ' open' : '') + '><summary><span>' + esc(g.title) + '</span><small>' + g.items.length + ' pertanyaan</small></summary>' +
            g.items.map((it) => '<div class="qa"><div class="qa-q">' + sayBtn(it[0]) + '<div><span class="qa-tag">Tanya</span><b>' + esc(it[0]) + '</b><small class="id">' + esc(it[2]) + '</small></div></div>' +
              '<div class="qa-a">' + sayBtn(plain(it[1])) + '<div><span class="qa-tag">Jawab</span><b>' + rich(it[1]) + '</b></div></div></div>').join('') + (g.quiz ? mqHTML(bkey + ':g' + gi, g.quiz) : '') + '</details>').join('') + '</section>';
      }
      if (b.t === 'compare') {
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="cmp">' +
          b.cols.map((c) => '<div class="cmp-col ' + esc(c.tone) + '"><div class="cmp-head"><span class="cmp-badge">' + esc(c.label) + '</span><span class="muted" style="font-size:14px">' + esc(c.sub) + '</span></div>' +
            '<p class="cmp-sub">Dipakai saat</p><ul class="cmp-when">' + c.when.map((w) => '<li>' + esc(w) + '</li>').join('') + '</ul>' +
            (c.groups || []).map((g) => '<p class="cmp-sub">' + esc(g.title) + '</p><ul class="phr">' +
              g.items.map((it) => '<li>' + sayBtn(it[0]) + '<div><span class="en">' + esc(it[0]) + '</span><span class="id">' + esc(it[1]) + '</span></div></li>').join('') + '</ul>').join('') +
            (c.dialog ? chatScenes([{ title: c.dialog.title, msgs: c.dialog.lines.map((ln) => ({ who: ln[0] === 'A' ? 'Rina' : 'Budi', side: ln[0] === 'A' ? 'l' : 'r', en: ln[1], id: ln[2] })) }]) : '') +
            '</div>').join('') + '</div></section>';
      }
      if (b.t === 'entries') {
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + b.items.map((it) => {
          const gnum = b.g && it.title && /^(\d+)\.\s*(.+)$/.exec(it.title);
          const head = it.title
            ? (gnum ? '<div class="ent-head g"><span class="ent-num">' + gnum[1] + '</span><div><span class="en">' + esc(gnum[2]) + '</span><span class="sub">' + rich(it.id) + '</span></div></div>' : '<div class="ent-head"><div><span class="en">' + esc(it.title) + '</span><span class="sub">' + rich(it.id) + '</span></div></div>')
            : '<div class="ent-head">' + sayBtn(it.en) + '<div><span class="en">' + esc(it.en) + '</span><span class="id">' + esc(it.id) + '</span></div></div>';
          const rows = it.spell ? [] : (it.rows || [['Dipakai saat', it.when], ['Jawaban', it.reply]]);
          return '<div class="ent' + (gnum ? ' g' + gnum[1] : '') + '">' + head + (it.spell ? spellHTML(it.spell) : '') + rows.map((r) => gnum && r[0] === 'Rumus' && fmlChips(r[1]) ? fmlChips(r[1]) : gnum && r[0] === 'Penjelasan' ? '<div class="ent-tip"><span class="ent-tip-ico" aria-hidden="true">💡</span><p>' + rich(r[1]) + '</p></div>' : r[0] === 'Rumus' ? '<p class="ent-row formula"><b>Rumus</b><span class="fml">' + String(r[1]).split('  |  ').map(rich).join('<br>') + '</span></p>' : '<p class="ent-row"><b>' + esc(r[0]) + '</b>' + rich(r[1]) + '</p>').join('') +
            '<p class="ent-row"><b>' + (it.flip ? 'Tebak dulu' : 'Contoh kalimat') + '</b>' + (it.flip ? '<span class="flip-hint">Lihat jamnya, ucapkan dalam bahasa Inggris, lalu ketuk baris atau tombol suara untuk mengecek.</span>' : '') + '</p><ul class="ent-ex">' + it.ex.map((x) => flipEx(it, x) || '<li>' + sayBtn(plain(x[0]), 'inline') + '<div><span class="en2">' + rich(x[0]) + '</span><span class="id">' + rich(x[1]) + '</span></div></li>').join('') + '</ul></div>';
        }).join('') + '</section>';
      }
      if (b.t === 'chat') {
        return '<section class="card stack chat-sec"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + (b.lead ? '<p class="muted">' + b.lead + '</p>' : '') +
          chatScenes(b.scenes) + (b.note ? '<p class="xp-note">' + b.note + '</p>' : '') + '</section>';
      }
      if (b.t === 'dialogs') {
        const NM = { A: 'Rina', B: 'Budi', T: 'Teacher', S: 'Student' };
        return '<section class="card stack chat-sec"><h3 style="font-size:20px">' + esc(b.title) + '</h3><p class="muted">Baca seperti membaca chat. Tekan ikon suara untuk mendengar tiap kalimat.</p>' +
          chatScenes(b.items.map((d) => ({ title: d.title, msgs: d.lines.map((ln) => ({ who: NM[ln[0]] || ln[0], side: dlgSide(d, ln[0]), en: ln[1], id: ln[2] })) }))) + '</section>';
      }
      if (b.t === 'fix') {
        const side = !!b.side;
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3>' + (b.hint ? '<p class="muted" style="font-size:15px">' + esc(b.hint) + '</p>' : '') +
          b.items.map((it) => {
            if (!side) {
              return '<div class="fix"><div class="fix-bad"><span class="fix-ico" aria-hidden="true">' + ICON.x(16) + '</span><span><span class="sr-only">Salah: </span><s>' + rich(it[0]) + '</s></span></div>' +
                '<div class="fix-good">' + sayBtn(plain(it[1])) + '<span><span class="sr-only">Benar: </span><b>' + rich(it[1]) + '</b></span></div>' +
                '<p class="fix-why">' + rich(it[2]) + '</p></div>';
            }
            const tm = /^(\d{1,2})[.:](\d{2})$/.exec(it[3] || '');
            return '<div class="fix fix-side">' +
              (tm ? '<div class="fix-time" aria-label="Pukul ' + esc(it[3]) + '">' + miniClock(Number(tm[1]), Number(tm[2])) + '<b class="fix-digital">' + esc(it[3]) + '</b></div>' : '') +
              '<div class="fix-pair">' +
              '<div class="fix-bad"><div class="fix-tag"><span class="fix-ico" aria-hidden="true">' + ICON.x(14) + '</span><span>Salah</span></div><s>' + rich(it[0]) + '</s></div>' +
              '<div class="fix-good"><div class="fix-tag"><span>Benar</span>' + sayBtn(plain(it[1])) + '</div><b>' + rich(it[1]) + '</b></div></div>' +
              '<p class="fix-why">' + rich(it[2]) + '</p></div>';
          }).join('') + '</section>';
      }
      if (b.t === 'chips') {
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="chips">' +
          b.items.map((it) => {
            const ip = it[2] ? ipaOf(it[2]) : '';
            return '<button type="button" class="letter" data-act="letter" data-l="' + esc(it[0]) + '" aria-label="Huruf ' + esc(it[0]) + ', dibaca ' + esc(it[1]) + (ip ? ', simbol bunyi ' + esc(ip) : '') + '">' + esc(it[0]) + '<small>' + esc(it[1]) + '</small>' +
              (it[2] ? '<span class="ipa" data-ipa="' + esc(JSON.stringify(it[2])) + '">' + esc(ip) + '</span>' : '') + '</button>';
          }).join('') + '</div>' + (b.note ? '<p class="ipa-note">' + rich(b.note) + '</p>' : '') + '</section>';
      }
      if (b.t === 'wordlist') {
        return '<section class="card stack"><h3 style="font-size:20px">' + esc(b.title) + '</h3><div class="words">' +
          b.items.map((w) => '<span class="word"><button type="button" class="say" data-act="spell" data-w="' + esc(w) + '" aria-label="Dengarkan ejaan ' + esc(w) + '">' + ICON.sound(16) + '</button>' + esc(w) + '</span>').join('') + '</div></section>';
      }
      return '';
    }).join('');
  }

  /* ---------- halaman pelajaran ---------- */
  let P = null; // keadaan latihan yang sedang dibuka
  function resetP(id, key) {
    P = { enter: true, id: id, key: key, exIdx: 0, status: null, picked: null, value: '', placed: [], results: [], states: {}, mq: {}, cards: {}, clock: {}, rv: {}, fs: {}, summary: false, complete: false };
  }
  function lockedView(lesson, why) {
    const title = 'isinya masih rahasia';
    if (why === 'login' && lesson.access === 'premium') {
      return header(['pelajaran']) + '<main id="main" class="page narrow"><div class="card card-shadow stack lock-card"><span class="chip chip-yellow">' + ICON.lock(14) + 'Premium</span><h1 id="main-title" tabindex="-1" style="font-size:26px">' + unitOf(lesson) + ' ' + lesson.no + ': ' + esc(title) + '</h1>' +
        '<p>Pelajaran ini bagian dari course premium. Harga: <strong>' + PLACEHOLDER_PRICE + '</strong> sekali bayar.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#beli">Beli course</a><a class="btn" href="#beranda">Kembali</a></div></div></main>' + FOOT;
    }
    if (why === 'login') {
      return header(['pelajaran']) + '<main id="main" class="page narrow"><div class="card card-shadow stack lock-card"><h1 id="main-title" tabindex="-1" style="font-size:26px">' + unitOf(lesson) + ' ' + lesson.no + ': ' + esc(title) + '</h1>' +
        '<p>Pelajaran ini gratis, tapi butuh akun supaya kemajuanmu tersimpan.</p><div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#masuk-' + lesson.id + '">Buat akun gratis</a><a class="btn" href="#beranda">Kembali</a></div></div></main>' + FOOT;
    }
    return header(['pelajaran']) + '<main id="main" class="page narrow"><div class="card card-shadow stack lock-card"><span class="chip chip-yellow">' + ICON.lock(14) + 'Premium</span>' +
      '<h1 id="main-title" tabindex="-1" style="font-size:26px">' + unitOf(lesson) + ' ' + lesson.no + ': ' + esc(title) + '</h1>' +
      '<p>Pelajaran ini bagian dari course premium. Harga: <strong>' + PLACEHOLDER_PRICE + '</strong> sekali bayar.</p>' +
      '<div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#beli">Beli course</a><a class="btn" href="' + courseOf(lesson).hash + '">Kembali ke daftar pelajaran</a></div>' +
      '<p class="notice">Hanya untuk pengujian di komputer ini: kamu bisa membuka semua pelajaran premium lewat <a href="#data" style="text-decoration:underline">Data saya</a>.</p></div></main>' + FOOT;
  }

  /* soal isian beruntun: beberapa kalimat dalam satu halaman, dijawab dari atas ke bawah */
  function fsState(i) { return P.fs[i] || (P.fs[i] = { v: [], st: [], first: [] }); }
  function fsSync() {
    const fs = fsState(P.exIdx);
    document.querySelectorAll('.fs-input').forEach((inp) => { fs.v[Number(inp.getAttribute('data-i'))] = inp.value; });
  }
  /* soal listening: tombol putar, putar pelan, dan pilihan aksen */
  const SLOW_RATE = 0.5;
  function listenRow(word) {
    const w = esc(word);
    return '<div class="q-listen"><button type="button" class="listen-btn" data-act="spellx" data-w="' + w + '" aria-label="Putar ejaan">' + ICON.sound(22) + '<span>Putar ejaan</span></button>' +
      '<button type="button" class="listen-btn slow" data-act="spellslow" data-w="' + w + '" aria-label="Putar ejaan lebih pelan"><span aria-hidden="true">🐢</span><span>Pelan</span></button></div>';
  }
  function accentToggle() {
    const acc = accentKey();
    return '<div class="acc-row" role="group" aria-label="Pilih aksen suara"><span class="acc-lbl">Aksen suara:</span>' +
      Object.keys(ACCENTS).map((k) => '<button type="button" class="acc-btn" data-act="qAccent" data-v="' + k + '" aria-pressed="' + (k === acc ? 'true' : 'false') + '"><span class="acc-flag" aria-hidden="true">' + FLAG[k] + '</span>' + (k === 'us' ? 'Amerika' : 'British') + '</button>').join('') + '</div>';
  }
  function listenWhy(word) {
    const L = String(word).toUpperCase().split('').filter((c) => LETTER_SOUND[c]);
    return 'Kata <strong>' + esc(String(word).toLowerCase()) + '</strong>: ' + L.join(' - ') + ', dibaca ' + ipaSpan(word) + '.';
  }
  function qLabel(n, part) {
    return '<p class="q-label"><span class="q-no">Soal ' + (P.exIdx + 1) + ' dari ' + n + '</span>' + (part ? '<span class="q-sep"> · </span><span class="q-part">' + esc(part) + '</span>' : '') + '</p>';
  }
  /* ---------- tampilan soal yang hidup: maskot, jalur kemajuan, konfeti ---------- */
  function qMascot(mood, size) {
    const N = '#0F2747';
    let eyes; let mouth; let extra = '';
    if (mood === 'happy') {
      eyes = '<path d="M30 47q7-11 14 0M56 47q7-11 14 0" fill="none" stroke="' + N + '" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M38 59q12 24 24 0z" fill="' + N + '" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/><path d="M43 69q7 6 14 0" fill="#2F77EA"/>';
      extra = '<g class="m-sp"><path class="s1" d="M10 24l2.4 5.6 5.6 2.4-5.6 2.4L10 40l-2.4-5.6L2 32l5.6-2.4z" fill="#74A4F1" stroke="' + N + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path class="s2" d="M90 40l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#3B7BEA" stroke="' + N + '" stroke-width="1.6" stroke-linejoin="round"/></g>';
    } else if (mood === 'oops') {
      eyes = '<g class="m-eyes"><ellipse cx="37" cy="48" rx="8" ry="9" fill="#fff" stroke="' + N + '" stroke-width="2.5"/><ellipse cx="63" cy="48" rx="8" ry="9" fill="#fff" stroke="' + N + '" stroke-width="2.5"/><circle cx="37" cy="52" r="4" fill="' + N + '"/><circle cx="63" cy="52" r="4" fill="' + N + '"/></g>' +
        '<path d="M28 41l15-6M72 41l-15-6" stroke="' + N + '" stroke-width="3.5" stroke-linecap="round"/>';
      mouth = '<path d="M41 71q4.5-5 9 0t9 0" fill="none" stroke="' + N + '" stroke-width="3.5" stroke-linecap="round"/>';
      extra = '<path class="m-drop" d="M84 36q-7 10 0 14q7-4 0-14z" fill="#7DD3FC" stroke="' + N + '" stroke-width="2.2" stroke-linejoin="round"/>';
    } else {
      eyes = '<g class="m-eyes"><ellipse cx="37" cy="48" rx="8" ry="9" fill="#fff" stroke="' + N + '" stroke-width="2.5"/><ellipse cx="63" cy="48" rx="8" ry="9" fill="#fff" stroke="' + N + '" stroke-width="2.5"/><circle class="m-pup" cx="40" cy="45" r="4" fill="' + N + '"/><circle class="m-pup" cx="66" cy="45" r="4" fill="' + N + '"/></g>';
      mouth = '<path d="M42 66q8 6 16 0" fill="none" stroke="' + N + '" stroke-width="3.5" stroke-linecap="round"/>';
      extra = '<g class="m-q"><circle cx="86" cy="22" r="11" fill="#fff" stroke="' + N + '" stroke-width="2.5"/><text x="86" y="27.5" text-anchor="middle" font-family="Poppins,Segoe UI,sans-serif" font-weight="800" font-size="15" fill="' + N + '">?</text></g>';
    }
    return '<svg viewBox="0 0 100 100" width="' + (size || 92) + '" height="' + (size || 92) + '" focusable="false" aria-hidden="true">' +
      '<ellipse cx="36" cy="93" rx="10" ry="5" fill="#1767E8" stroke="' + N + '" stroke-width="3"/><ellipse cx="64" cy="93" rx="10" ry="5" fill="#1767E8" stroke="' + N + '" stroke-width="3"/>' +
      '<g class="m-body"><ellipse class="m-arm l" cx="15" cy="64" rx="7" ry="11" fill="#1767E8" stroke="' + N + '" stroke-width="3"/><ellipse class="m-arm r" cx="85" cy="64" rx="7" ry="11" fill="#1767E8" stroke="' + N + '" stroke-width="3"/>' +
      '<ellipse cx="50" cy="60" rx="35" ry="32" fill="#4585ED" stroke="' + N + '" stroke-width="3.5"/><path d="M23 50q4-14 18-19" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="4.5" stroke-linecap="round"/>' +
      '<circle cx="27" cy="62" r="5.5" fill="#FF9E8A" opacity=".65"/><circle cx="73" cy="62" r="5.5" fill="#FF9E8A" opacity=".65"/>' + eyes + mouth +
      '<g class="m-cap"><path d="M20 27L50 13l30 14-30 13z" fill="#3B7BEA" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/><path d="M80 27v13" stroke="#4585ED" stroke-width="3.2" stroke-linecap="round"/><circle cx="80" cy="42" r="3" fill="#4585ED" stroke="' + N + '" stroke-width="1.6"/></g></g>' +
      extra + '</svg>';
  }
  const QSAY = {
    think: ['Ayo, pilih!', 'Pikir dulu ya', 'Kamu pasti bisa!', 'Santai saja', 'Baca pelan-pelan'],
    right: ['Keren!', 'Mantap!', 'Pintar!', 'Hebat!', 'Yeay!'],
    wrong: ['Semangat!', 'Hampir!', 'Tidak apa-apa', 'Coba lagi nanti', 'Terus belajar!']
  };
  function qHead(mood, k, inner) {
    const m = mood === 'right' ? 'happy' : (mood === 'wrong' ? 'oops' : 'think');
    const say = QSAY[mood] || QSAY.think;
    return '<div class="qx-head"><div class="qx-mas m-' + m + '" aria-hidden="true">' + qMascot(m) + '<span class="qx-say">' + esc(say[k % say.length]) + '</span></div><div class="qx-bubble">' + inner + '</div></div>';
  }
  function qDeco() { return '<div class="qx-deco" aria-hidden="true"><i class="d1"></i><i class="d2"></i><i class="d3"></i><i class="d4"></i><i class="d5"></i></div>'; }
  function qTop(n) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const r = P.results[i];
      d += '<i class="' + [i === P.exIdx ? 'now' : '', r === true ? 'done' : '', r === false ? 'miss' : ''].join(' ').replace(/\s+/g, ' ').trim() + '"></i>';
    }
    const okN = P.results.filter(Boolean).length;
    let streak = 0;
    for (let k = (P.results[P.exIdx] !== undefined ? P.exIdx : P.exIdx - 1); k >= 0 && P.results[k] === true; k--) streak++;
    return '<div class="qx-top"><div class="qx-track" aria-hidden="true">' + d + '</div><div class="qx-chips"><span class="qx-chip star"><span aria-hidden="true">⭐</span>' + okN + ' benar</span>' +
      (streak >= 2 ? '<span class="qx-chip fire"><span aria-hidden="true">🔥</span>' + streak + ' beruntun</span>' : '') + '</div></div>';
  }
  /* semburan konfeti: dibuat di atas halaman supaya selalu terlihat, lalu dihapus sendiri */
  function burst(el, n) {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
      const y = r ? Math.min(Math.max(r.top + r.height / 2, 90), window.innerHeight - 90) : window.innerHeight * 0.35;
      const box = document.createElement('div');
      box.className = 'qx-burst'; box.setAttribute('aria-hidden', 'true');
      box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(y) + 'px';
      const cols = ['#2F77EA', '#4585ED', '#19B394', '#3B7BEA', '#74A4F1', '#4FC3F7'];
      let h = '';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.35; const dist = 70 + ((i * 37) % 120);
        h += '<i style="--x:' + Math.round(Math.cos(a) * dist) + 'px;--y:' + Math.round(Math.sin(a) * dist - 40) + 'px;--g:' + (80 + ((i * 13) % 90)) + 'px;--r:' + (((i * 83) % 720) - 360) + 'deg;--c:' + cols[i % cols.length] + ';--dl:' + ((i % 5) * 28) + 'ms' + (i % 4 === 0 ? ';width:9px;height:9px;border-radius:50%' : '') + '"></i>';
      }
      box.innerHTML = h; document.body.appendChild(box);
      setTimeout(() => { if (box.parentNode) box.parentNode.removeChild(box); }, 2100);
    } catch (e) { /* efek tidak wajib */ }
  }
  function fillsetView(lesson, src, ex) {
    const n = lesson[src].length;
    const fs = fsState(P.exIdx);
    const enter = P.enter; P.enter = false;
    const total = ex.items.length;
    const answeredN = ex.items.filter((_, i) => fs.first[i] !== undefined).length;
    const allDone = answeredN === total;
    const items = ex.items.map((it, i) => {
      const st = fs.st[i] || '';
      const ro = st ? ' readonly' : '';
      const whyHtml = it.spell && !it.why ? listenWhy(it.spell) : rich(it.why);
      let tail = '';
      if (!st) tail = '<div><button type="button" class="btn" data-act="fsCheck" data-i="' + i + '">Periksa</button></div>';
      else if (st === 'right') tail = '<div class="feedback right" role="status"><h3>Tepat!</h3><p>' + whyHtml + '</p></div>';
      else tail = '<div class="feedback wrong" role="status"><h3>Belum tepat.</h3><p>Jawaban yang benar: <strong>' + esc((it.before ? it.before + ' ' : '') + it.answers[0] + (it.after ? ' ' + it.after : '')) + '</strong></p><p>' + whyHtml + '</p></div>';
      return '<li class="fs-item ' + st + '"><p class="fs-q"><span class="fs-n">' + (i + 1) + '</span>' + esc(it.q || 'Kata apa yang dieja?') + '</p>' + (it.spell ? listenRow(it.spell) : '') +
        '<div class="fill"><span>' + esc(it.before || '') + '</span><input class="fs-input" type="text" data-i="' + i + '" aria-label="Jawaban kalimat nomor ' + (i + 1) + '" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(fs.v[i] || '') + '"' + ro + '><span>' + esc(it.after || '') + '</span></div>' + tail + '</li>';
    }).join('');
    const lastQ = P.exIdx === n - 1;
    const nav = '<div class="ex-nav"><button type="button" class="btn" data-act="prevEx"' + (P.exIdx === 0 ? ' disabled' : '') + ' aria-label="Soal sebelumnya">' + ICON.back(18) + ' Kembali</button>' +
      '<button type="button" class="btn' + (allDone ? ' btn-primary' : '') + '" data-act="nextEx" aria-label="' + (lastQ ? 'Lihat hasil' : 'Soal berikutnya') + '">' + (lastQ ? 'Lihat hasil' : 'Lanjut') + ' ' + ICON.next(18) + '</button></div>';
    return '<section class="card card-shadow stack qx qx-fs ext' + (P.exIdx % 4) + (enter ? ' q-enter' : '') + '" aria-labelledby="qtext">' + qDeco() + qTop(n) +
      qHead(allDone ? 'right' : 'think', P.exIdx, qLabel(n, ex.part) + '<p id="qtext" class="q-text">' + esc(ex.q) + '</p>') +
      (ex.listen ? accentToggle() : '') + '<p class="fs-prog" aria-live="polite">Terjawab ' + answeredN + ' dari ' + total + (ex.listen ? ' kata' : ' kalimat') + '</p><ol class="fs-list">' + items + '</ol>' + nav + '</section>';
  }

  function exView(lesson, src) {
    const exs = lesson[src];
    const ex = exs[P.exIdx];
    if (ex.type === 'fillset') return fillsetView(lesson, src, ex);
    const n = exs.length;
    const seedBase = lesson.id + ':' + src + ':' + P.exIdx;
    let body = '';
    const answered = P.status !== null;
    const enter = P.enter; P.enter = false;
    const fx = P.fx; P.fx = null;

    if (ex.type === 'mc') {
      const order = shuffledIdx(ex.options.length, seedBase, false);
      const longOpt = ex.options.some((o) => String(o).length > 12);
      body ='<div class="opts mq-opts n' + ex.options.length + (longOpt ? ' long' : '') + '" role="group" aria-label="Pilihan jawaban">' + order.map((oi, pos) => {
        let cls = 'opt'; let tag = '';
        if (answered) {
          if (oi === ex.answer) { cls += ' right'; tag = '<span class="tag">' + ICON.check(16) + 'Jawaban yang benar</span>'; }
          else if (oi === P.picked) { cls += ' wrong'; tag = '<span class="tag">' + ICON.x(16) + 'Belum tepat</span>'; }
          else cls += ' dim';
        }
        return '<button type="button" class="' + cls + '" style="--i:' + pos + '" data-act="choose" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="opt-t"><i class="opt-l" aria-hidden="true">' + String.fromCharCode(65 + pos) + '</i><span>' + esc(ex.options[oi]) + '</span></span>' + tag + '</button>';
      }).join('') + '</div>';
    } else if (ex.type === 'fill') {
      body = '<div class="fill"><span>' + esc(ex.before || '') + '</span><label class="sr-only" for="fill-input">Jawabanmu</label><input id="fill-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(P.value) + '"' + (answered ? ' readonly' : '') + '><span>' + esc(ex.after || '') + '</span></div>' +
        (answered ? '' : '<div><button type="button" class="btn" data-act="check">Periksa</button></div>');
    } else if (ex.type === 'order') {
      const ord = shuffledIdx(ex.tokens.length, seedBase, true);
      const bank = ord.filter((ti) => P.placed.indexOf(ti) < 0);
      body = '<div><p class="q-label" style="margin-bottom:6px">Jawabanmu (tekan kata untuk mengeluarkannya)</p><div class="answer-zone" aria-live="polite">' +
        (P.placed.length ? P.placed.map((ti, pos) => '<button type="button" class="tok placed" data-act="unpick" data-pos="' + pos + '"' + (answered ? ' disabled' : '') + '>' + esc(ex.tokens[ti]) + '</button>').join('') : '<span class="muted" style="padding:0 8px">Tekan kata di bawah, sesuai urutan.</span>') +
        '</div></div><div><p class="q-label" style="margin-bottom:6px">Pilihan kata</p><div class="chips">' +
        bank.map((ti) => '<button type="button" class="tok" data-act="pick" data-t="' + ti + '"' + (answered ? ' disabled' : '') + '>' + esc(ex.tokens[ti]) + '</button>').join('') + '</div></div>' +
        (answered ? '' : '<div class="btn-row"><button type="button" class="btn" data-act="check">Periksa</button><button type="button" class="btn btn-flat" data-act="clear">Hapus semua</button></div>');
    }

    let fb = '';
    if (answered) {
      const right = P.status === 'right';
      let correctText = '';
      if (!right) {
        if (ex.type === 'mc') correctText = ex.options[ex.answer];
        else if (ex.type === 'fill') correctText = (ex.before ? ex.before + ' ' : '') + ex.answers[0] + (ex.after ? ' ' + ex.after : '');
        else correctText = ex.answer;
      }
      const last = P.exIdx === n - 1;
      fb = '<div id="feedback" tabindex="-1" class="feedback ' + (right ? 'right' : 'wrong') + '" role="status"><h3>' + (right ? 'Tepat!' : 'Belum tepat.') + '</h3>' +
        (right ? '' : '<p>Jawaban yang benar: <strong>' + esc(correctText) + '</strong></p>') + '<p>' + rich(ex.why) + '</p></div>';
    }
    const lastQ = P.exIdx === n - 1;
    fb += '<div class="ex-nav"><button type="button" class="btn" data-act="prevEx"' + (P.exIdx === 0 ? ' disabled' : '') + ' aria-label="Soal sebelumnya">' + ICON.back(18) + ' Kembali</button>' +
      '<button type="button" class="btn' + (answered ? ' btn-primary' : '') + '" data-act="nextEx" aria-label="' + (lastQ ? 'Lihat hasil' : 'Soal berikutnya') + '">' + (lastQ ? 'Lihat hasil' : 'Lanjut') + ' ' + ICON.next(18) + '</button></div>';
    const mood = answered ? (P.status === 'right' ? 'right' : 'wrong') : 'think';
    return '<section class="card card-shadow stack qx ext' + (P.exIdx % 4) + (ex.type === 'mc' ? ' exq' : '') + (enter ? ' q-enter' : '') + (fx ? ' fx-' + fx : '') + '" aria-labelledby="qtext">' + qDeco() + qTop(n) +
      qHead(mood, P.exIdx, qLabel(n, ex.part) + '<p id="qtext" class="q-text">' + esc(ex.q) + '</p>' + (ex.say ? '<p class="ex-listen">' + sayX(ex.say) + '<span class="muted">Putar kalimatnya</span></p>' : '')) +
      (ex.spell ? accentToggle() + listenRow(ex.spell) : '') + body + fb + '</section>';
  }

  function summaryView(lesson, step) {
    const right = P.results.filter(Boolean).length;
    const total = lesson[step.src].length;
    const ratio = total ? right / total : 0;
    const good = ratio >= 0.8;
    const isLast = step.key === 'ulas';
    const stars = ratio >= 0.8 ? 3 : (ratio >= 0.5 ? 2 : 1);
    const C = 2 * Math.PI * 52;
    const star = (on, i) => '<svg class="qs-star' + (on ? ' on' : '') + '" style="--k:' + i + '" viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" focusable="false"><path d="M24 4l6.2 13.2 14.4 1.8-10.6 9.9 2.7 14.3L24 36.2 11.3 43.2 14 28.9 3.4 19l14.4-1.8z" stroke-linejoin="round"/></svg>';
    const title = ratio === 1 ? 'Sempurna!' : (good ? 'Luar biasa!' : (ratio >= 0.5 ? 'Bagus sekali!' : 'Terus semangat!'));
    return '<section class="card card-shadow stack sum-g qx qx-sum ext' + (good ? '1' : '0') + ' q-enter" aria-labelledby="hasil">' + qDeco() +
      '<div class="qs-mas qx-mas m-' + (good ? 'happy' : 'think') + '" aria-hidden="true">' + qMascot(good ? 'happy' : 'think', 120) + '</div>' +
      '<p class="qs-title">' + esc(title) + '</p><h2 id="hasil" style="font-size:22px">Hasil ' + esc(step.label.toLowerCase()) + '</h2>' +
      '<div class="qs-ring"><svg viewBox="0 0 120 120" width="190" height="190" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="52" class="qs-trk"/><circle cx="60" cy="60" r="52" class="qs-bar" style="stroke-dasharray:' + C.toFixed(1) + ';--off:' + (C * (1 - ratio)).toFixed(1) + '" transform="rotate(-90 60 60)"/></svg>' +
      '<p class="score">' + right + ' dari ' + total + '</p></div>' +
      '<div class="qs-stars" role="img" aria-label="' + stars + ' dari 3 bintang">' + [1, 2, 3].map((i) => star(i <= stars, i)).join('') + '</div>' +
      adviceHTML(Math.round(ratio * 100)) + wrongHTML(wrongList(lesson[step.src]), 'Lihat soal yang salah') +
      '<div class="btn-row"><button type="button" class="btn" data-act="redo">Ulangi dari awal</button><button type="button" class="btn btn-primary" data-act="finishEx">' + (isLast ? 'Selesaikan pelajaran' : 'Lanjut: ' + esc(STEPS[STEPS.indexOf(step) + 1].label)) + '</button></div></section>';
  }

  /* ---------- kartu unduhan PPT (file ada di folder downloads) ---------- */
  function dlCard(lesson, keys, title) {
    const list = (lesson.downloads || []).filter((d) => !keys || keys.indexOf(d.key) >= 0);
    if (!list.length) return '';
    const isPdf = (d) => d.kind === 'pdf';
    const hasPdf = list.some(isPdf), hasPpt = list.some((d) => !isPdf(d));
    const intro = hasPdf && hasPpt ? 'Unduh file PowerPoint (.pptx) untuk kamu pakai sendiri di komputer, atau file PDF untuk dibaca di HP dan dicetak.'
      : hasPdf ? 'Unduh file PDF untuk dibaca di HP atau komputer, dan dicetak kalau mau belajar di kertas.'
      : 'Unduh file PowerPoint (.pptx) untuk kamu pakai sendiri di komputer. Bisa dibuka di PowerPoint, Google Slides, atau LibreOffice.';
    return '<section class="card card-shadow stack dl-card" aria-labelledby="dl-h-' + lesson.id + '"><h2 id="dl-h-' + lesson.id + '" style="font-size:22px">' + esc(title || 'Bawa pulang materinya') + '</h2>' +
      '<p class="muted">' + intro + '</p>' +
      '<ul class="dl-list">' + list.map((d) => '<li class="dl-item"><span class="dl-ico' + (isPdf(d) ? ' pdf' : '') + '" aria-hidden="true">' + (isPdf(d) ? 'PDF' : 'PPT') + '</span><div class="dl-txt"><strong>' + esc(d.title) + '</strong><span>' + esc(d.desc) + '</span></div>' +
        '<a class="btn btn-small btn-yellow dl-btn" href="' + esc(d.file) + '" download="' + esc(d.name) + '" data-dl="' + esc(d.key) + '" data-src="' + esc(d.data || '') + '" data-name="' + esc(d.name) + '"><span aria-hidden="true">⬇</span> Unduh<span class="sr-only"> ' + esc(d.title) + ', file ' + (isPdf(d) ? 'PDF' : 'PowerPoint') + '</span></a></li>').join('') + '</ul></section>';
  }

  /* tombol unduh PPT/PDF: isi file dimuat dari downloads/<topik>.js (base64) lalu disimpan sebagai .pptx atau .pdf */
  const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const mimeOf = (n) => (/\.pdf$/i.test(n || '') ? 'application/pdf' : PPTX_MIME);
  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest ? e.target.closest('a.dl-btn') : null;
    if (!a || !a.getAttribute('data-src')) return;
    e.preventDefault();
    const name = a.getAttribute('data-name');
    const fallback = () => { location.href = a.getAttribute('href'); };
    // unduhan langsung (situs asli, file zip, browser biasa)
    const direct = (u) => {
      try {
        const url = URL.createObjectURL(new Blob([u], { type: mimeOf(name) }));
        const t = document.createElement('a');
        t.href = url; t.download = name; t.style.display = 'none';
        document.body.appendChild(t); t.click();
        setTimeout(() => { URL.revokeObjectURL(url); t.remove(); }, 4000);
      } catch (err) { fallback(); }
    };
    // di jendela pratinjau Claude, unduhan harus lewat halaman pembungkus (induk)
    const viaParent = (u) => {
      let acked = false, done = false, timer = null;
      const off = () => window.removeEventListener('message', onMsg);
      function onMsg(ev) {
        const d = ev.data;
        if (!d || ev.source !== window.parent) return;
        if (d.type === 'ypi-download-ack') { acked = true; return; }
        if (d.type !== 'ypi-download-result') return;
        done = true; off(); clearTimeout(timer);
        if (d.ok) toast('File sudah disimpan. Cek folder Unduhan.');
        else if (d.code === 'declined') toast('Unduhan dibatalkan.');
        else { toast('Unduhan tidak bisa dari jendela pratinjau ini.'); direct(u); }
      }
      window.addEventListener('message', onMsg);
      timer = setTimeout(() => { if (!acked && !done) { off(); direct(u); } }, 1500);
      const buf = u.buffer.slice(0);
      window.parent.postMessage({ type: 'ypi-download', name, buf }, '*', [buf]);
    };
    const save = () => {
      const b64 = window.PPT_DATA && window.PPT_DATA[name];
      if (!b64) { fallback(); return; }
      let u;
      try {
        const bin = atob(b64); u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      } catch (err) { fallback(); return; }
      let embedded = false;
      try { embedded = !!window.parent && window.parent !== window; } catch (err) { embedded = false; }
      if (embedded) viaParent(u); else direct(u);
    };
    if (window.PPT_DATA && window.PPT_DATA[name]) { save(); return; }
    const sc = document.createElement('script');
    sc.src = a.getAttribute('data-src'); sc.onload = save; sc.onerror = fallback;
    document.head.appendChild(sc);
  });

  function completeView(lesson) {
    const p = prog(lesson.id);
    const cc = courseOf(lesson);
    const idx = cc.lessons.indexOf(lesson);
    const nextL = cc.lessons[idx + 1];
    const sc = p.scores || {};
    const u = user();
    let nextBtn = '';
    if (nextL) {
      const g = gate(nextL);
      if (!g) nextBtn = '<a class="btn btn-primary" href="#pelajaran-' + nextL.id + '">Lanjut ke ' + unitOf(nextL).toLowerCase() + ' ' + nextL.no + '</a>';
      else if (g === 'login') nextBtn = '<a class="btn btn-primary" href="#masuk-' + nextL.id + '">Buat akun gratis untuk lanjut</a>';
      else nextBtn = '<a class="btn btn-primary" href="#beli">Buka pelajaran berikutnya</a>';
    }
    return '<section class="card card-shadow stack lock-card"><h2 id="main-title" tabindex="-1" style="font-size:28px">' + unitOf(lesson) + ' ' + lesson.no + ' selesai!</h2>' +
      '<p>Nilai latihan: <strong>' + (sc.latihan ? sc.latihan.right + ' dari ' + sc.latihan.total : '-') + '</strong>. Nilai ulas: <strong>' + (sc.ulas ? sc.ulas.right + ' dari ' + sc.ulas.total : '-') + '</strong>.</p>' +
      (u ? '' : '<p class="notice">Kemajuanmu belum tersimpan karena belum masuk. Buat akun gratis supaya tersimpan di komputer ini.</p>') +
      '<div class="btn-row" style="justify-content:center">' + nextBtn + (u ? '<a class="btn" href="' + cc.hash + '">Kembali ke daftar pelajaran</a>' : '<a class="btn" href="#masuk">Buat akun gratis</a>') + '</div></section>' + dlCard(lesson);
  }

  function lessonView(id, keyParam) {
    const lesson = lessonById(id);
    if (!lesson) { location.replace('#dashboard'); return ''; }
    const g = gate(lesson);
    if (g) return lockedView(lesson, g);
    const key = STEPS.some((s) => s.key === keyParam) ? keyParam : stepFirstUndone(lesson);
    if (!P || P.id !== id || P.key !== key) resetP(id, key);
    const step = STEPS.find((s) => s.key === key);
    const si = STEPS.indexOf(step);
    const p = prog(id);
    const reach = (i) => i <= si || i === 0 || !!p.stepsDone[STEPS[i].key] || !!p.stepsDone[STEPS[i - 1].key];
    const seg = '<nav class="seg" aria-label="Langkah pelajaran">' + STEPS.map((s, i) => {
      const cls = i === si ? 'now' : (p.stepsDone[s.key] ? 'done' : '');
      const state = i === si ? ', sedang dibuka' : (p.stepsDone[s.key] ? ', sudah selesai' : (reach(i) ? '' : ', belum terbuka'));
      const lab = 'Langkah ' + (i + 1) + ': ' + s.label + state;
      if (i === si) return '<span class="seg-i ' + cls + ' now-cur" role="img" aria-label="' + lab + '" title="' + s.label + '"><i></i></span>';
      return reach(i)
        ? '<a class="seg-i ' + cls + '" href="#pelajaran-' + lesson.id + '-' + s.key + '" aria-label="' + lab + '" title="' + s.label + '"><i></i></a>'
        : '<span class="seg-i off" role="img" aria-label="' + lab + '" title="Selesaikan langkah sebelumnya dulu"><i></i></span>';
    }).join('') + '</nav>';
    const arrow = (dir, i) => {
      const ok = i >= 0 && i < STEPS.length && reach(i);
      const lab = dir === 'prev' ? 'Langkah sebelumnya' : 'Langkah berikutnya';
      const ico = dir === 'prev' ? ICON.back(20) : ICON.next(20);
      return ok ? '<a class="step-arrow" href="#pelajaran-' + lesson.id + '-' + STEPS[i].key + '" aria-label="' + lab + ': ' + STEPS[i].label + '" title="' + STEPS[i].label + '">' + ico + '</a>'
        : '<span class="step-arrow off" role="img" aria-label="' + lab + ' belum tersedia">' + ico + '</span>';
    };
    const stepRow = '<div class="step-row">' + arrow('prev', si - 1) + '<p class="step-label">Langkah ' + (si + 1) + ' dari 5: <strong>' + step.label + '</strong></p>' + arrow('next', si + 1) + '</div>';
    const head = '<div class="lesson-head"><a class="back" href="' + (user() ? courseOf(lesson).hash : '#beranda') + '" aria-label="Kembali ke daftar pelajaran">' + ICON.back(22) + '</a><div><p class="muted" style="font-size:14px">' + unitOf(lesson) + ' ' + lesson.no + '</p><h1 id="main-title" tabindex="-1" style="font-size:22px">' + esc(lesson.title) + '</h1></div><button type="button" class="sfx-btn" data-act="toggleSound" aria-pressed="' + (soundOn() ? 'true' : 'false') + '" aria-label="Efek suara jawaban: ' + (soundOn() ? 'hidup' : 'mati') + '" title="Efek suara jawaban">' + (soundOn() ? ICON.sound(20) : ICON.mute(20)) + '</button></div>' +
      seg + stepRow + '<div id="heard-bar" class="heard-bar" hidden></div><div id="audio-bar" class="audio-bar" hidden></div><div id="study-bar" class="study-bar" hidden></div>';
    let main = '';
    if (P.complete) {
      main = completeView(lesson);
    } else if (step.src === 'learn' || step.src === 'understand') {
      main = '<div class="stack">' + blocks(lesson[step.src], lesson.id + ':' + step.key) + (step.key === 'pahami' ? dlCard(lesson, ['penjelasan', 'penjelasan-pdf'], 'Mau belajar lagi di komputer?') : '') + '</div>' + stepNav(si, STEPS[si + 1]);
    } else if (step.src === 'practice' || step.src === 'review') {
      main = (P.summary ? summaryView(lesson, step) : exView(lesson, step.src)) + (step.key === 'latihan' ? dlCard(lesson, ['latihan', 'latihan-pdf'], 'Mau latihan di kertas atau komputer?') : '');
    } else if (step.src === 'apply') {
      const a = lesson.apply;
      main = '<section class="card card-shadow stack" aria-labelledby="tugas"><h2 id="tugas" style="font-size:20px">Baca dengan suara <span class="beta-tag">Percobaan</span></h2><p>' + esc(a.prompt) + '</p><p class="beta-note">Koreksi suara masih tahap percobaan dan hasilnya hanya perkiraan. Kalau suaramu tidak terbaca, coba lagi atau tandai sendiri bahwa kamu sudah membaca. Pelajaran tetap bisa kamu selesaikan.</p><div id="rd-root">' + rdHTML(lesson) + '</div></section>' + stepNav(si, STEPS[si + 1]);
    }
    return header(['pelajaran']) + '<main id="main" class="page lesson"><aside class="lesson-side">' + head + '</aside><div class="lesson-main">' + main + '</div></main>' + FOOT;
  }
  function stepNav(si, nextStep) {
    return '<div class="btn-row">' + (si > 0 ? '<button type="button" class="btn" data-act="prevStep">Kembali</button>' : '') +
      '<button type="button" class="btn btn-primary" data-act="nextStep">Lanjut: ' + nextStep.label + '</button></div>';
  }

  /* ---------- Praktikkan: baca dengan suara, dikoreksi otomatis (perkiraan) ---------- */
  const SR_CTOR = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const NUMW = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen', '15': 'fifteen', '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen', '20': 'twenty', '30': 'thirty', '40': 'forty', '50': 'fifty' };
  const CONTR = { "i'm": 'i am', "don't": 'do not', "it's": 'it is', "that's": 'that is', "what's": 'what is', "let's": 'let us', "can't": 'cannot', "didn't": 'did not', "doesn't": 'does not', "isn't": 'is not', "aren't": 'are not', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is', "there's": 'there is', "i'll": 'i will', "won't": 'will not', "couldn't": 'could not', "wouldn't": 'would not', "wasn't": 'was not', "how's": 'how is', "what's": 'what is' };
  /* kalimat menjadi daftar kata baku (huruf kecil, tanpa tanda baca, singkatan dan angka disamakan) */
  function normWords(s) {
    const out = [];
    String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/(\d+):(\d+)/g, '$1 $2').replace(/[^a-z0-9' -]/g, ' ').replace(/-/g, ' ').split(/\s+/).forEach((w) => {
      w = w.replace(/^'+|'+$/g, '');
      if (!w) return;
      if (CONTR[w]) { CONTR[w].split(' ').forEach((x) => out.push(x)); return; }
      out.push(NUMW[w] || w);
    });
    return out;
  }
  function editDist(a, b) {
    const m = a.length; const n = b.length; let prev = []; for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function isNear(a, b) {
    if (a === b) return false;
    const L = Math.max(a.length, b.length);
    if (L < 4) return false;
    const d = editDist(a, b);
    return d <= 1 || (L >= 8 && d <= 2) || a + 's' === b || b + 's' === a;
  }
  /* mensejajarkan kata target dengan kata yang terdengar: ok, near (mirip), bad (terdengar kata lain), miss (tidak terdengar) */
  function alignWords(T, H) {
    const n = T.length; const m = H.length; const INS = 0.6; const DEL = 1;
    const D = []; const B = [];
    for (let i = 0; i <= n; i++) { D[i] = new Array(m + 1).fill(0); B[i] = new Array(m + 1).fill(''); }
    for (let i = 1; i <= n; i++) { D[i][0] = i * DEL; B[i][0] = 'd'; }
    for (let j = 1; j <= m; j++) { D[0][j] = j * INS; B[0][j] = 'i'; }
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const c = T[i - 1] === H[j - 1] ? 0 : (isNear(T[i - 1], H[j - 1]) ? 0.4 : 1);
        const dg = D[i - 1][j - 1] + c; const dl = D[i - 1][j] + DEL; const ins = D[i][j - 1] + INS;
        if (dg <= dl && dg <= ins) { D[i][j] = dg; B[i][j] = 'g'; } else if (dl <= ins) { D[i][j] = dl; B[i][j] = 'd'; } else { D[i][j] = ins; B[i][j] = 'i'; }
      }
    }
    const res = new Array(n); let i = n; let j = m;
    while (i > 0 || j > 0) {
      const b = B[i][j];
      if (b === 'g') {
        const t = T[i - 1]; const h = H[j - 1];
        res[i - 1] = t === h ? { st: 'ok' } : (isNear(t, h) ? { st: 'near', heard: h } : { st: 'bad', heard: h });
        i--; j--;
      } else if (b === 'd') { res[i - 1] = { st: 'miss' }; i--; } else { j--; }
    }
    return res;
  }
  function rdTokens(sentence) {
    return String(sentence).split(/\s+/).filter(Boolean).map((t) => ({ t: t, n: normWords(t) }));
  }
  /* nilai token = yang terburuk dari bagian-bagiannya; skor kalimat dihitung per kata baku */
  function rdApply(tokens, heardText, onlyIdx) {
    const idxs = onlyIdx === undefined ? tokens.map((_, k) => k) : [onlyIdx];
    const T = []; const own = [];
    idxs.forEach((k) => tokens[k].n.forEach((w) => { T.push(w); own.push(k); }));
    const al = alignWords(T, normWords(heardText));
    const rank = { ok: 0, near: 1, bad: 2, miss: 3 };
    idxs.forEach((k) => { tokens[k].st = tokens[k].n.length ? 'ok' : 'skip'; tokens[k].heard = ''; });
    al.forEach((r, x) => {
      const tk = tokens[own[x]];
      if (tk.st === 'skip' || rank[r.st] > rank[tk.st] || (r.st === tk.st && !tk.heard && r.heard)) { tk.st = r.st; tk.heard = r.heard || ''; }
    });
  }
  function rdScore(tokens) {
    let tot = 0; let sum = 0;
    tokens.forEach((tk) => { const w = tk.n.length; if (!w) return; tot += w; if (tk.st === 'ok') sum += w; else if (tk.st === 'near') sum += w * 0.5; });
    return tot ? Math.round((sum / tot) * 100) : 0;
  }
  const rdLevel = (pc) => (pc >= 85 ? ['good', 'Bagus! Hampir semua katamu terbaca jelas.'] : pc >= 60 ? ['mid', 'Hampir tepat. Ulangi bagian yang bertanda.'] : ['low', 'Belum terbaca jelas. Dengarkan contoh, lalu coba lagi pelan-pelan.']);
  const MIC = (s) => svg('<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3"></path>', s);
  const STOP = (s) => svg('<rect x="6" y="6" width="12" height="12" rx="2"></rect>', s);
  const RD = { rec: null, active: null, res: {}, msg: {}, ask: null, timer: null, lesson: null };

  function rdAbort() {
    clearTimeout(RD.timer);
    if (RD.rec) { const r = RD.rec; RD.rec = null; try { r.onend = null; r.onerror = null; r.onresult = null; r.abort ? r.abort() : r.stop(); } catch (e) { /* abaikan */ } }
    RD.active = null;
  }
  function rdSaveScore(lesson, i, pc, newAttempt) {
    const p = prog(lesson.id);
    if (!p.apply.reads) p.apply.reads = {};
    const r = p.apply.reads[i] || { attempts: 0, best: null };
    if (newAttempt) r.attempts = (r.attempts || 0) + 1;
    r.best = Math.max(r.best || 0, pc);
    p.apply.reads[i] = r; save();
  }
  function rdErrText(code) {
    if (code === 'not-allowed' || code === 'service-not-allowed') return 'Mikrofon belum diizinkan. Tekan ikon gembok di kolom alamat, izinkan mikrofon, lalu coba lagi.';
    if (code === 'no-speech') return 'Suaramu tidak terdengar. Dekatkan mikrofon dan coba lagi.';
    if (code === 'audio-capture') return 'Mikrofon tidak ditemukan di perangkat ini.';
    if (code === 'network') return 'Pengenalan suara butuh internet. Periksa koneksimu lalu coba lagi.';
    if (code === 'aborted') return '';
    return 'Pengenalan suara gagal. Coba lagi sebentar lagi.';
  }
  function rdStart(i, k) {
    const lesson = lessonById(P.id); const Ctor = SR_CTOR();
    if (!Ctor) { toast('Browser ini belum mendukung pengenalan suara.'); return; }
    if (!DB.micAck) { RD.ask = { i: i, k: k }; rdRender(); return; }
    rdAbort();
    stopAudio(); try { if (hasTTS()) window.speechSynthesis.cancel(); } catch (e) { /* abaikan */ }
    const sentence = lesson.apply.lines[i][0];
    if (!RD.res[i]) RD.res[i] = { tokens: rdTokens(sentence), score: null, heardText: '' };
    const r = new Ctor();
    r.lang = ACCENTS[accentKey()].lang; r.interimResults = false; r.maxAlternatives = 1; r.continuous = false;
    let got = false; let err = '';
    r.onresult = (e) => {
      got = true;
      let text = '';
      try { text = e.results[0][0].transcript; } catch (x) { text = ''; }
      const res = RD.res[i];
      rdApply(res.tokens, text, k);
      res.heardText = text; res.score = rdScore(res.tokens);
      rdSaveScore(lesson, i, res.score, k === undefined);
      RD.msg[i] = '';
    };
    r.onerror = (e) => { err = e && e.error ? e.error : 'error'; };
    r.onend = () => {
      clearTimeout(RD.timer);
      if (RD.rec === r) { RD.rec = null; RD.active = null; }
      if (!got) {
        const inFrame = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
        const blocked = !err || err === 'not-allowed' || err === 'service-not-allowed';
        RD.msg[i] = inFrame && blocked ? 'Halaman ini sedang ditampilkan di dalam pratinjau, dan pratinjau memblokir mikrofon. Fitur Rekam baru bisa dipakai kalau website dibuka langsung di Chrome.' : (rdErrText(err) || 'Suaramu belum terbaca. Coba lagi.');
      }
      rdRender();
    };
    RD.rec = r; RD.active = { i: i, k: k }; RD.msg[i] = '';
    try { r.start(); } catch (e) { RD.rec = null; RD.active = null; RD.msg[i] = 'Pengenalan suara belum bisa dimulai. Coba lagi.'; }
    RD.timer = setTimeout(() => { try { r.stop(); } catch (e) { /* abaikan */ } }, 15000);
    rdRender();
  }
  function rdWordCls(tk) { return tk.st ? ' w-' + tk.st : ''; }
  function rdHTML(lesson) {
    const a = lesson.apply; const p = prog(lesson.id); const reads = (p.apply && p.apply.reads) || {};
    const sup = !!SR_CTOR();
    let done = 0; let sum = 0; let cnt = 0;
    a.lines.forEach((ln, i) => { const r = reads[i]; if (r) { done++; if (typeof r.best === 'number') { sum += r.best; cnt++; } } });
    const sumLine = '<p class="rd-sum" aria-live="polite"><strong>' + done + ' dari ' + a.lines.length + '</strong> kalimat sudah dibaca' + (cnt ? ' · rata-rata terbaik <strong>' + Math.round(sum / cnt) + '%</strong>' : '') + '</p>';
    const info = '<div class="note rd-info"><strong>Cara kerjanya:</strong> dengarkan contoh, tekan <b>Rekam</b>, lalu baca satu kalimat. Browser mengubah suaramu menjadi teks, dan kata yang tidak cocok diberi tanda. Hasilnya <strong>perkiraan</strong>, bukan penilaian guru. Suaramu dikirim ke layanan pengenalan suara milik browser (di Chrome: Google). Kami tidak menyimpan rekamanmu, hanya skor di browser ini.</div>';
    const warn = sup ? '' : '<div class="note rd-warn"><strong>Browser ini belum mendukung pengenalan suara.</strong> Buka di Chrome, Edge, atau Safari untuk koreksi otomatis. Untuk sekarang, dengarkan contoh, baca keras-keras, lalu tekan <b>Sudah kubaca</b>.</div>';
    const items = a.lines.map((ln, i) => {
      const res = RD.res[i]; const best = reads[i] && typeof reads[i].best === 'number' ? reads[i].best : null;
      const active = RD.active && RD.active.i === i;
      const words = (res ? res.tokens : rdTokens(ln[0])).map((tk, k) => '<span class="rd-w' + rdWordCls(tk) + '">' + esc(tk.t) + (tk.st && tk.st !== 'ok' && tk.st !== 'skip' ? '<span class="sr-only"> (' + (tk.st === 'near' ? 'hampir' : 'kurang jelas') + ')</span>' : '') + '</span>').join(' ');
      let ctl = '<div class="rd-ctl">' + sayBtn(ln[0]) + '<button type="button" class="rd-slow" data-act="rdSlow" data-text="' + esc(ln[0]) + '" aria-label="Dengarkan pelan"><span aria-hidden="true">🐢</span> Pelan</button>';
      if (sup) ctl += active && RD.active.k === undefined
        ? '<button type="button" class="rd-rec on" data-act="rdStop" aria-pressed="true">' + STOP(18) + ' Berhenti</button>'
        : '<button type="button" class="rd-rec" data-act="rdRec" data-i="' + i + '" aria-pressed="false">' + MIC(18) + ((res && res.score !== null) || best !== null ? ' Rekam lagi' : ' Rekam') + '</button>';
      else ctl += '<button type="button" class="rd-rec manual' + (reads[i] ? ' done' : '') + '" data-act="rdManual" data-i="' + i + '" aria-pressed="' + (reads[i] ? 'true' : 'false') + '">' + (reads[i] ? '✓ Sudah kubaca' : 'Sudah kubaca') + '</button>';
      ctl += '</div>';
      let status = '';
      if (active) status = '<p class="rd-status listening" role="status">' + (RD.active.k === undefined ? 'Mendengarkan… baca kalimat di atas.' : 'Mendengarkan… ucapkan kata yang dicoba.') + '</p>';
      else if (RD.msg[i]) status = '<p class="rd-status err" role="status">' + esc(RD.msg[i]) + '</p>';
      let result = '';
      if (res && res.score !== null && !active) {
        const lv = rdLevel(res.score);
        const probs = res.tokens.map((tk, k) => ({ tk: tk, k: k })).filter((x) => x.tk.st && x.tk.st !== 'ok' && x.tk.st !== 'skip');
        result = '<div class="rd-result ' + lv[0] + '"><p class="rd-score"><b>' + res.score + '%</b> ' + esc(lv[1]) + '</p>' +
          '<p class="rd-heard">Yang terdengar: <i>“' + esc(res.heardText || '…') + '”</i></p>' +
          (probs.length ? '<ul class="rd-fix">' + probs.map((x) => {
            const w = x.tk.t.replace(/[.,!?;:"“”]/g, '');
            const detail = x.tk.st === 'miss' ? 'tidak terdengar' : 'terdengar: “' + esc(x.tk.heard) + '”';
            const wordOn = RD.active && RD.active.i === i && RD.active.k === x.k;
            return '<li><span class="rd-fw"><b>' + esc(w) + '</b> <span class="muted">' + detail + '</span></span><span class="rd-fb">' + sayBtn(w) +
              '<button type="button" class="rd-slow" data-act="rdSlow" data-text="' + esc(w) + '" aria-label="Dengarkan pelan: ' + esc(w) + '"><span aria-hidden="true">🐢</span></button>' +
              (wordOn ? '<button type="button" class="rd-rec on small" data-act="rdStop">' + STOP(16) + ' Berhenti</button>' : '<button type="button" class="rd-rec small" data-act="rdRecWord" data-i="' + i + '" data-k="' + x.k + '">' + MIC(16) + ' Coba kata ini</button>') + '</span></li>';
          }).join('') + '</ul>' : '') + '</div>';
      } else if (!res && best !== null && !active) {
        result = '<p class="rd-best">Skor terbaikmu: <b>' + best + '%</b></p>';
      }
      let ask = '';
      if (RD.ask && RD.ask.i === i) ask = '<div class="rd-ask" role="alertdialog" aria-label="Izin merekam"><p><strong>Sebelum merekam:</strong> suaramu dikirim ke layanan pengenalan suara milik browser (di Chrome: Google) untuk diubah menjadi teks. Kami tidak menyimpan rekamanmu. Kalau kamu belum 18 tahun, minta izin orang tua atau gurumu dulu.</p><div class="btn-row"><button type="button" class="btn btn-primary btn-small" data-act="rdAck">Mengerti, mulai rekam</button><button type="button" class="btn btn-small btn-flat" data-act="rdAckNo">Batal</button></div></div>';
      return '<li class="rd-item' + (active ? ' active' : '') + '"><p class="rd-n">Kalimat ' + (i + 1) + ' dari ' + a.lines.length + '</p><p class="rd-text">' + words + '</p><p class="rd-id muted">' + esc(ln[1]) + '</p>' + ctl + ask + status + result + '</li>';
    }).join('');
    return sumLine + warn + '<ol class="rd-list">' + items + '</ol>' + info;
  }
  function rdRender() {
    const root = document.getElementById('rd-root');
    if (!root || !P) return;
    const y = window.scrollY;
    root.innerHTML = rdHTML(lessonById(P.id));
    window.scrollTo(0, y);
    try { if (typeof refreshAudioUI === 'function') refreshAudioUI(); } catch (e) { /* abaikan */ }
  }

  const helpBox = (t) => '<div class="help-box"><span class="help-label">Cara kami membantu</span><p>' + t + '</p></div>';

  /* ---------- halaman: laporan hasil belajar ---------- */
  const pctOf = (sc) => (sc && sc.total ? Math.round((sc.right / sc.total) * 100) : null);
  const levelOf = (pc) => (pc >= 80 ? ['good', 'Kuat'] : pc >= 60 ? ['mid', 'Cukup'] : ['low', 'Perlu diulang']);
  function scoreBlock(label, sc) {
    if (!sc) return '<div class="rp-score"><div class="rp-score-top"><strong>' + label + '</strong><span class="muted">Belum dikerjakan</span></div><div class="rp-bar" aria-hidden="true"><span style="width:0"></span></div></div>';
    const pc = pctOf(sc); const lv = levelOf(pc);
    const more = sc.attempts > 1 ? ' · ' + sc.attempts + ' percobaan, terbaik ' + Math.min(sc.best || sc.right, sc.total) + ' dari ' + sc.total : '';
    return '<div class="rp-score"><div class="rp-score-top"><strong>' + label + '</strong><span>' + sc.right + ' dari ' + sc.total + ' benar <b class="rp-pct ' + lv[0] + '">' + pc + '%</b></span></div>' +
      '<div class="rp-bar ' + lv[0] + '" role="img" aria-label="' + label + ': ' + pc + ' persen, ' + lv[1] + '"><span style="width:' + pc + '%"></span></div><p class="rp-note">' + lv[1] + more + '</p></div>';
  }
  function lessonReport(l, idx) {
    const p = prog(l.id); const lock = gate(l);
    const started = Object.keys(p.stepsDone).length > 0;
    const sl = p.scores.latihan || null; const su = p.scores.ulas || null;
    const rights = (sl ? sl.right : 0) + (su ? su.right : 0); const totals = (sl ? sl.total : 0) + (su ? su.total : 0);
    const avg = totals ? Math.round((rights / totals) * 100) : null;
    const reads = (p.apply && p.apply.reads) || {};
    const readN = Object.keys(reads).length; const scored = Object.keys(reads).filter((k) => typeof reads[k].best === 'number').map((k) => reads[k].best);
    const readAvg = scored.length ? Math.round(scored.reduce((x, y) => x + y, 0) / scored.length) : null;
    const chip = p.done ? '<span class="chip chip-mint">Selesai</span>' : (started ? '<span class="chip chip-lav">Sedang dikerjakan</span>' : (lock ? '<span class="chip">Terkunci</span>' : '<span class="chip">Belum dimulai</span>'));
    let tip = '';
    if (avg === null) tip = started ? 'Selesaikan Latihan dan Ulas supaya nilainya muncul di sini.' : (lock ? 'Pelajaran ini terbuka setelah kamu memiliki course premium.' : 'Belum dimulai. Mulai dari langkah Pelajari.');
    const steps = STEPS.map((st) => '<li class="' + (p.stepsDone[st.key] ? 'done' : '') + '"><span aria-hidden="true">' + (p.stepsDone[st.key] ? '✓' : '○') + '</span> ' + st.label + '<span class="sr-only">' + (p.stepsDone[st.key] ? ', selesai' : ', belum') + '</span></li>').join('');
    const write = readN ? 'Sudah membaca <strong>' + readN + ' dari ' + l.apply.lines.length + ' kalimat</strong> dengan suara' + (readAvg !== null ? ', rata-rata terbaik <strong>' + readAvg + '%</strong> (perkiraan pengenal suara).' : '.') : 'Belum membaca dengan suara.';
    const links = lock ? '' : '<div class="btn-row no-print"><a class="btn btn-small" href="#pelajaran-' + l.id + '-' + (started ? stepFirstUndone(l) : 'pelajari') + '">' + (p.done ? 'Buka pelajaran' : (started ? 'Lanjutkan' : 'Mulai')) + '</a>' +
      (sl ? '<a class="btn btn-small btn-flat" href="#pelajaran-' + l.id + '-latihan">Ulangi Latihan</a>' : '') + (su ? '<a class="btn btn-small btn-flat" href="#pelajaran-' + l.id + '-ulas">Ulangi Ulas</a>' : '') + '</div>';
    return '<section class="card rp-lesson stack rp-c' + ((idx || 0) % 4) + '" aria-labelledby="rp-' + l.id + '"><div class="rp-head"><div><p class="rp-no">' + unitOf(l) + ' ' + l.no + '</p><h2 id="rp-' + l.id + '">' + esc(l.title) + '</h2></div>' + chip + '</div>' +
      '<ol class="rp-steps" aria-label="Langkah belajar">' + steps + '</ol>' +
      '<div class="rp-scores">' + scoreBlock('Latihan', sl) + scoreBlock('Ulas', su) + '</div>' +
      '<p class="rp-write"><strong>Praktikkan:</strong> ' + write + '</p>' + (avg === null ? '<p class="rp-tip">' + tip + '</p>' : adviceHTML(avg) + wrongHTML(sl && sl.wrong, 'Soal Latihan yang salah') + wrongHTML(su && su.wrong, 'Soal Ulas yang salah')) + links + '</section>';
  }
  function reportCourse(c, multi) {
    const lessons = c.lessons;
    const all = lessons.map((l) => prog(l.id));
    let right = 0; let total = 0;
    all.forEach((p) => ['latihan', 'ulas'].forEach((k) => { if (p.scores[k]) { right += p.scores[k].right; total += p.scores[k].total; } }));
    const avg = total ? Math.round((right / total) * 100) : null;
    let readSent = 0; let readAll = 0;
    lessons.forEach((l, x) => { readAll += l.apply.lines.length; readSent += Object.keys((all[x].apply && all[x].apply.reads) || {}).length; });
    const tile = (n, lab, ico, tn) => '<div class="rp-tile t-' + tn + '"><span class="rp-ico" aria-hidden="true">' + ico + '</span><div><strong>' + n + '</strong><span>' + lab + '</span></div></div>';
    return (multi ? '<h2 class="rp-course-title"><span aria-hidden="true">' + (c === COURSES.speaking ? '🗣️' : '📘') + '</span> ' + esc(c.course.title) + '</h2>' : '') +
      '<div class="rp-tiles">' + tile(doneCount(c) + ' dari ' + lessons.length, c.unit.toLowerCase() + ' selesai', '🏁', 'y') + tile(avg === null ? '–' : avg + '%', 'nilai rata-rata Latihan dan Ulas', '⭐', 'm') + tile(total ? right + ' dari ' + total : '–', 'soal dijawab benar', '✅', 'l') + tile(readSent + ' dari ' + readAll, 'kalimat sudah dibaca dengan suara', '🎤', 'c') + '</div>' +
      '<div class="rp-grid">' + lessons.map((l, x) => lessonReport(l, x)).join('') + '</div>';
  }
  function overallHTML(avg) {
    if (avg === null) return '';
    const done = [];
    [COURSES.speaking, COURSES.grammar].forEach((c) => c.lessons.forEach((l) => {
      const sc = prog(l.id).scores; let r = 0; let t = 0;
      ['latihan', 'ulas'].forEach((k) => { if (sc[k]) { r += sc[k].right; t += sc[k].total; } });
      if (t) done.push({ title: l.title, pc: Math.round((r / t) * 100) });
    }));
    done.sort((a, b) => b.pc - a.pc);
    const best = done[0]; const low = done[done.length - 1];
    const name = (x) => '<strong>' + esc(x.title) + '</strong> (' + x.pc + '%).';
    const detail = '<p>' + (best.pc >= 60 ? 'Paling kuat: ' + name(best) + ' ' : '') + (low.pc < 80 && (done.length > 1 || best.pc < 60) ? 'Perlu diulang lebih dulu: ' + name(low) : '') + '</p>';
    return '<section class="card card-shadow stack rp-overall" aria-labelledby="rp-all"><h2 id="rp-all">Ringkasan belajarmu</h2>' + adviceHTML(avg) + detail + '</section>';
  }
  function reportView() {
    const u = user();
    const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    let r = 0; let t = 0;
    [COURSES.speaking, COURSES.grammar].forEach((c) => c.lessons.forEach((l) => { const p = prog(l.id); ['latihan', 'ulas'].forEach((k) => { if (p.scores[k]) { r += p.scores[k].right; t += p.scores[k].total; } }); }));
    const avg = t ? Math.round((r / t) * 100) : null;
    const say = avg === null ? 'Belum ada nilai. Yuk mulai latihan pertamamu!' : (avg >= 80 ? 'Hebat! Rata-rata nilaimu ' + avg + '%.' : (avg >= 60 ? 'Lumayan! Rata-rata ' + avg + '%. Ulangi supaya naik.' : 'Rata-rata ' + avg + '%. Tenang, ulangi pelan-pelan.'));
    return header(['laporan']) + '<main id="main" class="page wide pg-report' + pgEnter() + '">' +
      pgHero({ tone: 'tone-lav', title: '<span class="t1">Laporan</span> <span class="t2">hasil</span> <span class="t3">belajar</span>', sub: esc(u.name) + ' · diperbarui ' + today,
        actions: '<button type="button" class="btn btn-small btn-primary" data-act="printReport">Cetak atau simpan PDF</button><a class="btn btn-small" href="#dashboard">Kembali ke beranda</a>',
        mood: avg !== null && avg >= 80 ? 'right' : 'think', say: say }) +
      overallHTML(avg) + reportCourse(COURSES.speaking, true) + reportCourse(COURSES.grammar, true) +
      '<p class="muted rp-foot">Nilai diambil dari percobaan terakhir. Data tersimpan di browser ini saja.</p></main>' + FOOT;
  }

  /* ---------- halaman: data saya, beli ---------- */
  let confirmReset = false;
  let showBackup = false;
  function dataView() {
    const u = user();
    const accounts = Object.keys(DB.accounts);
    const dc = (ico, tn, h, inner, cls) => '<div class="card card-shadow stack dcard ' + tn + (cls ? ' ' + cls : '') + '"><div class="dc-head"><span class="dc-ico" aria-hidden="true">' + ico + '</span><h2>' + h + '</h2></div>' + inner + '</div>';
    return header(['data']) + '<main id="main" class="page wide pg-data' + pgEnter() + '">' +
      pgHero({ tone: 'tone-mint', title: '<span class="t1">Data</span> <span class="t3">saya</span>', sub: 'Atur suara, cadangkan, atau hapus data belajarmu. Semua tersimpan di browser ini saja.', mood: 'think', say: 'Datamu aman di browser ini. Atur sesukamu!' }) +
      '<div class="data-grid">' +
      dc('👤', 'd-y', 'Akun', '<p>' + (u ? 'Masuk sebagai <strong>' + esc(u.name) + '</strong> (' + esc(u.email) + '). Pelajaran selesai: ' + doneCount() + ' dari ' + LESSONS.length + '.' : 'Kamu belum masuk.') + '</p>' +
        '<p class="muted" style="font-size:15px">Akun yang ada di browser ini: ' + accounts.length + '. Semua data tersimpan di browser ini saja, tidak dikirim ke mana pun.</p>') +
      dc('🧪', 'd-l', 'Mode uji', '<label class="switch"><input type="checkbox" data-bind="test-mode"' + (DB.testMode ? ' checked' : '') + '><span><strong>Buka semua pelajaran premium di komputer ini.</strong><br><span class="muted" style="font-size:15px">Hanya untuk pengujian. Di website sungguhan, pelajaran premium terbuka setelah pembayaran lunas.</span></span></label>') +
      dc('🔊', 'd-m', 'Suara pelafalan', '<p class="muted" style="font-size:15px">Pilih aksen, kecepatan, dan suara untuk semua tombol dengar di setiap pelajaran.</p><div id="audio-data"></div>', 'span2') +
      dc('💾', 'd-c', 'Cadangan data', '<p class="muted" style="font-size:15px">Data di browser bisa hilang kalau riwayat browser dibersihkan. Unduh cadangan secara berkala.</p>' +
        '<div class="btn-row"><button type="button" class="btn" data-act="export">Unduh cadangan (.json)</button><label class="btn" style="cursor:pointer">Pulihkan dari cadangan<input type="file" accept="application/json,.json" data-bind="import" class="sr-only"></label></div>' +
        (showBackup ? '<p class="muted" style="font-size:15px">Kalau unduhan tidak berjalan di tampilan ini, salin teks di bawah dan simpan di file catatan.</p><label class="sr-only" for="backup-text">Teks cadangan</label><textarea class="write" id="backup-text" readonly>' + esc(JSON.stringify(DB)) + '</textarea><div><button type="button" class="btn btn-small" data-act="copyBackup">Salin teks cadangan</button></div>' : '') +
        '<details class="model"><summary>Pulihkan dari teks cadangan</summary><label class="sr-only" for="restore-text">Teks cadangan</label><textarea class="write" id="restore-text" placeholder="Tempel teks cadangan di sini"></textarea><div style="margin-top:10px"><button type="button" class="btn btn-small" data-act="restoreText">Pulihkan</button></div></details>') +
      dc('🗑️', 'd-r', 'Hapus data', '<p class="muted" style="font-size:15px">Menghapus semua akun dan kemajuan belajar di browser ini. Tidak bisa dibatalkan.</p>' +
        (confirmReset ? '<div class="btn-row"><button type="button" class="btn btn-primary" style="background:#A3200B" data-act="reset">Ya, hapus semuanya</button><button type="button" class="btn" data-act="cancelReset">Batal</button></div>' : '<div><button type="button" class="btn" data-act="askReset">Hapus semua data</button></div>')) +
      '</div></main>' + FOOT;
  }
  let QZ = { tab: 'sp', s: { sp: { open: {}, pick: {} }, pc: { open: {}, pick: {} } }, big: false, fresh: true, fx: null, last: null };
  window.addEventListener('hashchange', () => { QZ.fresh = true; QZ.fx = null; });
  function quizNow() {
    const tops = (window.GRAMMAR && window.GRAMMAR.quiz && window.GRAMMAR.quiz.topics) || [];
    const T = tops.find((x) => x.id === QZ.tab) || tops[0];
    if (T && !QZ.s[T.id]) QZ.s[T.id] = { open: {}, pick: {} };
    return { T, st: T ? QZ.s[T.id] : null, tops };
  }
  /* tombol topik kuis: baris kelompok waktu, lalu tense di kelompok yang dipilih */
  function qzTabs(tops, Q) {
    const groups = [];
    tops.forEach((t) => { const g = t.group || 'Present'; let x = groups.find((y) => y.g === g); if (!x) groups.push(x = { g: g, list: [] }); x.list.push(t); });
    const cur = groups.find((x) => x.list.indexOf(Q) >= 0) || groups[0];
    const btn = (id, label, on, cls) => '<button type="button" class="qz-tab' + cls + '" data-act="qzTab" data-t="' + id + '" aria-pressed="' + on + '" aria-selected="' + on + '">' + esc(label) + '</button>';
    return '<nav class="qz-groups" aria-label="Pilih topik kuis"><div class="qz-tabs qz-gtabs">' + groups.map((x) => btn(x === cur ? Q.id : x.list[0].id, x.g, x === cur, ' qz-gtab')).join('') + '</div>' +
      '<div class="qz-tabs">' + cur.list.map((t) => btn(t.id, t.label, t === Q, '')).join('') + '</div></nav>';
  }

  function kuisView() {
    const { T: Q, st, tops } = quizNow();
    if (!Q) return header(['kuis']) + '<main id="main" class="page narrow"><p>Kuis belum tersedia.</p></main>' + FOOT;
    const n = Q.items.length;
    const picked = Object.keys(st.pick).length;
    const enter = QZ.fresh; QZ.fresh = false;
    const fx = QZ.fx; QZ.fx = null;
    const rightN = Q.items.filter((it, i) => st.pick[i] === it.answer).length;
    const done = picked === n;
    const goodAll = done && rightN / n >= 0.8;
    const items = Q.items.map((it, i) => {
      const open = !!st.open[i];
      const pk = st.pick[i];
      const parts = it.q.split('___');
      const hasBlank = it.q.indexOf('___') >= 0;
      const blank = hasBlank ? '<span class="qz-blank' + (open ? ' on' : '') + '">' + (open ? esc(it.options[it.answer]) : '') + '</span>' : '';
      const opts = it.options.map((o, oi) => {
        let cls = 'qz-opt';
        if (open) cls += oi === it.answer ? ' right' : (oi === pk ? ' wrong' : ' dim');
        return '<button type="button" class="' + cls + '" data-act="qzPick" data-i="' + i + '" data-o="' + oi + '"' + (open ? ' disabled' : '') + '><i aria-hidden="true">' + String.fromCharCode(65 + oi) + '</i><span>' + esc(o) + '</span>' + (open && oi === it.answer ? '<b class="qz-ck" aria-hidden="true">✓</b>' : '') + '</button>';
      }).join('');
      let ans = '';
      let stamp = '';
      if (open) {
        const head = pk === undefined ? 'Jawabannya' : (pk === it.answer ? 'Tepat!' : 'Belum tepat. Jawabannya');
        ans = '<div class="qz-ans" role="status"><p class="qz-ansh">' + head + ': <b>' + String.fromCharCode(65 + it.answer) + '. ' + esc(it.options[it.answer]) + '</b></p>' + (it.rule ? fmlChips(it.rule) : '') +
          '<div class="ent-tip"><span class="ent-tip-ico" aria-hidden="true">💡</span><p>' + rich(it.why) + '</p></div></div>';
        stamp = pk === undefined ? '<span class="qz-stamp seen" aria-hidden="true">Dilihat</span>' : (pk === it.answer ? '<span class="qz-stamp right" aria-hidden="true">✓ Benar</span>' : '<span class="qz-stamp wrong" aria-hidden="true">Belum tepat</span>');
      }
      const setHead = Q.sets && (i === 0 || Q.items[i - 1].set !== it.set)
        ? '<li class="qz-set"><span class="qz-set-t">' + esc(Q.sets[it.set]) + '</span><button type="button" class="btn btn-small" data-act="qzSet" data-s="' + it.set + '">' +
          (Q.items.every((x, k) => x.set !== it.set || st.open[k]) ? 'Tutup set ini' : 'Buka jawaban set ini') + '</button></li>' : '';
      const state = open ? (pk === undefined ? ' is-seen' : (pk === it.answer ? ' is-right' : ' is-wrong')) : '';
      const isFx = fx && fx.i === i ? ' fx fx-' + fx.k : '';
      return setHead + '<li class="qz-q qt' + (i % 4) + state + isFx + '" style="--i:' + i + '">' + stamp + '<div class="qz-qh"><span class="qz-num">' + (i + 1) + '</span><p class="qz-text">' + esc(parts[0]) + blank + esc(parts[1] || '') + '</p></div>' +
        '<div class="qz-opts" role="group" aria-label="Pilihan jawaban nomor ' + (i + 1) + '">' + opts + '</div>' +
        (open ? '' : '<button type="button" class="btn btn-small qz-open" data-act="qzOpen" data-i="' + i + '">Buka jawaban</button>') + ans + '</li>';
    }).join('');
    const allOpen = Object.keys(st.open).length === n;

    /* jalur kemajuan: satu pil per soal */
    let firstOpen = -1;
    let pills = '';
    for (let i = 0; i < n; i++) {
      const pk = st.pick[i];
      let c = '';
      if (pk !== undefined) c = pk === Q.items[i].answer ? 'done' : 'miss';
      else if (st.open[i]) c = 'seen';
      else if (firstOpen < 0) { firstOpen = i; c = 'now'; }
      pills += '<i class="' + c + '"></i>';
    }
    const bar = '<div class="qz-bar" role="status" aria-live="polite"><div class="qx-track" aria-hidden="true">' + pills + '</div><div class="qx-chips"><span class="qx-chip"><span aria-hidden="true">✏️</span>' + picked + ' dari ' + n + '</span>' +
      '<span class="qx-chip star"><span aria-hidden="true">⭐</span>' + rightN + ' benar</span>' + (done ? '<button type="button" class="qx-chip qz-goto" data-act="qzGoScore">Lihat skor ↓</button>' : '') + '</div></div>';

    /* maskot di bagian atas */
    const mood = done ? (goodAll ? 'right' : 'think') : (QZ.last === 'right' ? 'right' : (QZ.last === 'wrong' ? 'wrong' : 'think'));
    const m = mood === 'right' ? 'happy' : (mood === 'wrong' ? 'oops' : 'think');
    let say;
    if (done) say = rightN === n ? 'Sempurna! Semua jawabanmu benar!' : (goodAll ? 'Luar biasa! Kamu sudah paham materi ini.' : 'Kuis selesai! Baca lagi penjelasannya, lalu coba ulang.');
    else if (QZ.last === 'right') say = ['Keren!', 'Mantap!', 'Pintar!', 'Hebat!', 'Yeay, benar!'][picked % 5];
    else if (QZ.last === 'wrong') say = ['Hampir! Baca penjelasannya ya.', 'Tidak apa-apa, itu cara belajar.', 'Semangat! Coba soal berikutnya.'][picked % 3];
    else say = 'Ayo kerjakan! Pilih satu jawaban di tiap soal.';
    const fxHero = fx && (fx.k === 'right' || fx.k === 'wrong') ? ' fx-' + fx.k : '';

    const stars = (rightN / n) >= 0.8 ? 3 : ((rightN / n) >= 0.5 ? 2 : 1);
    const C = 2 * Math.PI * 52;
    const star = (on, k) => '<svg class="qs-star' + (on ? ' on' : '') + '" style="--k:' + k + '" viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" focusable="false"><path d="M24 4l6.2 13.2 14.4 1.8-10.6 9.9 2.7 14.3L24 36.2 11.3 43.2 14 28.9 3.4 19l14.4-1.8z" stroke-linejoin="round"/></svg>';
    const freshDone = done && fx && fx.done;
    const result = done ? '<section id="qz-result" class="card card-shadow stack qx qx-sum qz-result ext' + (goodAll ? '1' : '0') + (freshDone ? ' fresh' : '') + '" aria-labelledby="qz-result-h">' + qDeco() +
      '<div class="qs-mas qx-mas m-' + m + '" aria-hidden="true">' + qMascot(m, 120) + '</div>' +
      '<p class="qs-title">' + (rightN === n ? 'Sempurna!' : (goodAll ? 'Luar biasa!' : (rightN / n >= 0.5 ? 'Bagus sekali!' : 'Terus semangat!'))) + '</p><h2 id="qz-result-h" style="font-size:22px">Skor kuis ' + esc(Q.label) + '</h2>' +
      '<div class="qs-ring"><svg viewBox="0 0 120 120" width="190" height="190" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="52" class="qs-trk"/><circle cx="60" cy="60" r="52" class="qs-bar" style="stroke-dasharray:' + C.toFixed(1) + ';--off:' + (C * (1 - rightN / n)).toFixed(1) + '" transform="rotate(-90 60 60)"/></svg>' +
      '<p class="score">' + rightN + ' dari ' + n + '</p></div>' +
      '<div class="qs-stars" role="img" aria-label="' + stars + ' dari 3 bintang">' + [1, 2, 3].map((k) => star(k <= stars, k)).join('') + '</div>' +
      '<p class="qz-score qs-msg" role="status">Skormu: <b>' + rightN + ' dari ' + n + '</b></p>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary" data-act="qzReset">Ulangi kuis</button></div></section>' : '';

    return header(['kuis']) + '<main id="main" class="page quiz' + (QZ.big ? ' big' : '') + (enter ? ' qz-enter' : '') + '"><section class="qz-hero' + fxHero + '">' + qDeco() +
      '<div class="qz-hero-txt"><h1 id="main-title" tabindex="-1"><span class="t1">Basic</span> <span class="t2">Grammar</span> <span class="t3">Quiz</span></h1>' +
      qzTabs(tops, Q) +
      '<p class="qz-intro">' + esc(Q.intro) + '</p><div class="qz-tools">' +
      (allOpen ? '<button type="button" class="btn btn-small" data-act="qzReset">Tutup semua jawaban</button>' : '<button type="button" class="btn btn-small btn-primary" data-act="qzAll">Buka semua jawaban</button>') +
      '<button type="button" class="btn btn-small" data-act="toggleSound" aria-pressed="' + (soundOn() ? 'true' : 'false') + '">' + (soundOn() ? ICON.sound(18) + ' Suara hidup' : ICON.mute(18) + ' Suara mati') + '</button>' +
      '<button type="button" class="btn btn-small" data-act="qzBig" aria-pressed="' + (QZ.big ? 'true' : 'false') + '">' + (QZ.big ? 'Tulisan normal' : 'Tulisan besar') + '</button></div></div>' +
      '<div class="qz-mascot qx-mas m-' + m + '" aria-hidden="true"><p class="qz-says">' + esc(say) + '</p>' + qMascot(m, 120) + '</div></section>' +
      bar + '<ol class="qz-list">' + items + '</ol>' + result +
      '<section class="card card-shadow stack qz-cta"><h2>' + esc(Q.cta.title) + '</h2><p>' + esc(Q.cta.text) + '</p><div class="btn-row">' + (Q.cta.buttons || []).map((bt, bi) => '<a class="btn' + (bi === 0 ? ' btn-primary' : '') + '" href="' + bt[1] + '">' + esc(bt[0]) + '</a>').join('') + '</div></section></main>' + FOOT;
  }

  function buyView() {
    return header(['beli']) + '<main id="main" class="page narrow"><div class="card card-shadow stack lock-card"><h1 id="main-title" tabindex="-1" style="font-size:26px">Pembayaran belum tersedia di versi lokal</h1>' +
      '<p>Harga course: <strong>' + PLACEHOLDER_PRICE + '</strong> (belum ditentukan). Pembayaran lewat Midtrans dibuat di tahap berikutnya, dan diuji dulu di mode sandbox tanpa uang sungguhan.</p>' +
      '<p>Untuk mencoba semua pelajaran sekarang, aktifkan mode uji di halaman Data saya.</p>' +
      '<div class="btn-row" style="justify-content:center"><a class="btn btn-primary" href="#data">Buka Data saya</a><a class="btn" href="' + (user() ? '#dashboard' : '#beranda') + '">Kembali</a></div></div></main>' + FOOT;
  }

  /* ---------- router dan render ---------- */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    let parts = raw.split('-').filter(Boolean);
    if (parts[0] === 'beranda') parts = [];
    return { parts: parts, query: { lesson: parts[0] === 'masuk' ? (parts[1] || '') : '' } };
  }
  let pendingScroll = null;
  function render(opts) {
    if (RD.rec || RD.ask) { rdAbort(); RD.ask = null; }
    if (window.PedeReading) window.PedeReading.stop();
    opts = opts || {};
    const y = window.scrollY;
    const r = parseRoute();
    const p = r.parts;
    let html; let title = 'pedeinggris';
    if (p.length === 0) { html = landing(); }
    else if (p[0] === 'masuk') { html = authView(r.query); title = 'Masuk | pedeinggris'; }
    else if (p[0] === 'dashboard') { if (!user()) { location.replace('#masuk'); return; } html = dashboard(); title = 'Beranda | pedeinggris'; }
    else if (p[0] === 'grammar') { if (!user()) { location.replace('#masuk'); return; } html = dashboard('grammar'); title = 'Grammar | pedeinggris'; }
    else if (p[0] === 'pelajaran') { html = lessonView(p[1], p[2]); const l = lessonById(p[1]); if (l) title = l.title + ' | pedeinggris'; }
    else if (p[0] === 'reading') {
      const v = window.PedeReading.view(p[1], { header: header, FOOT: FOOT, esc: esc, pgHero: pgHero, normWords: normWords, alignWords: alignWords, isNear: isNear, speechCtor: SR_CTOR, errText: rdErrText, user: user, store: store, save: save, toast: toast, stopAudio: stopAudio, back: ICON.back(22), lang: () => ACCENTS[accentKey()].lang, micOk: () => !!DB.micAck, micAllow: () => { DB.micAck = true; save(); } });
      if (v.redirect) { location.replace(v.redirect); return; }
      html = v.html; title = v.title;
    }
    else if (p[0] === 'kuis') { html = kuisView(); title = 'Basic Grammar Quiz | pedeinggris'; }
    else if (p[0] === 'laporan') { if (!user()) { location.replace('#masuk'); return; } html = reportView(); title = 'Laporan hasil belajar | pedeinggris'; }
    else if (p[0] === 'data') { html = dataView(); title = 'Data saya | pedeinggris'; }
    else if (p[0] === 'beli') { html = buyView(); title = 'Beli course | pedeinggris'; }
    else { location.replace('#beranda'); return; }
    if (html === '') return;
    const oldVids = {};
    document.querySelectorAll('#app video.lesson-video').forEach((v) => { oldVids[v.getAttribute('data-src')] = { el: v, play: !v.paused }; });
    document.getElementById('app').innerHTML = html;
    document.querySelectorAll('#app video.lesson-video').forEach((nv) => {
      const o = oldVids[nv.getAttribute('data-src')];
      if (o) { nv.replaceWith(o.el); delete oldVids[nv.getAttribute('data-src')]; if (o.play) { try { const pr = o.el.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) { /* abaikan */ } } }
    });
    Object.keys(oldVids).forEach((k) => { try { oldVids[k].el.pause(); } catch (e) { /* abaikan */ } });
    document.title = title;
    document.body.classList.toggle('is-landing', p.length === 0);
    document.body.classList.toggle('quiz-big', p[0] === 'kuis' && QZ.big);
    { const gl = p[0] === 'pelajaran' ? lessonById(p[1]) : null; document.body.classList.toggle('gram', !!(gl && courseOf(gl) === COURSES.grammar)); }
    if (p[0] === 'pelajaran' && document.body.classList.contains('gram') && P && (P.key === 'pelajari' || P.key === 'pahami')) foldInit(P.id + ':' + P.key);
    applyHeard();
    refreshStudyUI();
    cbInit();
    if (opts.keepScroll) window.scrollTo(0, y);
    else {
      window.scrollTo(0, 0);
      const h = $('#main-title');
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    }
    if (pendingScroll) { const t = document.getElementById(pendingScroll); pendingScroll = null; if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    if (opts.focusFeedback) { const f = $('#feedback'); if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } setTimeout(() => { try { f.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* abaikan */ } }, 120); } }
  }

  /* ---------- aksi ---------- */
  function applyBackup(text) {
    try {
      const data = JSON.parse(String(text));
      if (!data || typeof data.accounts !== 'object') throw new Error('format');
      DB = Object.assign({ accounts: {}, session: null, testMode: false }, data); save(); P = null;
      toast('Cadangan berhasil dipulihkan.'); render({ keepScroll: true });
    } catch (err) { toast('Teks cadangan tidak dikenali.'); }
  }
  function currentLessonStep() {
    const lesson = lessonById(P.id);
    const step = STEPS.find((s) => s.key === P.key);
    return { lesson: lesson, step: step, exs: lesson[step.src] };
  }
  function evaluate(correct) {
    P.status = correct ? 'right' : 'wrong';
    if (P.results[P.exIdx] === undefined) P.results[P.exIdx] = correct;
    P.fx = correct ? 'right' : 'wrong';
    sfx(correct);
    render({ keepScroll: true, focusFeedback: true });
    if (correct) setTimeout(() => burst(document.querySelector('.opt.right') || document.getElementById('feedback'), 26), 60);
  }
  function saveEx() {
    fsSync();
    if (P.status === null) { const inp = $('#fill-input'); if (inp) P.value = inp.value; }
    P.states[P.exIdx] = { status: P.status, picked: P.picked, value: P.value, placed: P.placed.slice() };
  }
  /* soal yang dijawab salah, untuk ditampilkan di hasil dan laporan */
  function wrongList(exs) {
    const out = [];
    const full = (x) => (x.before ? x.before + ' ' : '') + x.answers[0] + (x.after ? ' ' + x.after : '');
    exs.forEach((ex, i) => {
      if (P.results[i] !== false) return;
      if (ex.type === 'fillset') {
        const fs = fsState(i);
        ex.items.forEach((it, k) => { if (fs.first[k] === false) out.push({ q: it.q || ex.q, a: full(it) }); });
      } else out.push({ q: ex.q, a: ex.type === 'mc' ? ex.options[ex.answer] : (ex.type === 'fill' ? full(ex) : ex.answer) });
    });
    return out;
  }
  function recordScore(cx) {
    const right = P.results.filter(Boolean).length;
    const p = prog(cx.lesson.id);
    const prev = p.scores[cx.step.key] || {};
    p.scores[cx.step.key] = { right: right, total: cx.exs.length, attempts: (prev.attempts || 0) + 1, best: Math.max(prev.best || 0, right), wrong: wrongList(cx.exs) };
    save();
  }
  /* kata penyemangat, kesimpulan, dan saran menurut persentase benar */
  function adviceOf(pc) {
    if (pc === 100) return ['Sempurna! Usahamu terbayar, pertahankan ya.', 'Semua jawabanmu benar. Materi ini sudah kamu kuasai.', 'Lanjut ke materi berikutnya, dan coba buat 3 kalimat sendiri dari materi ini.'];
    if (pc >= 80) return ['Hebat! Tinggal sedikit lagi sampai sempurna.', 'Pemahamanmu sudah kuat, hanya ada sedikit yang keliru.', 'Baca lagi soal yang salah, lalu lanjut ke materi berikutnya.'];
    if (pc >= 60) return ['Bagus, kamu sudah setengah jalan lebih. Terus semangat!', 'Dasarnya sudah paham, tetapi beberapa aturan masih tertukar.', 'Buka lagi langkah Pahami, perhatikan bagian kesalahan yang sering terjadi, lalu ulangi besok.'];
    return ['Tidak apa-apa salah, itu bagian dari belajar. Kamu pasti bisa!', 'Materi ini belum nempel, jadi perlu dipelajari sekali lagi pelan-pelan.', 'Mulai dari langkah Pelajari, dengarkan contohnya sambil ditirukan, baru kerjakan latihan lagi.'];
  }
  function adviceHTML(pc) {
    const a = adviceOf(pc);
    return '<dl class="rpa"><div><dt>💪 Semangat</dt><dd>' + a[0] + '</dd></div><div><dt>📌 Kesimpulan</dt><dd>' + a[1] + '</dd></div><div><dt>💡 Saran</dt><dd>' + a[2] + '</dd></div></dl>';
  }
  function wrongHTML(list, label) {
    if (!list || !list.length) return '';
    return '<details class="rpa-wrong"><summary>' + esc(label) + ' (' + list.length + ')</summary><ul>' + list.map((w) => '<li><span>' + esc(w.q) + '</span><b>Jawaban benar: ' + esc(w.a) + '</b></li>').join('') + '</ul></details>';
  }
  function gotoEx(i) {
    saveEx();
    P.exIdx = i;
    const st = P.states[i] || { status: null, picked: null, value: '', placed: [] };
    P.status = st.status; P.picked = st.picked; P.value = st.value; P.placed = st.placed.slice();
    P.enter = true; render();
  }
  function goStep(lesson, key) { location.hash = '#pelajaran-' + lesson.id + '-' + key; }
  function markStep(lesson, key) { prog(lesson.id).stepsDone[key] = true; save(); }

  function toggleMenu(force) {
    const h = document.getElementById('sitehdr'); if (!h) return;
    const open = typeof force === 'boolean' ? force : !h.classList.contains('open');
    h.classList.toggle('open', open);
    const b = h.querySelector('.nav-toggle');
    if (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu'); }
  }
  function closeDD(except) {
    document.querySelectorAll('.nav-dd.open').forEach((d) => {
      if (d === except) return;
      d.classList.remove('open');
      const b = d.querySelector('.nav-dd-btn'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const b = document.querySelector('.nav-dd.open .nav-dd-btn');
      toggleMenu(false); closeDD();
      if (b) b.focus();
    }
  });

  document.addEventListener('click', function (e) {
    const dd = e.target.closest('.nav-dd');
    closeDD(dd);
    if (dd && e.target.closest('.nav-dd-btn')) {
      const open = dd.classList.toggle('open');
      e.target.closest('.nav-dd-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    if (e.target.closest('#sitehdr .nav a, #sitehdr .nav [data-scroll]')) toggleMenu(false);
    /* logo: kalau sudah di halaman utama, alamatnya tidak berubah, jadi gulir sendiri ke atas */
    if (e.target.closest('#sitehdr a.logo')) {
      toggleMenu(false);
      if (!parseRoute().parts.length) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    }
    const sc = e.target.closest('[data-scroll]');
    if (sc) {
      e.preventDefault();
      const id = sc.getAttribute('data-scroll');
      if (parseRoute().parts.length) { pendingScroll = id; location.hash = '#beranda'; }
      else { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    if (!e.target.closest('button, a, summary, input, select, textarea, label')) {
      const fl = e.target.closest('.ent-ex li.flip');
      if (fl && fl.closest('#main')) { fl.classList.toggle('rev'); return; }
    }
    if (document.body.classList.contains('hide-id') && !e.target.closest('button, a, summary, input, select, textarea, label')) {
      const it = e.target.closest('.phr li, .ent-ex li, .ent-head, .dlg-line, .bub, .qa, .vt, .tw, tbody tr');
      if (it && it.closest('#main') && !it.closest('.mq, .fc-stage')) { it.classList.toggle('rev'); return; }
    }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (act === 'testi') { const tr = document.querySelector('.testi-track'); const c = tr && tr.querySelector('.testi-card'); if (c) { const step = c.getBoundingClientRect().width + 20; const d = Number(el.getAttribute('data-dir')); const max = tr.scrollWidth - tr.clientWidth; let x = tr.scrollLeft + d * step; if (d > 0 && tr.scrollLeft >= max - 4) x = 0; else if (d < 0 && tr.scrollLeft <= 4) x = max; tr.scrollTo({ left: x, behavior: 'smooth' }); } return; }
    if (act === 'say') { const fl = el.closest('.ent-ex li.flip'); if (fl) fl.classList.add('rev'); speakText(el.getAttribute('data-text'), el); return; }
    if (act === 'spellx') { speakSpell(el.getAttribute('data-w'), el); return; }
    if (act === 'spellslow') { speakSpell(el.getAttribute('data-w'), el, SLOW_RATE); return; }
    if (act === 'qAccent') {
      DB.accent = el.getAttribute('data-v') === 'gb' ? 'gb' : 'us'; save();
      if (P) fsSync();
      render({ keepScroll: true });
      return;
    }
    if (act === 'sayx') { speakText(el.getAttribute('data-text'), el); return; }
    if (act === 'toggleHide') {
      DB.hideId = !DB.hideId; save();
      document.querySelectorAll('.rev').forEach((x) => x.classList.remove('rev'));
      refreshStudyUI(); return;
    }
    if (act === 'mq') {
      const k = el.getAttribute('data-k'); const qi = Number(el.getAttribute('data-q')); const oi = Number(el.getAttribute('data-i'));
      if (!MQ[k] || !P) return;
      P.mq[k] = P.mq[k] || {};
      if (P.mq[k][qi] !== undefined) return;
      P.mq[k][qi] = oi; sfx(oi === 0); refreshMq(k); return;
    }
    if (act === 'mqReset') { const k = el.getAttribute('data-k'); if (P) P.mq[k] = {}; refreshMq(k); return; }
    if (/^rv(Toggle|All)$/.test(act)) { if (P) revealAct(act, el.getAttribute('data-k'), el.getAttribute('data-v'), Number(el.getAttribute('data-i'))); return; }
    if (/^clk(New|Step|StepSet|Fmt|Face|Tebak|Reveal|Full)$/.test(act)) { if (P) clockAct(act, el.getAttribute('data-k'), el.getAttribute('data-v')); return; }
    if (/^fc(Mode|Flip|Prev|Next|Dir|Shuffle|Only|Reset|Know)$/.test(act)) { if (P) cardAct(act, el.getAttribute('data-k'), el.getAttribute('data-v')); return; }
    if (act === 'letter') { const L = el.getAttribute('data-l'); speakClip('letter-' + L.toLowerCase(), letterSound(L) || L, el); return; }
    if (act === 'setAccent') { DB.accent = el.getAttribute('data-v') === 'gb' ? 'gb' : 'us'; save(); refreshAudioUI(); applyIpa(); speakText(SAMPLE, null); return; }
    if (act === 'setSpeaker') { DB['speaker_' + accentKey()] = el.getAttribute('data-v'); save(); refreshAudioUI(); speakText(SAMPLE, null); return; }
    if (act === 'setSpeed') { DB.speed = SPEEDS[el.getAttribute('data-v')] ? el.getAttribute('data-v') : 'slow'; save(); refreshAudioUI(); speakText(SAMPLE, null); return; }
    if (act === 'nextVoice') {
      const acc = accentKey(); const list = voicesFor(acc);
      if (list.length > 1) { const i = Math.max(0, list.indexOf(chosenVoice(acc))); DB['voice_' + acc] = list[(i + 1) % list.length].name; save(); refreshAudioUI(); }
      speakText(SAMPLE, null); return;
    }
    if (act === 'testVoice') { speakText(SAMPLE, null); return; }
    if (act === 'spell') { speakSpell(el.getAttribute('data-w'), el); return; }
    if (act === 'qzTab') { QZ.tab = el.getAttribute('data-t'); QZ.fresh = true; QZ.last = null; render({ keepScroll: false }); return; }
    if (act === 'qzOpen') { const oi = Number(el.getAttribute('data-i')); quizNow().st.open[oi] = true; QZ.fx = { i: oi, k: 'reveal' }; sfx('reveal'); render({ keepScroll: true }); return; }
    if (act === 'qzPick') {
      const qi = Number(el.getAttribute('data-i')); const q = quizNow(); const pv = Number(el.getAttribute('data-o'));
      const ok = pv === q.T.items[qi].answer;
      q.st.pick[qi] = pv; q.st.open[qi] = true;
      const doneNow = Object.keys(q.st.pick).length === q.T.items.length;
      QZ.fx = { i: qi, k: ok ? 'right' : 'wrong', done: doneNow }; QZ.last = ok ? 'right' : 'wrong';
      sfx(ok);
      if (doneNow) setTimeout(() => sfx('finish'), 650);
      render({ keepScroll: true });
      if (ok) setTimeout(() => burst(document.querySelector('.qz-q.fx .qz-opt.right'), 24), 60);
      if (doneNow) setTimeout(() => burst(null, 46), 700);
      return;
    }
    if (act === 'qzGoScore') { const r = document.getElementById('qz-result'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (act === 'qzSet') {
      const q = quizNow(); const sidx = Number(el.getAttribute('data-s')); const its = q.T.items;
      const allOn = its.every((x, k) => x.set !== sidx || q.st.open[k]);
      its.forEach((x, k) => { if (x.set === sidx) { if (allOn) { delete q.st.open[k]; delete q.st.pick[k]; } else q.st.open[k] = true; } });
      if (!allOn) sfx('reveal');
      render({ keepScroll: true }); return;
    }
    if (act === 'qzAll') { const q = quizNow(); q.T.items.forEach((_, i) => { q.st.open[i] = true; }); sfx('reveal'); render({ keepScroll: true }); return; }
    if (act === 'qzReset') { const q = quizNow(); q.st.open = {}; q.st.pick = {}; QZ.last = null; QZ.fx = null; QZ.fresh = true; render({ keepScroll: !el.closest('.qz-result') }); return; }
    if (act === 'qzBig') { QZ.big = !QZ.big; render({ keepScroll: true }); return; }
    if (act === 'cbGo') { cbSet(Number(el.getAttribute('data-i'))); return; }
    if (act === 'cbToggle') { CB.hold = !CB.hold; const c = document.getElementById('cb'); if (c) c.classList.toggle('hold', CB.hold); el.setAttribute('aria-pressed', String(CB.hold)); el.textContent = CB.hold ? 'Putar animasi' : 'Jeda animasi'; return; }
    if (act === 'demo') { demoPick = Number(el.getAttribute('data-i')); render({ keepScroll: true }); return; }
    if (act === 'toggleSound') { DB.sound = !soundOn(); save(); if (soundOn()) sfx(true); render({ keepScroll: true }); toast(soundOn() ? 'Efek suara jawaban hidup.' : 'Efek suara jawaban mati.'); return; }
    if (act === 'printReport') { try { window.print(); } catch (e) { toast('Cetak tidak tersedia di tampilan ini. Coba buka halaman ini langsung di browser.'); } return; }
    if (act === 'rdRec') { rdStart(Number(el.getAttribute('data-i'))); return; }
    if (act === 'rdRecWord') { rdStart(Number(el.getAttribute('data-i')), Number(el.getAttribute('data-k'))); return; }
    if (act === 'rdStop') { if (RD.rec) { try { RD.rec.stop(); } catch (e) { rdAbort(); rdRender(); } } return; }
    if (act === 'rdAck') { const q = RD.ask; DB.micAck = true; save(); RD.ask = null; if (q) rdStart(q.i, q.k); return; }
    if (act === 'rdAckNo') { RD.ask = null; rdRender(); return; }
    if (act === 'rdManual') { const i = Number(el.getAttribute('data-i')); const p = prog(P.id); if (!p.apply.reads) p.apply.reads = {}; if (p.apply.reads[i]) delete p.apply.reads[i]; else p.apply.reads[i] = { attempts: 0, best: null, manual: true }; save(); rdRender(); return; }
    if (act === 'rdSlow') { const t = el.getAttribute('data-text'); speakClip(clipSlug(t), prepText(t), el, SLOW_RATE); return; }
    if (act === 'theme') { const r = document.documentElement; const t = r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; r.setAttribute('data-theme', t); try { localStorage.setItem('pi-theme', t); } catch (e) { } return; }
    if (act === 'menu') { toggleMenu(); return; }
    if (act === 'logout') { DB.session = null; save(); P = null; location.hash = '#beranda'; render(); return; }
    if (act === 'export') {
      try {
        const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'cadangan-yang-penting-inggris-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      } catch (err) { /* unduhan tidak tersedia */ }
      showBackup = true; render({ keepScroll: true });
      toast('Cadangan disiapkan. Cek unduhan, atau salin teks di bawah.');
      return;
    }
    if (act === 'copyBackup') {
      const ta = $('#backup-text');
      try { navigator.clipboard.writeText(JSON.stringify(DB)).then(() => toast('Teks cadangan disalin.'), () => { if (ta) { ta.select(); } toast('Blok teks lalu tekan Ctrl+C untuk menyalin.'); }); }
      catch (err) { if (ta) { ta.select(); } toast('Blok teks lalu tekan Ctrl+C untuk menyalin.'); }
      return;
    }
    if (act === 'restoreText') { const ta = $('#restore-text'); applyBackup(ta ? ta.value : ''); return; }
    if (act === 'askReset') { confirmReset = true; render({ keepScroll: true }); return; }
    if (act === 'cancelReset') { confirmReset = false; render({ keepScroll: true }); return; }
    if (act === 'reset') {
      DB = { accounts: {}, session: null, testMode: false }; GUEST.progress = {}; P = null; confirmReset = false; save();
      toast('Semua data sudah dihapus.'); location.hash = '#beranda'; render(); return;
    }
    if (!P) return;

    const cx = currentLessonStep();
    const ex = cx.exs[P.exIdx];
    if (act === 'fsCheck') {
      const i = Number(el.getAttribute('data-i'));
      const fs = fsState(P.exIdx);
      fsSync();
      if (!norm(fs.v[i] || '')) { toast('Isi jawabanmu dulu.'); const inp = document.querySelector('.fs-input[data-i="' + i + '"]'); if (inp) inp.focus(); return; }
      const it = ex.items[i];
      const ok = it.answers.some((a) => norm(a) === norm(fs.v[i]));
      fs.st[i] = ok ? 'right' : 'wrong';
      if (fs.first[i] === undefined) fs.first[i] = ok;
      if (ex.items.every((_, k) => fs.first[k] !== undefined) && P.results[P.exIdx] === undefined) P.results[P.exIdx] = ex.items.filter((_, k) => fs.first[k]).length / ex.items.length >= (ex.pass || 1);
      sfx(ok);
      render({ keepScroll: true });
      return;
    }
    if (act === 'choose') {
      if (P.status) return;
      const i = Number(el.getAttribute('data-i'));
      P.picked = i; evaluate(i === ex.answer); return;
    }
    if (act === 'pick') { if (P.status) return; P.placed.push(Number(el.getAttribute('data-t'))); render({ keepScroll: true }); return; }
    if (act === 'unpick') { if (P.status) return; P.placed.splice(Number(el.getAttribute('data-pos')), 1); render({ keepScroll: true }); return; }
    if (act === 'clear') { P.placed = []; render({ keepScroll: true }); return; }
    if (act === 'check') {
      if (P.status) return;
      if (ex.type === 'fill') {
        const input = $('#fill-input'); P.value = input ? input.value : '';
        if (!norm(P.value)) { toast('Isi jawabanmu dulu.'); if (input) input.focus(); return; }
        evaluate(ex.answers.some((a) => norm(a) === norm(P.value)));
      } else if (ex.type === 'order') {
        if (!P.placed.length) { toast('Susun kata-katanya dulu.'); return; }
        const got = norm(P.placed.map((ti) => ex.tokens[ti]).join(' '));
        evaluate(got === norm(ex.answer) || (ex.also || []).some((a) => norm(a) === got));
      }
      return;
    }
    if (act === 'prevEx') { if (P.exIdx > 0) gotoEx(P.exIdx - 1); return; }
    if (act === 'nextEx') {
      if (P.exIdx < cx.exs.length - 1) { gotoEx(P.exIdx + 1); return; }
      let miss = -1;
      for (let i = 0; i < cx.exs.length; i++) { if (P.results[i] === undefined) { miss = i; break; } }
      if (miss >= 0) { toast('Soal nomor ' + (miss + 1) + ' belum dijawab. Jawab dulu ya.'); gotoEx(miss); return; }
      saveEx(); recordScore(cx); P.summary = true; render();
      if (P.results.filter(Boolean).length / cx.exs.length >= 0.8) setTimeout(() => burst(document.querySelector('.qs-ring'), 40), 350);
      return;
    }
    if (act === 'redo') { P.enter = true; P.exIdx = 0; P.status = null; P.picked = null; P.value = ''; P.placed = []; P.results = []; P.states = {}; P.fs = {}; P.summary = false; P.sumSeen = false; render(); return; }
    if (act === 'finishEx') {
      const p = prog(cx.lesson.id);
      markStep(cx.lesson, cx.step.key);
      if (cx.step.key === 'ulas') { p.done = true; save(); P.complete = true; render(); }
      else goStep(cx.lesson, STEPS[STEPS.indexOf(cx.step) + 1].key);
      return;
    }
    if (act === 'nextStep') { markStep(cx.lesson, cx.step.key); goStep(cx.lesson, STEPS[STEPS.indexOf(cx.step) + 1].key); return; }
    if (act === 'prevStep') { goStep(cx.lesson, STEPS[STEPS.indexOf(cx.step) - 1].key); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('clk-lock') && P) { Object.keys(P.clock).forEach((k) => { if (P.clock[k].full) { P.clock[k].full = false; refreshClock(k); } }); document.body.classList.remove('clk-lock'); }
    if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('fs-input')) { e.preventDefault(); const b = e.target.closest('.fs-item').querySelector('[data-act="fsCheck"]'); if (b) b.click(); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'fill-input') { e.preventDefault(); const b = document.querySelector('[data-act="check"]'); if (b) b.click(); }
  });

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-bind') === 'apply-text' && P) {
      prog(P.id).apply.text = t.value; save();
    }
  });
  document.addEventListener('change', function (e) {
    const t = e.target;
    if (!t || !t.getAttribute) return;
    const bind = t.getAttribute('data-bind');
    if (bind === 'apply-check' && P) { prog(P.id).apply.checks[Number(t.getAttribute('data-i'))] = t.checked; save(); }
    else if (bind === 'voice') { DB['voice_' + accentKey()] = t.value; save(); refreshAudioUI(); speakText(SAMPLE, null); }
    else if (bind === 'test-mode') { DB.testMode = t.checked; save(); toast(t.checked ? 'Mode uji aktif: pelajaran premium terbuka.' : 'Mode uji dimatikan.'); }
    else if (bind === 'import' && t.files && t.files[0]) {
      const fr = new FileReader();
      fr.onload = function () { applyBackup(fr.result); };
      fr.readAsText(t.files[0]);
    }
  });

  document.addEventListener('submit', function (e) {
    const f = e.target;
    const kind = f.getAttribute && f.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    const next = f.getAttribute('data-next');
    const mailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
    if (kind === 'register') {
      const name = $('#reg-name').value.trim(); const email = $('#reg-email').value.trim().toLowerCase();
      const err = $('#reg-err');
      if (!name) { err.textContent = 'Isi nama panggilanmu dulu.'; return; }
      if (!mailOk(email)) { err.textContent = 'Tulis email dengan benar, contoh: nama@email.com'; return; }
      if (DB.accounts[email]) { err.textContent = 'Email ini sudah terdaftar di komputer ini. Silakan masuk di bawah.'; return; }
      DB.accounts[email] = { name: name, email: email, createdAt: new Date().toISOString(), progress: JSON.parse(JSON.stringify(GUEST.progress)) };
      DB.session = email; save(); P = null;
      location.hash = next || '#dashboard';
    } else {
      const email = $('#log-email').value.trim().toLowerCase();
      const err = $('#log-err');
      if (!DB.accounts[email]) { err.textContent = 'Email ini belum terdaftar di komputer ini. Buat akun gratis di atas.'; return; }
      DB.session = email; save(); P = null;
      location.hash = next || '#dashboard';
    }
  });

  window.addEventListener('hashchange', function () { render(); });
  /* dua tampilan terbuka bersamaan (mis. pratinjau komputer + HP): samakan data saat salah satunya menyimpan */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    try {
      const nd = JSON.parse(e.newValue || '');
      if (!nd || typeof nd !== 'object') return;
      const changed = nd.session !== DB.session || !!nd.testMode !== !!DB.testMode || (nd.sound !== false) !== soundOn();
      const audioChanged = nd.accent !== DB.accent || nd.speed !== DB.speed || nd.voice_us !== DB.voice_us || nd.voice_gb !== DB.voice_gb;
      DB = Object.assign({ accounts: {}, session: null, testMode: false }, nd);
      if (audioChanged) refreshAudioUI();
      refreshStudyUI();
      const first = parseRoute().parts[0] || '';
      if (changed || first === '' || first === 'dashboard' || first === 'data') render({ keepScroll: true });
    } catch (err) { /* abaikan */ }
  });
  document.addEventListener('toggle', function (e) { const d = e.target; if (d && d.matches && d.matches('details.ic-tip')) audioOpen = d.open; }, true);
  if (hasTTS()) {
    allVoices();
    try { window.speechSynthesis.addEventListener('voiceschanged', function () { refreshAudioUI(); }); } catch (e) { window.speechSynthesis.onvoiceschanged = refreshAudioUI; }
  }
  document.addEventListener('play', function (e) {
    const t = e.target;
    if (!t || t.tagName !== 'VIDEO') return;
    if (curAudio) { try { curAudio.pause(); } catch (err) { /* abaikan */ } curAudio = null; }
    try { if (hasTTS()) window.speechSynthesis.cancel(); } catch (err) { /* abaikan */ }
    document.querySelectorAll('.say.playing, .letter.playing, .listen-btn.playing').forEach((x) => x.classList.remove('playing'));
    document.querySelectorAll('video.lesson-video').forEach((v) => { if (v !== t && !v.paused) v.pause(); });
  }, true);
  render();
})();
