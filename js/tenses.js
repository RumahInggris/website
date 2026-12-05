/* ============================================================
   PEDE GRAMMAR: TENSES nomor 4 sampai 16
   (nomor 1 sampai 3 ada di grammar.js)

   Cara mengubah isi: ubah teks di antara tanda kutip.
   Kalimat berwarna ditulis per bagian, dipisah garis |
     S: subjek   V: kata kerja / kata bantu   O: objek
     A: keterangan   T: teks biasa
   Tanda ~ di dalam V memisahkan akhiran kata: V:cook~ing
   Soal: pilihan pertama pada mc adalah jawaban yang benar
   (website mengacak urutannya sendiri).
   ============================================================ */
(function () {
  'use strict';

  /* "S:She|V:has|V:cook~ing." menjadi kalimat berwarna */
  function m(src) {
    return src.split('|').map(function (part) {
      const k = part.charAt(0);
      let text = part.slice(2);
      const tail = /[.?!,]$/.test(text) ? text.slice(-1) : '';
      if (tail) text = text.slice(0, -1);
      return (k === 'T' ? text : '{{' + k + '|' + text.replace('~', '|') + '}}') + tail;
    }).join(' ');
  }
  const pair = function (x) { return [m(x[0]), x[1]]; };
  const plainText = function (src) { return m(src).replace(/\{\{[A-Za-z]\|([^{}]*)\}\}/g, function (_, t) { return t.replace('|', ''); }); };

  const VERB = {
    ing: {
      label: 'kata kerja + ing', end: 'Verb + ing', title: 'Cara menambah ing', sub: 'Ejaan kata kerja-ing',
      spell: [
        { tone: 'm', badge: '+ ing', title: 'Kebanyakan kata kerja', hint: 'Cukup tambah **ing** di belakang.', words: [['play', 'play', 'ing'], ['read', 'read', 'ing'], ['cook', 'cook', 'ing'], ['study', 'study', 'ing']] },
        { tone: 'y', badge: 'e → ing', title: 'Berakhir huruf e', hint: 'Buang **e**, lalu tambah **ing**.', words: [['make', 'mak', 'ing', 'e'], ['write', 'writ', 'ing', 'e'], ['dance', 'danc', 'ing', 'e'], ['take', 'tak', 'ing', 'e']] },
        { tone: 'c', badge: 'x2 + ing', title: 'Konsonan + vokal + konsonan', hint: '**Gandakan** huruf terakhir, lalu tambah **ing**.', words: [['run', 'runn', 'ing'], ['swim', 'swimm', 'ing'], ['sit', 'sitt', 'ing']] }
      ]
    },
    v2: {
      label: 'kata kerja V2', end: 'Verb 2 (V2)', title: 'Cara membentuk V2 beraturan', sub: 'Kata kerja dasar + ed',
      spell: [
        { tone: 'm', badge: '+ ed', title: 'Kebanyakan kata kerja', hint: 'Cukup tambah **ed** di belakang.', words: [['play', 'play', 'ed'], ['walk', 'walk', 'ed'], ['watch', 'watch', 'ed'], ['visit', 'visit', 'ed']] },
        { tone: 'y', badge: '+ d', title: 'Berakhir huruf e', hint: 'Cukup tambah **d**.', words: [['dance', 'dance', 'd'], ['bake', 'bake', 'd'], ['like', 'like', 'd']] },
        { tone: 'l', badge: 'y → ied', title: 'Konsonan + y', hint: 'Ganti **y** dengan **ied**.', words: [['study', 'stud', 'ied', 'y'], ['try', 'tr', 'ied', 'y'], ['cry', 'cr', 'ied', 'y']] }
      ],
      table: [['eat', 'ate', 'makan'], ['drink', 'drank', 'minum'], ['write', 'wrote', 'menulis'], ['go', 'went', 'pergi'], ['buy', 'bought', 'membeli'], ['fly', 'flew', 'terbang, menerbangkan'], ['sleep', 'slept', 'tidur'], ['see', 'saw', 'melihat'], ['make', 'made', 'membuat'], ['do', 'did', 'mengerjakan']]
    },
    v3: {
      label: 'kata kerja V3', end: 'Verb 3 (V3)', title: 'Cara membentuk V3 beraturan', sub: 'Kata kerja dasar + ed',
      spell: [
        { tone: 'm', badge: '+ ed', title: 'Kebanyakan kata kerja', hint: 'Cukup tambah **ed** di belakang.', words: [['play', 'play', 'ed'], ['walk', 'walk', 'ed'], ['clean', 'clean', 'ed'], ['paint', 'paint', 'ed']] },
        { tone: 'y', badge: '+ d', title: 'Berakhir huruf e', hint: 'Cukup tambah **d**.', words: [['dance', 'dance', 'd'], ['bake', 'bake', 'd'], ['like', 'like', 'd']] },
        { tone: 'l', badge: 'y → ied', title: 'Konsonan + y', hint: 'Ganti **y** dengan **ied**.', words: [['study', 'stud', 'ied', 'y'], ['try', 'tr', 'ied', 'y'], ['cry', 'cr', 'ied', 'y']] }
      ],
      table: [['eat', 'eaten', 'makan'], ['drink', 'drunk', 'minum'], ['write', 'written', 'menulis'], ['go', 'gone', 'pergi'], ['buy', 'bought', 'membeli'], ['build', 'built', 'membangun, membuat'], ['do', 'done', 'mengerjakan'], ['see', 'seen', 'melihat'], ['make', 'made', 'membuat'], ['sleep', 'slept', 'tidur']]
    },
    v1: { label: 'kata kerja dasar (V1)', end: 'Verb 1 (V1)' }
  };

  function question(a) {
    const t = a[0];
    if (t === 'mc') return { type: 'mc', part: 'Pilih yang benar', q: a[1], options: a[2].split('|'), answer: 0, why: a[3] };
    if (t === 'fill') return { type: 'fill', part: 'Isian', q: 'Lengkapi kalimatnya (artinya: ' + a[1] + ').', before: a[2], after: a[3], answers: a[4].split('|'), why: a[5] };
    if (t === 'order') return { type: 'order', part: 'Susun kalimat', q: 'Susun kata-kata menjadi kalimat yang benar (artinya: ' + a[2] + ').', tokens: a[1].split(' '), answer: a[1], why: a[3] };
    return { type: 'mc', part: 'Dengar', say: a[1], q: 'Dengarkan kalimatnya. Apa artinya?', options: a[2].split('|'), answer: 0, why: a[3] };
  }

  function build(s) {
    const V = VERB[s.verb];
    const chip = function (k, t) { return '{{' + k + '|' + t + '}}'; };
    const verbChip = chip('V', V.label);
    const rows = [];
    s.forms.forEach(function (f) {
      rows.push({ label: 'Positif', parts: [[f.s, 's'], [f.pos, 'a'], [V.label, 'x']], ex: m(s.pos[rows.length % s.pos.length][0]) });
    });
    s.forms.forEach(function (f, i) {
      rows.push({ label: 'Negatif', parts: [[f.s, 's'], [f.neg, 'a'], [V.label, 'x']], ex: m(s.neg[i % s.neg.length][0]) });
    });
    const qParts = [[s.qFirst, 'a'], ['subjek', 's']];
    if (s.qRest) qParts.push([s.qRest, 'a']);
    qParts.push([V.label, 'x']);
    rows.push({ label: 'Tanya', parts: qParts, ex: m(s.ask[0][0]) });
    rows.push({ label: 'Tanya', parts: [['Kata tanya', 'adv']].concat(qParts), ex: m(s.wh[0][0]) });

    const posRumus = s.forms.map(function (f) { return ['Rumus', chip('S', f.s) + ' + ' + chip('V', f.pos) + ' + ' + verbChip]; });
    const negRumus = s.forms.map(function (f) { return ['Rumus', chip('S', f.s) + ' + ' + chip('V', f.neg) + ' + ' + verbChip]; });
    const askRumus = chip('V', s.qFirst) + ' + ' + chip('S', 'subjek') + (s.qRest ? ' + ' + chip('V', s.qRest) : '') + ' + ' + verbChip + '?';

    const entries = [{ title: '1. Kalimat positif', id: 'Cara menyusun kalimat positif', rows: posRumus.concat([['Penjelasan', s.posTip]]), ex: s.pos.map(pair) }];
    if (V.spell) {
      entries.push({ title: '2. ' + V.title, id: V.sub, spell: V.spell, ex: s.examples.slice(0, 3).map(pair) });
    }
    let n = entries.length;
    entries.push({ title: (++n) + '. Kalimat negatif', id: 'Tambahkan not', rows: negRumus.concat([['Penjelasan', s.negTip]]), ex: s.neg.map(pair) });
    entries.push({ title: (++n) + '. Pertanyaan', id: s.qFirst + ' pindah ke depan subjek', rows: [['Rumus', askRumus], ['Jawaban singkat', s.short], ['Penjelasan', s.askTip]], ex: s.ask.map(pair) });
    entries.push({ title: (++n) + '. Kata tanya', id: 'what, where, why, how long', rows: [['Rumus', chip('A', 'Kata tanya') + ' + ' + askRumus], ['Kata tanya', 'what = apa · where = di mana · why = mengapa · how long = berapa lama'], ['Penjelasan', 'Letakkan kata tanya ==di depan==, lalu susun seperti pertanyaan biasa.']], ex: s.wh.map(pair) });

    const understand = [
      { t: 'key', label: 'Inti materi', text: s.core },
      { t: 'formula', end: V.end, title: 'Rumus inti dalam satu pandangan', rows: rows },
      { t: 'table', g: true, title: 'Kata bantu mengikuti subjek', head: ['Subjek', 'Kata bantu', 'Contoh'], say: [2], rows: s.forms.map(function (f, i) { return [chip('S', f.s), chip('V', f.pos) + ' + ' + chip('e', V.label), m(s.pos[i % s.pos.length][0])]; }) },
      { t: 'entries', g: true, title: 'Aturan ' + s.title, items: entries }
    ];
    if (V.table) {
      understand.push({ t: 'table', g: true, title: 'Kata kerja tidak beraturan: dasar (V1) dan ' + s.verb.toUpperCase(), head: ['Dasar (V1)', s.verb.toUpperCase(), 'Arti'], rows: V.table.map(function (r) { return [chip('V', r[0]), chip('V', r[1]), r[2]]; }) });
    }
    understand.push({ t: 'fix', side: true, title: 'Kesalahan yang sering terjadi', hint: 'Cek kata bantunya lengkap atau tidak, lalu cek bentuk kata kerjanya.', items: s.fixes.map(function (f) { return [f[0], m(f[1]), f[2]]; }) });
    understand.push({ t: 'key', label: 'Ingat ini', text: s.remember });

    const tones = ['y', 'm', 'l'];
    const learn = [
      { t: 'text', g: true, html: '<strong>' + s.title + '</strong> ' + s.intro + ' Tekan tombol speaker untuk mendengar contohnya.' },
      { t: 'rolekey', aux: s.aux, title: 'Kunci warna kalimat', example: m(s.pos[0][0]), note: s.note },
      { t: 'explain', title: 'Kapan memakai ' + s.title + '?', lead: s.lead, points: s.uses.map(function (u, i) { return { icon: u[0], tone: tones[i], title: u[1], text: u[2], ex: m(u[3]) }; }), note: 'Tips: ' + s.tip },
      { t: 'phrases', g: 'y', title: 'A. Contoh kalimat', items: s.examples.slice(0, 3).map(pair) },
      { t: 'phrases', g: 'm', title: 'B. Contoh lainnya', items: s.examples.slice(3).map(pair) },
      { t: 'table', adv: true, title: 'Kata penanda yang sering muncul', head: ['Kata', 'Artinya'], say: [0], rows: s.signals.map(function (w) { return [chip('A', w[0]), w[1]]; }) },
      { t: 'table', g: true, title: 'Beda dengan ' + s.compare[0][0], head: ['Tense', 'Yang dibahas', 'Contoh'], say: [2], rows: s.compare.map(function (c) { return ['**' + c[0] + '**', c[1], m(c[2])]; }) }
    ];

    /* video penjelasan (kalau sudah ada) tampil tepat setelah pengantar */
    if (s.video) {
      learn.splice(1, 0, { t: 'video', src: 'video/' + s.video.file + '.mp4?v=20261204k', poster: 'video/' + s.video.file + '.jpg?v=20261204k', title: 'Video penjelasan ' + s.title, text: 'Tonton dulu penjelasannya (' + s.video.length + '), lalu lanjut membaca di bawah. Video bisa dijeda dan diulang kapan saja.' });
    }

    return {
      id: s.id, no: s.no, group: 'tenses', title: s.title, summary: s.summary, access: 'free', minutes: 20,
      learn: learn,
      understand: understand,
      practice: s.practice.map(question),
      apply: { prompt: 'Baca kalimat ' + s.title + ' ini dengan suara.', lines: s.examples.map(function (x) { return [plainText(x[0]), x[1]]; }) },
      review: s.review.map(question)
    };
  }

  const SPECS = [

  /* ------------------------------------------------------- 4 */
  {
    id: 'presentperfectcontinuous', no: 4, title: 'Present Perfect Continuous', verb: 'ing',
    video: { file: 'present-perfect-continuous-penjelasan', length: 'sekitar 4,5 menit' },
    summary: 'Sudah berlangsung dari tadi dan masih berjalan: I have been studying for two hours.',
    intro: 'dipakai untuk kegiatan yang mulai di masa lalu, masih berlangsung sampai sekarang, dan <mark class="hl">lamanya ingin ditekankan</mark>.',
    lead: 'Pakai tense ini kalau kegiatannya <mark class="hl">sudah lama berlangsung sampai sekarang</mark>.',
    aux: 'have, has, been', note: 'Polanya selalu have atau has, lalu been, lalu kata kerja berakhiran ing.',
    core: '**have / has + been** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Jangan lupa {{been}}. Tanpa been, kalimatnya tidak lengkap.',
    uses: [['⏳', 'Sudah lama', 'Menyebut ==berapa lama== (for two hours).', 'S:She|V:has been|V:study~ing|O:English|A:for two hours.'], ['📅', 'Sejak kapan', 'Menyebut ==titik mulai== (since morning).', 'S:They|V:have been|V:play~ing|O:football|A:since morning.'], ['🔁', 'Sepanjang waktu', 'Berlangsung ==terus== (all day).', 'S:I|V:have been|V:work~ing|A:in the garden all day.']],
    tip: 'for dipakai untuk lama waktu (for two hours), since untuk titik waktu (since morning).',
    signals: [['for', 'selama'], ['since', 'sejak'], ['all day', 'sepanjang hari'], ['all morning', 'sepanjang pagi'], ['lately', 'akhir-akhir ini'], ['how long', 'berapa lama']],
    forms: [{ s: 'I / You / We / They', pos: 'have been', neg: "haven't been" }, { s: 'He / She / It', pos: 'has been', neg: "hasn't been" }],
    qFirst: 'Have / Has', qRest: 'been',
    posTip: 'I, you, we, they memakai ==have been==. He, she, it memakai ==has been==.',
    negTip: 'Taruh ==not== setelah have atau has: haven\'t, hasn\'t. Been tetap ada.',
    askTip: 'Pindahkan ==have atau has== ke depan subjek. Been tetap di belakang subjek.',
    short: 'Yes, I have. / No, she hasn\'t.',
    pos: [['S:They|V:have been|V:cook~ing|O:dinner|A:since morning.', 'Mereka sudah memasak makan malam sejak pagi.'], ['S:She|V:has been|V:cook~ing|O:dinner|A:since morning.', 'Dia sudah memasak makan malam sejak pagi.']],
    neg: [['S:They|V:haven\'t been|V:cook~ing|O:dinner|A:since morning.', 'Mereka belum memasak makan malam sejak pagi.'], ['S:She|V:hasn\'t been|V:cook~ing|O:dinner|A:since morning.', 'Dia belum memasak makan malam sejak pagi.']],
    ask: [['V:Has|S:she|V:been|V:cook~ing|O:dinner|A:since morning?', 'Apakah dia sudah memasak makan malam sejak pagi?'], ['V:Have|S:they|V:been|V:cook~ing|O:dinner|A:all day?', 'Apakah mereka memasak makan malam sepanjang hari?']],
    wh: [['A:How long|V:have|S:you|V:been|V:wait~ing?', 'Sudah berapa lama kamu menunggu?'], ['A:What|V:has|S:he|V:been|V:do~ing?', 'Apa yang sedang dia kerjakan dari tadi?']],
    examples: [['S:I|V:have been|V:wait~ing|O:for the bus|A:for two hours.', 'Saya sudah menunggu bus selama dua jam.'], ['S:He|V:has been|V:runn~ing|A:in the park since 3 o\'clock.', 'Dia sudah berlari di taman sejak pukul 3.'], ['S:She|V:has been|V:cook~ing|O:dinner|A:since morning.', 'Dia sudah memasak makan malam sejak pagi.'], ['S:We|V:have been|V:play~ing|O:the piano|A:for three hours.', 'Kami sudah bermain piano selama tiga jam.'], ['S:They|V:have been|V:paint~ing|O:the wall|A:all day.', 'Mereka sudah mengecat dinding sepanjang hari.'], ['S:The cat|V:has been|V:sleep~ing|A:since morning.', 'Kucing itu sudah tidur sejak pagi.']],
    compare: [['Present Continuous', 'Sedang terjadi ==sekarang==.', 'S:She|V:is|V:cook~ing|O:dinner|A:now.'], ['Present Perfect Continuous', 'Sudah ==lama berlangsung== sampai sekarang.', 'S:She|V:has been|V:cook~ing|O:dinner|A:since morning.']],
    fixes: [['The dog have been running since morning.', 'S:The dog|V:has been|V:runn~ing|A:since morning.', 'The dog sama dengan it, jadi memakai ==has==.'], ['You have playing football for three hours.', 'S:You|V:have been|V:play~ing|O:football|A:for three hours.', 'Kurang ==been==.'], ['My mother has been wash the dishes.', 'S:My mother|V:has been|V:wash~ing|O:the dishes.', 'Setelah been, kata kerja memakai ==ing==.'], ['I been swimming for three hours.', 'S:I|V:have been|V:swimm~ing|A:for three hours.', 'Jangan lupa ==have==.']],
    practice: [['mc', 'I ___ a kite all day.', 'have been flying|has been flying|have been fly|am been flying', 'I memakai have: have been flying.'], ['mc', 'My mother ___ in the garden for two hours.', 'has been working|have been working|has been work|has working', 'My mother sama dengan she: has been working.'], ['fill', 'Dia sudah memasak sejak pagi', 'She has', 'cooking since morning.', 'been', 'Pola: has + been + verb-ing.'], ['fill', 'Mereka belajar bahasa Inggris sejak pukul 3', 'They have been', "English since 3 o'clock.", 'studying', 'Setelah been, tambahkan ing: studying.'], ['order', 'Have you been waiting for two hours?', 'Apakah kamu sudah menunggu selama dua jam?', 'Pertanyaan: Have + you + been + verb-ing.'], ['order', "She hasn't been sleeping since morning.", 'Dia belum tidur sejak pagi', "Negatif: she + hasn't been + verb-ing."], ['mc', 'Has she been cooking all day? Jawaban singkat untuk Tidak:', "No, she hasn't.|No, she isn't.|No, she doesn't.|No, she haven't.", 'Jawab dengan has: No, she hasn\'t.'], ['listen', 'I have been studying English for two hours.', 'Saya sudah belajar bahasa Inggris selama dua jam.|Saya akan belajar bahasa Inggris dua jam lagi.|Saya belajar bahasa Inggris setiap dua jam.|Saya sudah selesai belajar dua jam lalu.', 'Have been studying for two hours: sudah belajar selama dua jam.']],
    review: [['mc', 'Pilih kalimat yang benar.', "He has been playing since 3 o'clock.|He have been playing since 3 o'clock.|He has been play since 3 o'clock.|He has playing since 3 o'clock.", 'Pola: he + has been + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari swim + ing.', 'swimming|swiming|swimeing|swimmeing', 'Konsonan, vokal, konsonan: gandakan m.'], ['fill', 'Kami belum belajar sepanjang hari', 'We', 'been studying all day.', "haven't|have not", 'We memakai haven\'t.'], ['mc', 'The dog ___ in the river right now.', 'is swimming|has been swimming|have been swimming|swim', 'Right now tanpa lama waktu menunjukkan Present Continuous.'], ['order', 'How long have you been waiting?', 'Sudah berapa lama kamu menunggu?', 'Kata tanya + have + subjek + been + verb-ing.']]
  },

  /* ------------------------------------------------------- 5 */
  {
    id: 'simplepast', no: 5, title: 'Simple Past', verb: 'v2',
    video: { file: 'simple-past-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Kejadian yang sudah selesai di masa lalu: I watched TV yesterday.',
    intro: 'dipakai untuk kejadian yang <mark class="hl">sudah selesai pada waktu yang jelas di masa lalu</mark>.',
    lead: 'Pakai Simple Past kalau <mark class="hl">waktunya jelas dan sudah lewat</mark>.',
    aux: 'did, didn\'t', note: 'Di kalimat positif kata kerja memakai V2. Di kalimat negatif dan tanya, did muncul dan kata kerja kembali ke V1.',
    core: 'Positif memakai **V2**. Negatif dan tanya memakai **did** + {{e|V1}}.',
    remember: 'Kalau sudah ada {{did}}, kata kerja kembali ke bentuk dasar.',
    uses: [['📆', 'Kemarin', 'Kejadian ==kemarin== (yesterday).', 'S:I|V:watch~ed|O:TV|A:yesterday.'], ['🗓️', 'Beberapa waktu lalu', 'Misalnya ==minggu lalu== (last week).', 'S:We|V:visit~ed|O:Grandma|A:last week.'], ['⌛', 'Sudah berlalu', 'Memakai ==ago==.', 'S:He|V:bought|O:a gift|A:two days ago.']],
    tip: 'semua subjek memakai V2 yang sama, tanpa tambahan s.',
    signals: [['yesterday', 'kemarin'], ['last night', 'tadi malam'], ['last week', 'minggu lalu'], ['two days ago', 'dua hari lalu'], ['in 2020', 'pada tahun 2020'], ['when I was a child', 'waktu aku kecil']],
    forms: [{ s: 'Semua subjek', pos: '(tanpa kata bantu)', neg: "didn't" }],
    qFirst: 'Did', qRest: '',
    posTip: 'Semua subjek memakai ==V2== yang sama.',
    negTip: 'Pakai ==didn\'t== (did not), lalu kata kerja ==dasar (V1)==.',
    askTip: 'Taruh ==Did== di depan subjek. Kata kerja kembali ke V1.',
    short: 'Yes, I did. / No, she didn\'t.',
    pos: [['S:They|V:ate|O:an apple|A:yesterday.', 'Mereka makan apel kemarin.'], ['S:She|V:ate|O:an apple|A:yesterday.', 'Dia makan apel kemarin.']],
    neg: [['S:They|V:didn\'t|V:eat|O:an apple|A:yesterday.', 'Mereka tidak makan apel kemarin.'], ['S:She|V:didn\'t|V:eat|O:an apple|A:yesterday.', 'Dia tidak makan apel kemarin.']],
    ask: [['V:Did|S:they|V:eat|O:an apple|A:yesterday?', 'Apakah mereka makan apel kemarin?'], ['V:Did|S:she|V:eat|O:an apple|A:yesterday?', 'Apakah dia makan apel kemarin?']],
    wh: [['A:What|V:did|S:you|V:do|A:last night?', 'Apa yang kamu lakukan tadi malam?'], ['A:Where|V:did|S:he|V:go|A:yesterday?', 'Dia pergi ke mana kemarin?']],
    examples: [['S:I|V:drank|O:milk|A:yesterday.', 'Saya minum susu kemarin.'], ['S:He|V:play~ed|O:football|A:last Sunday.', 'Dia bermain sepak bola hari Minggu lalu.'], ['S:She|V:wrote|O:a letter|A:last night.', 'Dia menulis surat tadi malam.'], ['S:We|V:ate|O:an apple|A:two days ago.', 'Kami makan apel dua hari yang lalu.'], ['S:They|V:flew|O:a kite|A:last week.', 'Mereka menerbangkan layang-layang minggu lalu.'], ['S:The cat|V:slept|A:yesterday.', 'Kucing itu tidur kemarin.']],
    compare: [['Present Perfect', '==Hasilnya terasa sampai sekarang==, waktunya tidak disebut.', 'S:She|V:has|V:eaten|O:an apple.'], ['Simple Past', 'Sudah selesai, ==waktunya jelas==.', 'S:She|V:ate|O:an apple|A:yesterday.']],
    fixes: [['She didn\'t ate an apple.', 'S:She|V:didn\'t|V:eat|O:an apple.', 'Setelah didn\'t, pakai ==V1==.'], ['Did you went to school?', 'V:Did|S:you|V:go|A:to school?', 'Setelah did, kata kerja kembali ke ==V1==.'], ['I eated rice yesterday.', 'S:I|V:ate|O:rice|A:yesterday.', 'Eat tidak beraturan: V2-nya ==ate==.'], ['He studyed last night.', 'S:He|V:stud~ied|A:last night.', 'Konsonan + y: ganti y dengan ==ied==.']],
    practice: [['mc', 'We ___ Grandma last week.', 'visited|visit|visits|visiting', 'Last week menunjukkan masa lalu: pakai V2.'], ['mc', 'She ___ a letter last night.', 'wrote|writes|written|writed', 'V2 dari write adalah wrote.'], ['fill', 'Dia membeli hadiah dua hari lalu', 'He', 'a gift two days ago.', 'bought', 'V2 dari buy adalah bought.'], ['fill', 'Saya tidak menonton TV kemarin', 'I', 'watch TV yesterday.', "didn't|did not", 'Negatif: did not + V1.'], ['order', 'Did you eat rice this morning?', 'Apakah kamu makan nasi tadi pagi?', 'Did + subjek + V1.'], ['mc', 'Pilih kalimat negatif yang benar.', "They didn't play yesterday.|They didn't played yesterday.|They don't played yesterday.|They not played yesterday.", 'Setelah didn\'t, pakai V1.'], ['mc', 'Did she go to school? Jawaban singkat untuk Ya:', 'Yes, she did.|Yes, she does.|Yes, she went.|Yes, she was.', 'Pertanyaan dengan did dijawab dengan did.'], ['listen', 'They flew a kite last week.', 'Mereka menerbangkan layang-layang minggu lalu.|Mereka akan menerbangkan layang-layang minggu depan.|Mereka sedang menerbangkan layang-layang.|Mereka membeli layang-layang minggu lalu.', 'Flew adalah V2 dari fly.']],
    review: [['mc', 'Pilih V2 yang benar dari try.', 'tried|tryed|tryied|trid', 'Konsonan + y: y jadi ied.'], ['mc', 'Pilih pertanyaan yang benar.', 'What did you do last night?|What you did last night?|What did you did last night?|What do you did last night?', 'Kata tanya + did + subjek + V1.'], ['fill', 'Kucing itu tidur kemarin', 'The cat', 'yesterday.', 'slept', 'V2 dari sleep adalah slept.'], ['mc', 'I ___ milk yesterday.', 'drank|drunk|drink|drinking', 'V2 dari drink adalah drank.'], ['order', "He didn't come last Sunday.", 'Dia tidak datang hari Minggu lalu', "Subjek + didn't + V1."]]
  },

  /* ------------------------------------------------------- 6 */
  {
    id: 'pastcontinuous', no: 6, title: 'Past Continuous', verb: 'ing',
    video: { file: 'past-continuous-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Sedang berlangsung pada waktu tertentu di masa lalu: I was cooking at 7 yesterday.',
    intro: 'dipakai untuk kegiatan yang <mark class="hl">sedang berlangsung pada waktu tertentu di masa lalu</mark>.',
    lead: 'Pakai tense ini kalau ada <mark class="hl">titik waktu di masa lalu</mark> dan kegiatannya sedang berjalan saat itu.',
    aux: 'was, were', note: 'Was atau were selalu diikuti kata kerja berakhiran ing.',
    core: '**was / were** + kata kerja berakhiran {{e|ing}}.',
    remember: 'I, he, she, it memakai {{was}}. You, we, they memakai {{were}}.',
    uses: [['🕖', 'Pukul tertentu', 'Pada ==jam tertentu== kemarin.', 'S:I|V:was|V:cook~ing|O:dinner|A:at 7 o\'clock yesterday.'], ['🔄', 'Jam yang sama', '==Pada jam ini== kemarin.', 'S:They|V:were|V:play~ing|O:football|A:this time yesterday.'], ['🌇', 'Sore itu', 'Pada ==bagian hari== tertentu.', 'S:She|V:was|V:read~ing|O:a book|A:yesterday afternoon.']],
    tip: 'pastikan ada titik waktu di masa lalu: jam tertentu atau kejadian lain (when).',
    signals: [['at 7 o\'clock yesterday', 'pukul 7 kemarin'], ['this time yesterday', 'jam ini kemarin'], ['yesterday afternoon', 'kemarin sore'], ['while', 'sementara'], ['when', 'ketika'], ['at that time', 'pada waktu itu']],
    forms: [{ s: 'I / He / She / It', pos: 'was', neg: "wasn't" }, { s: 'You / We / They', pos: 'were', neg: "weren't" }],
    qFirst: 'Was / Were', qRest: '',
    posTip: 'I, he, she, it memakai ==was==. You, we, they memakai ==were==.',
    negTip: 'Tambahkan ==not==: wasn\'t, weren\'t.',
    askTip: 'Pindahkan ==was atau were== ke depan subjek.',
    short: 'Yes, I was. / No, they weren\'t.',
    pos: [['S:She|V:was|V:sing~ing|O:a song|A:at 7 o\'clock yesterday.', 'Dia sedang menyanyikan lagu pada pukul 7 kemarin.'], ['S:They|V:were|V:sing~ing|O:a song|A:at 7 o\'clock yesterday.', 'Mereka sedang menyanyikan lagu pada pukul 7 kemarin.']],
    neg: [['S:She|V:wasn\'t|V:sing~ing|A:at that time.', 'Dia tidak sedang menyanyi pada waktu itu.'], ['S:They|V:weren\'t|V:sing~ing|A:at that time.', 'Mereka tidak sedang menyanyi pada waktu itu.']],
    ask: [['V:Was|S:she|V:sing~ing|O:a song?', 'Apakah dia sedang menyanyikan lagu?'], ['V:Were|S:they|V:sing~ing|O:a song?', 'Apakah mereka sedang menyanyikan lagu?']],
    wh: [['A:What|V:were|S:you|V:do~ing|A:last night?', 'Apa yang sedang kamu lakukan tadi malam?'], ['A:Where|V:was|S:he|V:go~ing?', 'Dia sedang pergi ke mana?']],
    examples: [['S:I|V:was|V:watch~ing|O:TV|A:at 7 o\'clock yesterday.', 'Saya sedang menonton TV pada pukul 7 kemarin.'], ['S:He|V:was|V:rid~ing|O:a bike|A:yesterday afternoon.', 'Dia sedang naik sepeda kemarin sore.'], ['S:She|V:was|V:sing~ing|O:a song|A:this time yesterday.', 'Dia sedang menyanyikan lagu pada jam ini kemarin.'], ['S:We|V:were|V:clean~ing|O:the room|A:at 3 o\'clock yesterday.', 'Kami sedang membersihkan kamar pada pukul 3 kemarin.'], ['S:They|V:were|V:swimm~ing|A:in the pool yesterday afternoon.', 'Mereka sedang berenang di kolam kemarin sore.'], ['S:The dog|V:was|V:runn~ing|A:in the park this time yesterday.', 'Anjing itu sedang berlari di taman pada jam ini kemarin.']],
    compare: [['Simple Past', 'Kejadian ==selesai==, waktunya umum.', 'S:She|V:sang|O:a song|A:last week.'], ['Past Continuous', '==Sedang berlangsung== pada waktu tertentu.', 'S:She|V:was|V:sing~ing|O:a song|A:at 7 o\'clock yesterday.']],
    fixes: [['They was playing football.', 'S:They|V:were|V:play~ing|O:football.', 'They memakai ==were==.'], ['I was cook dinner.', 'S:I|V:was|V:cook~ing|O:dinner.', 'Setelah was, kata kerja memakai ==ing==.'], ['She were reading.', 'S:She|V:was|V:read~ing.', 'She memakai ==was==.'], ['Did you were sleeping?', 'V:Were|S:you|V:sleep~ing?', 'Pertanyaan cukup memindahkan ==were== ke depan, tanpa did.']],
    practice: [['mc', "I ___ TV at 7 o'clock yesterday.", 'was watching|were watching|was watch|am watching', 'I memakai was: was watching.'], ['mc', 'They ___ in the pool yesterday afternoon.', 'were swimming|was swimming|were swim|are swimming', 'They memakai were.'], ['fill', 'Dia sedang naik sepeda kemarin sore', 'He', 'riding a bike yesterday afternoon.', 'was', 'He memakai was.'], ['fill', 'Kami sedang membersihkan kamar', 'We were', 'the room.', 'cleaning', 'Were + verb-ing.'], ['order', 'Were you sleeping at that time?', 'Apakah kamu sedang tidur pada waktu itu?', 'Were + subjek + verb-ing.'], ['order', "She wasn't singing a song.", 'Dia tidak sedang menyanyikan lagu', "She + wasn't + verb-ing."], ['mc', 'Was he reading? Jawaban singkat untuk Tidak:', "No, he wasn't.|No, he weren't.|No, he didn't.|No, he isn't.", 'Jawab dengan was: No, he wasn\'t.'], ['listen', 'The dog was running in the park.', 'Anjing itu sedang berlari di taman (waktu itu).|Anjing itu akan berlari di taman.|Anjing itu berlari di taman setiap hari.|Anjing itu sudah selesai berlari sebelum ke taman.', 'Was running: sedang berlari pada waktu lampau.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'We were studying this time yesterday.|We was studying this time yesterday.|We were study this time yesterday.|We are studying this time yesterday.', 'We memakai were + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari write + ing.', 'writing|writeing|writting|writeng', 'Buang e, tambah ing.'], ['fill', 'Mereka tidak sedang bermain', 'They', 'playing.', "weren't|were not", 'They memakai weren\'t.'], ['mc', 'Pilih pertanyaan yang benar.', 'What was she doing?|What she was doing?|What was she do?|What did she doing?', 'Kata tanya + was + subjek + verb-ing.'], ['order', 'I was cooking dinner last night.', 'Saya sedang memasak makan malam tadi malam', 'I + was + verb-ing.']]
  },

  /* ------------------------------------------------------- 7 */
  {
    id: 'pastperfect', no: 7, title: 'Past Perfect', verb: 'v3',
    video: { file: 'past-perfect-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Lebih dulu terjadi sebelum kejadian lampau lain: She had cooked before the guests came.',
    intro: 'dipakai untuk hal yang <mark class="hl">sudah selesai sebelum kejadian lain di masa lalu</mark>.',
    lead: 'Ada <mark class="hl">dua kejadian lampau</mark>. Yang lebih dulu memakai Past Perfect.',
    aux: 'had', note: 'Had sama untuk semua subjek, lalu diikuti V3.',
    core: '**had** + kata kerja bentuk ke-3 ({{e|V3}}).',
    remember: 'Yang lebih dulu memakai {{had + V3}}, kejadian berikutnya memakai Simple Past.',
    uses: [['⏮️', 'Lebih dulu', 'Terjadi ==sebelum== kejadian lain.', 'S:She|V:had|V:cook~ed|O:dinner|A:before the guests came.'], ['🕖', 'Batas jam', 'Sudah selesai ==pada jam tertentu== di masa lalu.', 'S:I|V:had|V:done|O:my homework|A:by 7 o\'clock.'], ['🔔', 'Sebelum acara', 'Selesai ==sebelum acara mulai==.', 'S:We|V:had|V:clean~ed|O:the room|A:before the class started.']],
    tip: 'had disingkat d dalam percakapan: I had = I\'d.',
    signals: [['before', 'sebelum'], ['by 7 o\'clock', 'pada pukul 7'], ['by the time', 'pada saat'], ['after', 'setelah'], ['already', 'sudah'], ['when', 'ketika']],
    forms: [{ s: 'Semua subjek', pos: 'had', neg: "hadn't" }],
    qFirst: 'Had', qRest: '',
    posTip: 'Semua subjek memakai ==had==, lalu V3.',
    negTip: 'Tambahkan ==not== setelah had: hadn\'t.',
    askTip: 'Pindahkan ==had== ke depan subjek.',
    short: 'Yes, I had. / No, she hadn\'t.',
    pos: [['S:They|V:had|V:bake~d|O:cookies|A:before the guests came.', 'Mereka sudah memanggang kue kering sebelum tamu datang.'], ['S:She|V:had|V:bake~d|O:cookies|A:before the guests came.', 'Dia sudah memanggang kue kering sebelum tamu datang.']],
    neg: [['S:They|V:hadn\'t|V:bake~d|O:cookies|A:before the guests came.', 'Mereka belum memanggang kue kering sebelum tamu datang.'], ['S:She|V:hadn\'t|V:eaten|A:before the class started.', 'Dia belum makan sebelum kelas dimulai.']],
    ask: [['V:Had|S:they|V:bake~d|O:cookies|A:before the guests came?', 'Apakah mereka sudah memanggang kue sebelum tamu datang?'], ['V:Had|S:she|V:left|A:before you arrived?', 'Apakah dia sudah pergi sebelum kamu tiba?']],
    wh: [['A:What|V:had|S:you|V:done|A:before 7 o\'clock?', 'Apa yang sudah kamu kerjakan sebelum pukul 7?'], ['A:Where|V:had|S:he|V:gone?', 'Dia sudah pergi ke mana?']],
    examples: [['S:I|V:had|V:eaten|O:an apple|A:before 7 o\'clock.', 'Saya sudah makan apel sebelum pukul 7.'], ['S:He|V:had|V:done|O:his homework|A:before the bell rang.', 'Dia sudah mengerjakan PR sebelum bel berbunyi.'], ['S:She|V:had|V:bake~d|O:cookies|A:before the guests came.', 'Dia sudah memanggang kue kering sebelum tamu datang.'], ['S:We|V:had|V:wash~ed|O:the dishes|A:by 7 o\'clock.', 'Kami sudah mencuci piring pada pukul 7.'], ['S:They|V:had|V:clean~ed|O:the room|A:before the class started.', 'Mereka sudah membersihkan kamar sebelum kelas dimulai.'], ['S:The cat|V:had|V:drunk|O:milk|A:before the bell rang.', 'Kucing itu sudah minum susu sebelum bel berbunyi.']],
    compare: [['Simple Past', '==Satu== kejadian lampau saja.', 'S:She|V:bake~d|O:cookies|A:yesterday.'], ['Past Perfect', '==Lebih dulu== dari kejadian lampau lain.', 'S:She|V:had|V:bake~d|O:cookies|A:before the guests came.']],
    fixes: [['She had ate before I came.', 'S:She|V:had|V:eaten|A:before I came.', 'Setelah had, pakai ==V3==: eaten.'], ['They had wrote a letter.', 'S:They|V:had|V:written|O:a letter.', 'V3 dari write adalah ==written==.'], ['Did you had finished?', 'V:Had|S:you|V:finish~ed?', 'Pertanyaan memindahkan ==had== ke depan, tanpa did.'], ['He hadn\'t went home.', 'S:He|V:hadn\'t|V:gone|A:home.', 'V3 dari go adalah ==gone==.']],
    practice: [['mc', 'She ___ dinner before the guests came.', 'had cooked|had cook|has cooked|was cooked', 'Pola: had + V3.'], ['mc', 'I had ___ my homework by 7 o\'clock.', 'done|did|do|doing', 'V3 dari do adalah done.'], ['fill', 'Mereka sudah pergi sebelum kami tiba', 'They', 'left before we arrived.', 'had', 'Kejadian lebih dulu memakai had.'], ['fill', 'Kucing itu sudah minum susu sebelum bel berbunyi', 'The cat had', 'milk before the bell rang.', 'drunk', 'V3 dari drink adalah drunk.'], ['order', 'Had you eaten before the class started?', 'Apakah kamu sudah makan sebelum kelas dimulai?', 'Had + subjek + V3.'], ['order', "He hadn't finished before the bell rang.", 'Dia belum selesai sebelum bel berbunyi', "Subjek + hadn't + V3."], ['mc', 'Had she left? Jawaban singkat untuk Ya:', 'Yes, she had.|Yes, she did.|Yes, she has.|Yes, she was.', 'Jawab dengan had.'], ['listen', 'We had cleaned the room before the class started.', 'Kami sudah membersihkan kamar sebelum kelas dimulai.|Kami membersihkan kamar setelah kelas dimulai.|Kami akan membersihkan kamar sebelum kelas.|Kami sedang membersihkan kamar saat kelas.', 'Had cleaned before: sudah selesai sebelum itu.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'The train had left before we arrived.|The train had leave before we arrived.|The train have left before we arrived.|The train had leaving before we arrived.', 'Had + V3 (left).'], ['mc', 'Pilih V3 yang benar dari write.', 'written|wrote|writed|writing', 'write, wrote, written.'], ['fill', 'Saya belum makan sebelum pukul 7', 'I', "eaten before 7 o'clock.", "hadn't|had not", 'Negatif: had not + V3.'], ['mc', 'Dua kejadian lampau: memasak lalu tamu datang. Kalimat yang tepat:', 'I had cooked before they came.|I cooked before they had come.|I have cooked before they came.|I had cook before they came.', 'Yang lebih dulu memakai had + V3.'], ['order', 'What had you done before that?', 'Apa yang sudah kamu kerjakan sebelum itu?', 'Kata tanya + had + subjek + V3.']]
  },

  /* ------------------------------------------------------- 8 */
  {
    id: 'pastperfectcontinuous', no: 8, title: 'Past Perfect Continuous', verb: 'ing',
    video: { file: 'past-perfect-continuous-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Sudah lama berlangsung sebelum kejadian lampau lain: She had been waiting for an hour.',
    intro: 'dipakai untuk kegiatan yang <mark class="hl">sudah berlangsung beberapa lama sebelum kejadian lain di masa lalu</mark>.',
    lead: 'Yang ditekankan adalah <mark class="hl">lamanya kegiatan sebelum satu titik di masa lalu</mark>.',
    aux: 'had, been', note: 'Had been sama untuk semua subjek, lalu diikuti kata kerja berakhiran ing.',
    core: '**had + been** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Pola yang sering dipakai: {{had been}} + ing + for ... + before ...',
    uses: [['🕖', 'Sebelum jam itu', 'Berlangsung ==sampai jam tertentu==.', 'S:They|V:had been|V:play~ing|O:football|A:for two hours before 7 o\'clock.'], ['🌧️', 'Sebelum kejadian lain', 'Berlangsung ==sampai kejadian lain==.', 'S:She|V:had been|V:wait~ing|A:for an hour before the rain stopped.'], ['⏳', 'Berapa lama', 'Menekankan ==durasi==.', 'S:I|V:had been|V:study~ing|A:for three hours before the bell rang.']],
    tip: 'cari dua tanda: lama waktu (for) dan titik akhir di masa lalu (before).',
    signals: [['for', 'selama'], ['since', 'sejak'], ['before', 'sebelum'], ['by the time', 'pada saat'], ['all day', 'sepanjang hari'], ['until then', 'sampai saat itu']],
    forms: [{ s: 'Semua subjek', pos: 'had been', neg: "hadn't been" }],
    qFirst: 'Had', qRest: 'been',
    posTip: 'Semua subjek memakai ==had been==.',
    negTip: 'Taruh ==not== setelah had: hadn\'t been.',
    askTip: 'Pindahkan ==had== ke depan subjek. Been tetap di belakang subjek.',
    short: 'Yes, they had. / No, she hadn\'t.',
    pos: [['S:They|V:had been|V:wait~ing|A:for an hour before the rain stopped.', 'Mereka sudah menunggu selama satu jam sebelum hujan berhenti.'], ['S:She|V:had been|V:wait~ing|A:for an hour before the rain stopped.', 'Dia sudah menunggu selama satu jam sebelum hujan berhenti.']],
    neg: [['S:They|V:hadn\'t been|V:wait~ing|A:for long.', 'Mereka belum lama menunggu.'], ['S:She|V:hadn\'t been|V:sleep~ing|A:before you called.', 'Dia belum tidur sebelum kamu menelepon.']],
    ask: [['V:Had|S:they|V:been|V:wait~ing|A:for an hour?', 'Apakah mereka sudah menunggu selama satu jam?'], ['V:Had|S:she|V:been|V:cry~ing|A:before that?', 'Apakah dia sudah menangis sebelum itu?']],
    wh: [['A:How long|V:had|S:you|V:been|V:wait~ing?', 'Sudah berapa lama kamu menunggu waktu itu?'], ['A:Why|V:had|S:he|V:been|V:runn~ing?', 'Mengapa dia berlari dari tadi waktu itu?']],
    examples: [['S:I|V:had been|V:wait~ing|A:for two hours before 7 o\'clock.', 'Saya sudah menunggu selama dua jam sebelum pukul 7.'], ['S:He|V:had been|V:play~ing|O:football|A:for an hour before the rain stopped.', 'Dia sudah bermain sepak bola selama satu jam sebelum hujan berhenti.'], ['S:She|V:had been|V:cook~ing|O:dinner|A:for two hours before the guests came.', 'Dia sudah memasak selama dua jam sebelum tamu datang.'], ['S:We|V:had been|V:clean~ing|O:the room|A:for three hours before the bell rang.', 'Kami sudah membersihkan kamar selama tiga jam sebelum bel berbunyi.'], ['S:They|V:had been|V:work~ing|A:in the garden for two hours before 7 o\'clock.', 'Mereka sudah bekerja di kebun selama dua jam sebelum pukul 7.'], ['S:The dog|V:had been|V:runn~ing|A:for an hour before the rain stopped.', 'Anjing itu sudah berlari selama satu jam sebelum hujan berhenti.']],
    compare: [['Past Continuous', 'Sedang berlangsung pada ==satu titik waktu==.', 'S:She|V:was|V:wait~ing|A:at 7 o\'clock yesterday.'], ['Past Perfect Continuous', 'Sudah ==lama berlangsung== sebelum kejadian lain.', 'S:She|V:had been|V:wait~ing|A:for an hour before the rain stopped.']],
    fixes: [['She had waiting for an hour.', 'S:She|V:had been|V:wait~ing|A:for an hour.', 'Kurang ==been==.'], ['They had been play football.', 'S:They|V:had been|V:play~ing|O:football.', 'Setelah been, pakai ==ing==.'], ['I have been waiting before the rain stopped.', 'S:I|V:had been|V:wait~ing|A:before the rain stopped.', 'Titik akhirnya di masa lalu, jadi pakai ==had==.'], ['Had been you sleeping?', 'V:Had|S:you|V:been|V:sleep~ing?', 'Hanya ==had== yang pindah ke depan.']],
    practice: [['mc', 'She ___ for an hour before the rain stopped.', 'had been waiting|had been wait|had waiting|has been waiting', 'Had been + verb-ing.'], ['mc', 'We had been ___ the room for three hours.', 'cleaning|clean|cleaned|cleans', 'Setelah been pakai ing.'], ['fill', 'Dia sudah memasak dua jam sebelum tamu datang', 'She had', 'cooking for two hours before the guests came.', 'been', 'Had + been + verb-ing.'], ['fill', 'Mereka belum lama bekerja', 'They', 'been working for long.', "hadn't|had not", 'Negatif: had not been.'], ['order', 'Had you been waiting for an hour?', 'Apakah kamu sudah menunggu selama satu jam?', 'Had + subjek + been + verb-ing.'], ['order', "He hadn't been sleeping before that.", 'Dia belum tidur sebelum itu', "Subjek + hadn't been + verb-ing."], ['mc', 'Had they been working? Jawaban singkat untuk Ya:', 'Yes, they had.|Yes, they did.|Yes, they were.|Yes, they have.', 'Jawab dengan had.'], ['listen', 'I had been studying for three hours before the bell rang.', 'Saya sudah belajar tiga jam sebelum bel berbunyi.|Saya belajar tiga jam setelah bel berbunyi.|Saya akan belajar tiga jam lagi.|Saya sedang belajar saat bel berbunyi tiga kali.', 'Had been studying for three hours before.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'The dog had been running for an hour before the rain stopped.|The dog had been run for an hour before the rain stopped.|The dog had running for an hour before the rain stopped.|The dog have been running before the rain stopped yesterday.', 'Had been + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari run + ing.', 'running|runing|runeing|runnig', 'Gandakan n.'], ['fill', 'Sudah berapa lama kamu menunggu waktu itu?', 'How long', 'you been waiting?', 'had', 'Kata tanya + had + subjek + been.'], ['mc', 'Had she been crying? Jawaban singkat untuk Tidak:', "No, she hadn't.|No, she wasn't.|No, she didn't.|No, she hasn't.", 'Jawab dengan had.'], ['order', 'They had been playing before we came.', 'Mereka sudah bermain sebelum kami datang', 'Had been + verb-ing.']]
  },

  /* ------------------------------------------------------- 9 */
  {
    id: 'simplefuture', no: 9, title: 'Simple Future', verb: 'v1',
    video: { file: 'simple-future-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Rencana, janji, dan prediksi: I will visit Grandma next Sunday.',
    intro: 'dipakai untuk <mark class="hl">rencana, janji, dan prediksi</mark> tentang masa depan.',
    lead: 'Pakai <mark class="hl">will + kata kerja dasar</mark> untuk hal yang akan terjadi.',
    aux: 'will', note: 'Will sama untuk semua subjek. Kata kerjanya polos, tanpa s dan tanpa ing.',
    core: '**will** + kata kerja dasar ({{e|V1}}).',
    remember: 'Setelah {{will}}, kata kerja selalu polos.',
    uses: [['📝', 'Rencana', 'Hal yang ==akan dilakukan==.', 'S:I|V:will|V:visit|O:Grandma|A:next Sunday.'], ['🤝', 'Janji', '==Berjanji== melakukan sesuatu.', 'S:I|V:will|V:help|O:the teacher|A:tomorrow.'], ['🔮', 'Prediksi', '==Perkiraan== tentang nanti.', 'S:She|V:will|V:buy|O:a gift|A:next week.']],
    tip: 'dalam percakapan, I will sering disingkat I\'ll.',
    signals: [['tomorrow', 'besok'], ['next week', 'minggu depan'], ['next month', 'bulan depan'], ['soon', 'segera'], ['tonight', 'malam ini'], ['later', 'nanti']],
    forms: [{ s: 'Semua subjek', pos: 'will', neg: "won't" }],
    qFirst: 'Will', qRest: '',
    posTip: 'Semua subjek memakai ==will==, lalu V1.',
    negTip: 'Will not disingkat ==won\'t==.',
    askTip: 'Pindahkan ==will== ke depan subjek.',
    short: 'Yes, I will. / No, she won\'t.',
    pos: [['S:They|V:will|V:bake|O:cookies|A:tomorrow.', 'Mereka akan memanggang kue kering besok.'], ['S:She|V:will|V:bake|O:cookies|A:tomorrow.', 'Dia akan memanggang kue kering besok.']],
    neg: [['S:They|V:won\'t|V:bake|O:cookies|A:tomorrow.', 'Mereka tidak akan memanggang kue kering besok.'], ['S:She|V:won\'t|V:come|A:tonight.', 'Dia tidak akan datang malam ini.']],
    ask: [['V:Will|S:they|V:bake|O:cookies|A:tomorrow?', 'Apakah mereka akan memanggang kue kering besok?'], ['V:Will|S:she|V:come|A:tonight?', 'Apakah dia akan datang malam ini?']],
    wh: [['A:What|V:will|S:you|V:do|A:tomorrow?', 'Apa yang akan kamu lakukan besok?'], ['A:Where|V:will|S:he|V:go|A:next week?', 'Dia akan pergi ke mana minggu depan?']],
    examples: [['S:I|V:will|V:play|O:football|A:tomorrow.', 'Saya akan bermain sepak bola besok.'], ['S:He|V:will|V:visit|O:Grandma|A:next Sunday.', 'Dia akan mengunjungi nenek hari Minggu depan.'], ['S:She|V:will|V:bake|O:cookies|A:tomorrow morning.', 'Dia akan memanggang kue kering besok pagi.'], ['S:We|V:will|V:clean|O:the room|A:next week.', 'Kami akan membersihkan kamar minggu depan.'], ['S:They|V:will|V:fly|O:a kite|A:next Sunday.', 'Mereka akan menerbangkan layang-layang hari Minggu depan.'], ['S:The cat|V:will|V:sleep|A:tomorrow.', 'Kucing itu akan tidur besok.']],
    compare: [['Future Continuous', '==Akan sedang berlangsung== pada waktu tertentu.', 'S:She|V:will be|V:bak~ing|O:cookies|A:at 7 o\'clock tomorrow.'], ['Simple Future', 'Hal yang ==akan dilakukan==.', 'S:She|V:will|V:bake|O:cookies|A:tomorrow.']],
    fixes: [['She will goes tomorrow.', 'S:She|V:will|V:go|A:tomorrow.', 'Setelah will, kata kerja ==polos==.'], ['I will to help you.', 'S:I|V:will|V:help|O:you.', 'Tidak perlu ==to== setelah will.'], ['Do you will come?', 'V:Will|S:you|V:come?', 'Pertanyaan cukup memindahkan ==will==.'], ['He willn\'t come.', 'S:He|V:won\'t|V:come.', 'Singkatan will not adalah ==won\'t==.']],
    practice: [['mc', 'I ___ the teacher tomorrow.', 'will help|will helps|will helping|will to help', 'Will + V1.'], ['mc', 'She ___ a gift next week.', 'will buy|will buys|will bought|wills buy', 'Will tidak berubah, kata kerja polos.'], ['fill', 'Kami akan membersihkan kamar minggu depan', 'We', 'clean the room next week.', 'will', 'Semua subjek memakai will.'], ['fill', 'Dia tidak akan datang malam ini', 'He', 'come tonight.', "won't|will not", 'Will not disingkat won\'t.'], ['order', 'Will you visit Grandma next Sunday?', 'Apakah kamu akan mengunjungi nenek hari Minggu depan?', 'Will + subjek + V1.'], ['order', 'They will fly a kite tomorrow.', 'Mereka akan menerbangkan layang-layang besok', 'Subjek + will + V1.'], ['mc', 'Will she come? Jawaban singkat untuk Ya:', 'Yes, she will.|Yes, she does.|Yes, she comes.|Yes, she is.', 'Jawab dengan will.'], ['listen', 'The cat will sleep tomorrow.', 'Kucing itu akan tidur besok.|Kucing itu tidur kemarin.|Kucing itu sedang tidur.|Kucing itu tidak mau tidur.', 'Will sleep: akan tidur.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'My father will cook tonight.|My father will cooks tonight.|My father will cooking tonight.|My father wills cook tonight.', 'Will + V1 untuk semua subjek.'], ['mc', 'Pilih kalimat negatif yang benar.', "I won't be late.|I willn't be late.|I don't will be late.|I will don't be late.", "Negatif: won't + V1."], ['fill', 'Apa yang akan kamu lakukan besok?', 'What', 'you do tomorrow?', 'will', 'Kata tanya + will + subjek.'], ['mc', 'Will they play? Jawaban singkat untuk Tidak:', "No, they won't.|No, they don't.|No, they aren't.|No, they willn't.", "Jawab dengan won't."], ['order', 'I will call you later.', 'Saya akan meneleponmu nanti', 'Will + V1.']]
  },

  /* ------------------------------------------------------- 10 */
  {
    id: 'futurecontinuous', no: 10, title: 'Future Continuous', verb: 'ing',
    video: { file: 'future-continuous-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Akan sedang berlangsung pada waktu tertentu: I will be sleeping at 7 tomorrow.',
    intro: 'dipakai untuk kegiatan yang <mark class="hl">akan sedang berlangsung pada waktu tertentu di masa depan</mark>.',
    lead: 'Bayangkan satu <mark class="hl">titik waktu di masa depan</mark>. Saat itu kegiatannya sedang berjalan.',
    aux: 'will, be', note: 'Will be sama untuk semua subjek, lalu diikuti kata kerja berakhiran ing.',
    core: '**will + be** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Jangan lupa {{be}} di antara will dan kata kerja-ing.',
    uses: [['🕖', 'Pukul tertentu', 'Pada ==jam tertentu== besok.', 'S:I|V:will be|V:sleep~ing|A:at 7 o\'clock tomorrow.'], ['🔄', 'Jam yang sama', '==Jam ini== besok.', 'S:We|V:will be|V:fly~ing|O:a kite|A:this time tomorrow.'], ['🌇', 'Besok sore', 'Pada ==bagian hari== tertentu.', 'S:She|V:will be|V:read~ing|O:a book|A:tomorrow afternoon.']],
    tip: 'selalu ada titik waktu di masa depan.',
    signals: [['at 7 o\'clock tomorrow', 'pukul 7 besok'], ['this time tomorrow', 'jam ini besok'], ['tomorrow afternoon', 'besok sore'], ['this time next week', 'jam ini minggu depan'], ['when you arrive', 'ketika kamu tiba'], ['all day tomorrow', 'sepanjang hari besok']],
    forms: [{ s: 'Semua subjek', pos: 'will be', neg: "won't be" }],
    qFirst: 'Will', qRest: 'be',
    posTip: 'Semua subjek memakai ==will be==.',
    negTip: 'Pakai ==won\'t be== (will not be).',
    askTip: 'Pindahkan ==will== ke depan subjek. Be tetap di belakang subjek.',
    short: 'Yes, they will. / No, she won\'t.',
    pos: [['S:They|V:will be|V:sing~ing|O:a song|A:this time tomorrow.', 'Mereka akan sedang menyanyikan lagu pada jam ini besok.'], ['S:She|V:will be|V:sing~ing|O:a song|A:this time tomorrow.', 'Dia akan sedang menyanyikan lagu pada jam ini besok.']],
    neg: [['S:They|V:won\'t be|V:sing~ing|A:this time tomorrow.', 'Mereka tidak akan sedang menyanyi pada jam ini besok.'], ['S:She|V:won\'t be|V:work~ing|A:tomorrow afternoon.', 'Dia tidak akan sedang bekerja besok sore.']],
    ask: [['V:Will|S:they|V:be|V:sing~ing|A:this time tomorrow?', 'Apakah mereka akan sedang menyanyi pada jam ini besok?'], ['V:Will|S:she|V:be|V:work~ing|A:tomorrow?', 'Apakah dia akan sedang bekerja besok?']],
    wh: [['A:What|V:will|S:you|V:be|V:do~ing|A:at 7 tomorrow?', 'Apa yang akan sedang kamu lakukan pukul 7 besok?'], ['A:Where|V:will|S:he|V:be|V:stay~ing?', 'Di mana dia akan sedang menginap?']],
    examples: [['S:I|V:will be|V:watch~ing|O:TV|A:at 7 o\'clock tomorrow.', 'Saya akan sedang menonton TV pada pukul 7 besok.'], ['S:He|V:will be|V:rid~ing|O:a bike|A:tomorrow afternoon.', 'Dia akan sedang naik sepeda besok sore.'], ['S:She|V:will be|V:sing~ing|O:a song|A:this time tomorrow.', 'Dia akan sedang menyanyikan lagu pada jam ini besok.'], ['S:We|V:will be|V:swimm~ing|A:in the pool at 3 o\'clock tomorrow.', 'Kami akan sedang berenang di kolam pada pukul 3 besok.'], ['S:They|V:will be|V:play~ing|O:football|A:tomorrow afternoon.', 'Mereka akan sedang bermain sepak bola besok sore.'], ['S:The dog|V:will be|V:runn~ing|A:in the park this time tomorrow.', 'Anjing itu akan sedang berlari di taman pada jam ini besok.']],
    compare: [['Simple Future', 'Hal yang ==akan dilakukan== (rencana atau janji).', 'S:She|V:will|V:sing|A:tomorrow.'], ['Future Continuous', '==Akan sedang berlangsung== pada waktu tertentu.', 'S:She|V:will be|V:sing~ing|A:at 7 o\'clock tomorrow.']],
    fixes: [['I will sleeping at 7 tomorrow.', 'S:I|V:will be|V:sleep~ing|A:at 7 tomorrow.', 'Kurang ==be==.'], ['She will be sing.', 'S:She|V:will be|V:sing~ing.', 'Setelah be, pakai ==ing==.'], ['He will is working.', 'S:He|V:will be|V:work~ing.', 'Setelah will selalu ==be==, bukan is.'], ['Will be you studying?', 'V:Will|S:you|V:be|V:study~ing?', 'Hanya ==will== yang pindah ke depan.']],
    practice: [['mc', "I ___ at 7 o'clock tomorrow.", 'will be sleeping|will sleeping|will be sleep|will is sleeping', 'Will be + verb-ing.'], ['mc', 'We will be ___ a kite this time tomorrow.', 'flying|fly|flew|flies', 'Setelah be pakai ing.'], ['fill', 'Dia akan sedang membaca besok sore', 'She will', 'reading tomorrow afternoon.', 'be', 'Will + be + verb-ing.'], ['fill', 'Mereka tidak akan sedang bermain', 'They', 'be playing.', "won't|will not", 'Negatif: won\'t be.'], ['order', 'Will you be working this time tomorrow?', 'Apakah kamu akan sedang bekerja pada jam ini besok?', 'Will + subjek + be + verb-ing.'], ['order', 'He will be riding a bike.', 'Dia akan sedang naik sepeda', 'Subjek + will be + verb-ing.'], ['mc', 'Will she be studying? Jawaban singkat untuk Ya:', 'Yes, she will.|Yes, she is.|Yes, she does.|Yes, she be.', 'Jawab dengan will.'], ['listen', 'They will be playing football tomorrow afternoon.', 'Mereka akan sedang bermain sepak bola besok sore.|Mereka sedang bermain sepak bola kemarin sore.|Mereka sudah bermain sepak bola besok sore.|Mereka bermain sepak bola setiap sore.', 'Will be playing: akan sedang bermain.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'My mother will be cooking at 6 tomorrow.|My mother will cooking at 6 tomorrow.|My mother will be cooks at 6 tomorrow.|My mother wills be cooking at 6 tomorrow.', 'Will be + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari make + ing.', 'making|makeing|makking|makeng', 'Buang e, tambah ing.'], ['fill', 'Apa yang akan sedang kamu lakukan?', 'What will you', 'doing?', 'be', 'Subjek + be + verb-ing.'], ['mc', 'Pilih kalimat negatif yang benar.', "I won't be sleeping.|I won't sleeping.|I don't will be sleeping.|I will be don't sleeping.", "Won't be + verb-ing."], ['order', 'We will be waiting for you.', 'Kami akan sedang menunggumu', 'Will be + verb-ing.']]
  },

  /* ------------------------------------------------------- 11 */
  {
    id: 'futureperfect', no: 11, title: 'Future Perfect', verb: 'v3',
    video: { file: 'future-perfect-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Akan sudah selesai pada batas waktu tertentu: I will have finished by 5 tomorrow.',
    intro: 'dipakai untuk hal yang <mark class="hl">akan sudah selesai sebelum batas waktu di masa depan</mark>.',
    lead: 'Ada <mark class="hl">batas waktu di depan</mark>, dan pada saat itu kegiatannya sudah selesai.',
    aux: 'will, have', note: 'Will have sama untuk semua subjek, termasuk he dan she, lalu diikuti V3.',
    core: '**will + have** + kata kerja bentuk ke-3 ({{e|V3}}).',
    remember: 'Setelah will selalu {{have}}, bukan has.',
    uses: [['🕔', 'Batas jam', 'Selesai ==paling lambat== jam tertentu.', 'S:I|V:will have|V:done|O:my homework|A:by 5 o\'clock tomorrow.'], ['📅', 'Akhir pekan', 'Selesai ==pada akhir minggu==.', 'S:She|V:will have|V:written|O:a letter|A:by the end of the week.'], ['🎯', 'Target hari', 'Selesai ==pada hari target==.', 'S:We|V:will have|V:clean~ed|O:the room|A:by next Friday.']],
    tip: 'by + waktu di depan artinya batas waktu selesai.',
    signals: [['by 5 o\'clock', 'pada pukul 5'], ['by tomorrow', 'paling lambat besok'], ['by next Friday', 'pada Jumat depan'], ['by the end of the week', 'pada akhir minggu'], ['before', 'sebelum'], ['by the time', 'pada saat']],
    forms: [{ s: 'Semua subjek', pos: 'will have', neg: "won't have" }],
    qFirst: 'Will', qRest: 'have',
    posTip: 'Semua subjek memakai ==will have==, lalu V3.',
    negTip: 'Pakai ==won\'t have== (will not have).',
    askTip: 'Pindahkan ==will== ke depan subjek. Have tetap di belakang subjek.',
    short: 'Yes, I will. / No, she won\'t.',
    pos: [['S:They|V:will have|V:bake~d|O:cookies|A:by 5 o\'clock tomorrow.', 'Mereka akan sudah memanggang kue kering pada pukul 5 besok.'], ['S:She|V:will have|V:bake~d|O:cookies|A:by 5 o\'clock tomorrow.', 'Dia akan sudah memanggang kue kering pada pukul 5 besok.']],
    neg: [['S:They|V:won\'t have|V:finish~ed|A:by 5 o\'clock.', 'Mereka belum akan selesai pada pukul 5.'], ['S:She|V:won\'t have|V:left|A:by tomorrow.', 'Dia belum akan berangkat paling lambat besok.']],
    ask: [['V:Will|S:they|V:have|V:finish~ed|A:by 5 o\'clock?', 'Apakah mereka akan sudah selesai pada pukul 5?'], ['V:Will|S:she|V:have|V:arrive~d|A:by tonight?', 'Apakah dia akan sudah tiba malam ini?']],
    wh: [['A:What|V:will|S:you|V:have|V:done|A:by tomorrow?', 'Apa yang akan sudah kamu kerjakan besok?'], ['A:How many pages|V:will|S:he|V:have|V:read?', 'Berapa halaman yang akan sudah dia baca?']],
    examples: [['S:I|V:will have|V:wash~ed|O:the dishes|A:by 5 o\'clock tomorrow.', 'Saya akan sudah mencuci piring pada pukul 5 besok.'], ['S:He|V:will have|V:built|O:a sandcastle|A:by next Friday.', 'Dia akan sudah membuat istana pasir pada Jumat depan.'], ['S:She|V:will have|V:bake~d|O:cookies|A:by 8 o\'clock tonight.', 'Dia akan sudah memanggang kue kering pada pukul 8 malam ini.'], ['S:We|V:will have|V:paint~ed|O:the wall|A:by the end of the week.', 'Kami akan sudah mengecat dinding pada akhir minggu ini.'], ['S:They|V:will have|V:eaten|O:an apple|A:by 8 o\'clock tonight.', 'Mereka akan sudah makan apel pada pukul 8 malam ini.'], ['S:The cat|V:will have|V:drunk|O:milk|A:by 5 o\'clock tomorrow.', 'Kucing itu akan sudah minum susu pada pukul 5 besok.']],
    compare: [['Simple Future', '==Akan terjadi==, belum tentu selesai.', 'S:She|V:will|V:bake|O:cookies|A:tomorrow.'], ['Future Perfect', '==Sudah selesai== pada batas waktu di depan.', 'S:She|V:will have|V:bake~d|O:cookies|A:by 5 o\'clock tomorrow.']],
    fixes: [['She will has finished by 5.', 'S:She|V:will have|V:finish~ed|A:by 5.', 'Setelah will selalu ==have==.'], ['I will have ate by then.', 'S:I|V:will have|V:eaten|A:by then.', 'Pakai ==V3==: eaten.'], ['They will finished by Friday.', 'S:They|V:will have|V:finish~ed|A:by Friday.', 'Kurang ==have==.'], ['Will have you done it?', 'V:Will|S:you|V:have|V:done|O:it?', 'Hanya ==will== yang pindah ke depan.']],
    practice: [['mc', "I ___ my homework by 5 o'clock tomorrow.", 'will have done|will has done|will have did|will have do', 'Will have + V3.'], ['mc', 'He will have ___ a sandcastle by next Friday.', 'built|build|builded|building', 'V3 dari build adalah built.'], ['fill', 'Dia akan sudah menulis surat pada akhir minggu', 'She will', 'written a letter by the end of the week.', 'have', 'She juga memakai will have.'], ['fill', 'Mereka belum akan selesai pada pukul 5', 'They', "have finished by 5 o'clock.", "won't|will not", 'Negatif: won\'t have.'], ['order', 'Will you have eaten by tonight?', 'Apakah kamu akan sudah makan malam ini?', 'Will + subjek + have + V3.'], ['order', 'We will have cleaned the room by Friday.', 'Kami akan sudah membersihkan kamar pada hari Jumat', 'Will have + V3.'], ['mc', 'Will she have arrived? Jawaban singkat untuk Ya:', 'Yes, she will.|Yes, she has.|Yes, she does.|Yes, she is.', 'Jawab dengan will.'], ['listen', "The cat will have drunk milk by 5 o'clock.", 'Kucing itu akan sudah minum susu pada pukul 5.|Kucing itu mulai minum susu pukul 5.|Kucing itu minum susu setiap pukul 5.|Kucing itu sedang minum susu pukul 5 kemarin.', 'Will have drunk by: akan sudah minum paling lambat jam itu.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'He will have finished by Monday.|He will has finished by Monday.|He will have finish by Monday.|He will finished by Monday.', 'Will have + V3.'], ['mc', 'Pilih V3 yang benar dari write.', 'written|wrote|writed|writing', 'write, wrote, written.'], ['fill', 'Apa yang akan sudah kamu kerjakan besok?', 'What will you', 'done by tomorrow?', 'have', 'Subjek + have + V3.'], ['mc', 'Kata penanda mana yang cocok untuk Future Perfect?', 'by next Friday|last Friday|at the moment|every Friday', 'By + waktu di depan menunjukkan batas selesai.'], ['order', 'I will have left before you arrive.', 'Saya akan sudah pergi sebelum kamu tiba', 'Will have + V3.']]
  },

  /* ------------------------------------------------------- 12 */
  {
    id: 'futureperfectcontinuous', no: 12, title: 'Future Perfect Continuous', verb: 'ing',
    video: { file: 'future-perfect-continuous-penjelasan', length: 'sekitar 4,5 menit' },
    summary: 'Lamanya kegiatan sampai satu waktu di depan: I will have been studying for two hours.',
    intro: 'dipakai untuk menyatakan <mark class="hl">sudah berapa lama sebuah kegiatan berlangsung pada satu waktu di masa depan</mark>.',
    lead: 'Dua tandanya: <mark class="hl">lama waktu (for)</mark> dan <mark class="hl">batas waktu di depan (by)</mark>.',
    aux: 'will, have, been', note: 'Will have been sama untuk semua subjek, lalu diikuti kata kerja berakhiran ing.',
    core: '**will + have been** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Pola umum: {{will have been}} + ing + for ... + by ...',
    uses: [['🕔', 'Lama sampai besok', 'Dihitung ==sampai jam== besok.', 'S:I|V:will have been|V:study~ing|A:for two hours by 5 o\'clock tomorrow.'], ['📅', 'Lama sampai hari itu', 'Dihitung ==sampai hari== tertentu.', 'S:She|V:will have been|V:paint~ing|O:the wall|A:for three hours by next Friday.'], ['🌙', 'Lama sampai malam', 'Dihitung ==sampai malam ini==.', 'S:They|V:will have been|V:play~ing|O:football|A:for two hours by 8 tonight.']],
    tip: 'for menunjukkan lamanya, by menunjukkan sampai kapan dihitung.',
    signals: [['for', 'selama'], ['by 5 o\'clock tomorrow', 'pada pukul 5 besok'], ['by next Friday', 'pada Jumat depan'], ['by the time', 'pada saat'], ['by the end of the year', 'pada akhir tahun'], ['how long', 'berapa lama']],
    forms: [{ s: 'Semua subjek', pos: 'will have been', neg: "won't have been" }],
    qFirst: 'Will', qRest: 'have been',
    posTip: 'Semua subjek memakai ==will have been==.',
    negTip: 'Pakai ==won\'t have been==.',
    askTip: 'Hanya ==will== yang pindah ke depan subjek.',
    short: 'Yes, they will. / No, she won\'t.',
    pos: [['S:They|V:will have been|V:cook~ing|A:for two hours by 8 o\'clock tonight.', 'Mereka akan sudah memasak selama dua jam pada pukul 8 malam ini.'], ['S:She|V:will have been|V:cook~ing|A:for two hours by 8 o\'clock tonight.', 'Dia akan sudah memasak selama dua jam pada pukul 8 malam ini.']],
    neg: [['S:They|V:won\'t have been|V:cook~ing|A:for two hours by then.', 'Mereka belum akan memasak selama dua jam pada saat itu.'], ['S:She|V:won\'t have been|V:work~ing|A:for long by then.', 'Dia belum akan lama bekerja pada saat itu.']],
    ask: [['V:Will|S:they|V:have been|V:cook~ing|A:for two hours by then?', 'Apakah mereka akan sudah memasak dua jam pada saat itu?'], ['V:Will|S:she|V:have been|V:work~ing|A:for a year?', 'Apakah dia akan sudah bekerja selama setahun?']],
    wh: [['A:How long|V:will|S:you|V:have been|V:study~ing|A:by June?', 'Sudah berapa lama kamu akan belajar pada bulan Juni?'], ['A:What|V:will|S:he|V:have been|V:do~ing|A:all that time?', 'Apa yang akan sudah dia kerjakan selama itu?']],
    examples: [['S:I|V:will have been|V:wait~ing|A:for two hours by 5 o\'clock tomorrow.', 'Saya akan sudah menunggu selama dua jam pada pukul 5 besok.'], ['S:He|V:will have been|V:play~ing|O:the piano|A:for three hours by next Friday.', 'Dia akan sudah bermain piano selama tiga jam pada Jumat depan.'], ['S:She|V:will have been|V:cook~ing|A:for two hours by 8 o\'clock tonight.', 'Dia akan sudah memasak selama dua jam pada pukul 8 malam ini.'], ['S:We|V:will have been|V:work~ing|A:in the garden for two hours by 5 o\'clock.', 'Kami akan sudah bekerja di kebun selama dua jam pada pukul 5.'], ['S:They|V:will have been|V:swimm~ing|A:for three hours by next Friday.', 'Mereka akan sudah berenang selama tiga jam pada Jumat depan.'], ['S:The dog|V:will have been|V:runn~ing|A:for two hours by 8 o\'clock tonight.', 'Anjing itu akan sudah berlari selama dua jam pada pukul 8 malam ini.']],
    compare: [['Future Perfect', '==Hasilnya==: sudah selesai pada batas waktu.', 'S:She|V:will have|V:cook~ed|O:dinner|A:by 8 tonight.'], ['Future Perfect Continuous', '==Lamanya kegiatan== sampai waktu di depan.', 'S:She|V:will have been|V:cook~ing|A:for two hours by 8 tonight.']],
    fixes: [['She will has been working for a year.', 'S:She|V:will have been|V:work~ing|A:for a year.', 'Setelah will selalu ==have==.'], ['I will have waiting for two hours.', 'S:I|V:will have been|V:wait~ing|A:for two hours.', 'Kurang ==been==.'], ['They will have been play.', 'S:They|V:will have been|V:play~ing.', 'Setelah been, pakai ==ing==.'], ['He will been studying.', 'S:He|V:will have been|V:study~ing.', 'Kurang ==have==.']],
    practice: [['mc', 'By 5 o\'clock, I ___ for two hours.', 'will have been waiting|will has been waiting|will have waiting|will been waiting', 'Will have been + verb-ing.'], ['mc', 'She will have been ___ the wall for three hours.', 'painting|paint|painted|paints', 'Setelah been pakai ing.'], ['fill', 'Mereka akan sudah bermain selama dua jam', 'They will have', 'playing for two hours.', 'been', 'Will have been + verb-ing.'], ['fill', 'Dia belum akan lama bekerja', 'He', 'have been working for long.', "won't|will not", 'Negatif: won\'t have been.'], ['order', 'Will you have been studying for a year?', 'Apakah kamu akan sudah belajar selama setahun?', 'Will + subjek + have been + verb-ing.'], ['order', 'We will have been working for two hours.', 'Kami akan sudah bekerja selama dua jam', 'Will have been + verb-ing.'], ['mc', 'Will they have been waiting? Jawaban singkat untuk Tidak:', "No, they won't.|No, they haven't.|No, they aren't.|No, they don't.", "Jawab dengan won't."], ['listen', 'The dog will have been running for two hours.', 'Anjing itu akan sudah berlari selama dua jam.|Anjing itu akan berlari dua jam lagi.|Anjing itu sudah berlari dua jam yang lalu.|Anjing itu berlari setiap dua jam.', 'Will have been running for: akan sudah berlari selama.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'By June, he will have been working here for a year.|By June, he will has been working here for a year.|By June, he will have been work here for a year.|By June, he will have working here for a year.', 'Will have been + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari swim + ing.', 'swimming|swiming|swimeing|swimmin', 'Gandakan m.'], ['fill', 'Sudah berapa lama kamu akan belajar?', 'How long', 'you have been studying?', 'will', 'Kata tanya + will + subjek.'], ['mc', 'Dua tanda utama tense ini adalah:', 'for (lama) dan by (batas waktu)|yesterday dan ago|now dan right now|always dan every day', 'Lama waktu dan batas di masa depan.'], ['order', 'She will have been cooking all day.', 'Dia akan sudah memasak sepanjang hari', 'Will have been + verb-ing.']]
  },

  /* ------------------------------------------------------- 13 */
  {
    id: 'simplepastfuture', no: 13, title: 'Simple Past Future', verb: 'v1',
    video: { file: 'simple-past-future-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Rencana yang diucapkan di masa lalu: She said that she would visit Grandma.',
    intro: 'dipakai untuk menyatakan <mark class="hl">sesuatu yang dulu dikatakan akan terjadi</mark>.',
    lead: 'Rencana, janji, atau prediksi <mark class="hl">dilihat dari masa lalu</mark>.',
    aux: 'would', note: 'Would sama untuk semua subjek. Kata kerjanya polos.',
    core: '**would** + kata kerja dasar ({{e|V1}}).',
    remember: 'Kalau kata pelapornya lampau (said, told, promised), {{will}} berubah menjadi {{would}}.',
    uses: [['🗣️', 'Rencana lampau', 'Rencana yang ==dulu diucapkan==.', 'T:Mom said that|S:she|V:would|V:visit|O:Grandma|A:the next day.'], ['🤝', 'Janji lampau', 'Janji yang ==dulu diberikan==.', 'T:Tom promised that|S:he|V:would|V:help|O:the teacher.'], ['🔮', 'Prediksi lampau', 'Perkiraan ==waktu itu==.', 'T:Dad thought that|S:they|V:would|V:play|O:football.']],
    tip: 'tomorrow berubah menjadi the next day, next week menjadi the following week.',
    signals: [['the next day', 'keesokan harinya'], ['the following week', 'minggu berikutnya'], ['the next morning', 'keesokan paginya'], ['the next Sunday', 'hari Minggu berikutnya'], ['later', 'kemudian'], ['that night', 'malam itu']],
    forms: [{ s: 'Semua subjek', pos: 'would', neg: "wouldn't" }],
    qFirst: 'Would', qRest: '',
    posTip: 'Semua subjek memakai ==would==, lalu V1.',
    negTip: 'Would not disingkat ==wouldn\'t==.',
    askTip: 'Pindahkan ==would== ke depan subjek.',
    short: 'Yes, they would. / No, she wouldn\'t.',
    pos: [['S:They|V:would|V:play|O:football|A:the next day.', 'Mereka akan bermain sepak bola keesokan harinya.'], ['S:She|V:would|V:play|O:football|A:the next day.', 'Dia akan bermain sepak bola keesokan harinya.']],
    neg: [['S:They|V:wouldn\'t|V:play|O:football|A:the next day.', 'Mereka tidak akan bermain sepak bola keesokan harinya.'], ['S:She|V:wouldn\'t|V:come|A:that night.', 'Dia tidak akan datang malam itu.']],
    ask: [['V:Would|S:they|V:play|O:football|A:the next day?', 'Apakah mereka akan bermain sepak bola keesokan harinya?'], ['V:Would|S:she|V:come|A:that night?', 'Apakah dia akan datang malam itu?']],
    wh: [['A:What|V:would|S:you|V:do|A:the next day?', 'Apa yang akan kamu lakukan keesokan harinya?'], ['A:Where|V:would|S:he|V:go?', 'Waktu itu dia akan pergi ke mana?']],
    examples: [['T:Mom said that|S:she|V:would|V:play|O:football|A:the next day.', 'Ibu bilang dia akan bermain sepak bola keesokan harinya.'], ['T:Dad said that|S:he|V:would|V:visit|O:Grandma|A:the next Sunday.', 'Ayah bilang dia akan mengunjungi nenek hari Minggu berikutnya.'], ['T:Tom said that|S:I|V:would|V:buy|O:a gift|A:the following week.', 'Tom bilang saya akan membeli hadiah minggu berikutnya.'], ['T:Ana said that|S:they|V:would|V:bake|O:cookies|A:the next morning.', 'Ana bilang mereka akan memanggang kue kering keesokan paginya.'], ['T:Mom said that|S:we|V:would|V:fly|O:a kite|A:the next Sunday.', 'Ibu bilang kami akan menerbangkan layang-layang hari Minggu berikutnya.'], ['T:Ana said that|S:the dog|V:would|V:chase|O:a ball|A:the next morning.', 'Ana bilang anjing itu akan mengejar bola keesokan paginya.']],
    compare: [['Simple Future', 'Rencana dilaporkan ==sekarang== (says, will).', 'T:Mom says that|S:she|V:will|V:play|O:football|A:tomorrow.'], ['Simple Past Future', 'Rencana dari ==masa lalu== (said, would).', 'T:Mom said that|S:she|V:would|V:play|O:football|A:the next day.']],
    fixes: [['Mom said that she will go the next day.', 'T:Mom said that|S:she|V:would|V:go|A:the next day.', 'Setelah said, will menjadi ==would==.'], ['He said he would goes.', 'T:He said|S:he|V:would|V:go.', 'Setelah would, kata kerja ==polos==.'], ['She said she would to help.', 'T:She said|S:she|V:would|V:help.', 'Tidak perlu ==to== setelah would.'], ['Did you would come?', 'V:Would|S:you|V:come?', 'Pertanyaan cukup memindahkan ==would==.']],
    practice: [['mc', 'Mom said that she ___ Grandma the next day.', 'would visit|would visits|would visited|would to visit', 'Would + V1.'], ['mc', 'Tom promised that he ___ me.', 'would help|would helps|would helping|would helped', 'Setelah would, kata kerja polos.'], ['fill', 'Ayah bilang mereka akan bermain', 'Dad said that they', 'play.', 'would', 'Kata pelapor lampau memakai would.'], ['fill', 'Dia bilang dia tidak akan datang', 'He said that he', 'come.', "wouldn't|would not", 'Negatif: wouldn\'t + V1.'], ['order', 'Would you come the next day?', 'Apakah kamu akan datang keesokan harinya?', 'Would + subjek + V1.'], ['order', 'She said she would call me.', 'Dia bilang dia akan meneleponku', 'Said + subjek + would + V1.'], ['mc', 'Ubah: "I will go tomorrow." menjadi He said that ...', 'he would go the next day.|he will goes the next day.|he would goes tomorrow.|he would going the next day.', 'Will menjadi would, tomorrow menjadi the next day.'], ['listen', 'Ana said that they would bake cookies.', 'Ana bilang mereka akan memanggang kue kering.|Ana bilang mereka sudah memanggang kue kering.|Ana sedang memanggang kue kering.|Ana memanggang kue kering setiap hari.', 'Would bake: akan memanggang (dilihat dari masa lalu).']],
    review: [['mc', 'Pilih kalimat yang benar.', 'I thought it would rain.|I thought it would rains.|I thought it would raining.|I thought it woulds rain.', 'Would + V1.'], ['mc', '"next week" dalam kalimat laporan lampau menjadi:', 'the following week|the last week|this week ago|week next', 'Next week menjadi the following week.'], ['fill', 'Apa yang akan kamu lakukan?', 'What', 'you do?', 'would', 'Kata tanya + would + subjek.'], ['mc', 'Would she come? Jawaban singkat untuk Ya:', 'Yes, she would.|Yes, she will does.|Yes, she did would.|Yes, she comes.', 'Jawab dengan would.'], ['order', 'They said they would wait.', 'Mereka bilang mereka akan menunggu', 'Would + V1.']]
  },

  /* ------------------------------------------------------- 14 */
  {
    id: 'pastfuturecontinuous', no: 14, title: 'Past Future Continuous', verb: 'ing',
    video: { file: 'past-future-continuous-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Dulu dikatakan akan sedang berlangsung: She said that she would be reading.',
    intro: 'dipakai untuk kegiatan yang <mark class="hl">dulu dikatakan akan sedang berlangsung pada waktu tertentu</mark>.',
    lead: 'Gabungan <mark class="hl">sudut pandang masa lalu</mark> dan kegiatan yang <mark class="hl">sedang berlangsung</mark>.',
    aux: 'would, be', note: 'Would be sama untuk semua subjek, lalu diikuti kata kerja berakhiran ing.',
    core: '**would + be** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Jangan lupa {{be}} setelah would.',
    uses: [['🕖', 'Pukul tertentu', 'Pada ==jam tertentu== keesokan harinya.', 'T:Mom said that|S:she|V:would be|V:read~ing|A:at 7 the next day.'], ['🔄', 'Jam yang sama', '==Jam yang sama== keesokan harinya.', 'T:Dad said that|S:they|V:would be|V:play~ing|A:this time the next day.'], ['🕒', 'Waktu lain', 'Pada ==waktu lain== yang disebut.', 'T:Tom said that|S:I|V:would be|V:sleep~ing|A:at 3 the next day.']],
    tip: 'tomorrow berubah menjadi the next day.',
    signals: [['at 7 o\'clock the next day', 'pukul 7 keesokan harinya'], ['this time the next day', 'jam yang sama keesokan harinya'], ['at that time', 'pada waktu itu'], ['when', 'ketika'], ['all the next day', 'sepanjang hari berikutnya'], ['that evening', 'sore itu']],
    forms: [{ s: 'Semua subjek', pos: 'would be', neg: "wouldn't be" }],
    qFirst: 'Would', qRest: 'be',
    posTip: 'Semua subjek memakai ==would be==.',
    negTip: 'Pakai ==wouldn\'t be==.',
    askTip: 'Pindahkan ==would== ke depan subjek. Be tetap di belakang subjek.',
    short: 'Yes, they would. / No, she wouldn\'t.',
    pos: [['S:They|V:would be|V:cook~ing|O:dinner|A:at 7 o\'clock the next day.', 'Mereka akan sedang memasak makan malam pada pukul 7 keesokan harinya.'], ['S:She|V:would be|V:cook~ing|O:dinner|A:at 7 o\'clock the next day.', 'Dia akan sedang memasak makan malam pada pukul 7 keesokan harinya.']],
    neg: [['S:They|V:wouldn\'t be|V:cook~ing|A:at that time.', 'Mereka tidak akan sedang memasak pada waktu itu.'], ['S:She|V:wouldn\'t be|V:work~ing|A:the next day.', 'Dia tidak akan sedang bekerja keesokan harinya.']],
    ask: [['V:Would|S:they|V:be|V:cook~ing|A:at that time?', 'Apakah mereka akan sedang memasak pada waktu itu?'], ['V:Would|S:she|V:be|V:work~ing|A:the next day?', 'Apakah dia akan sedang bekerja keesokan harinya?']],
    wh: [['A:What|V:would|S:you|V:be|V:do~ing|A:at that time?', 'Apa yang akan sedang kamu lakukan pada waktu itu?'], ['A:Where|V:would|S:he|V:be|V:stay~ing?', 'Waktu itu dia akan sedang menginap di mana?']],
    examples: [['T:Mom said that|S:she|V:would be|V:cook~ing|A:at 7 the next day.', 'Ibu bilang dia akan sedang memasak pada pukul 7 keesokan harinya.'], ['T:Dad said that|S:he|V:would be|V:watch~ing|O:TV|A:this time the next day.', 'Ayah bilang dia akan sedang menonton TV pada jam yang sama keesokan harinya.'], ['T:Tom said that|S:I|V:would be|V:do~ing|O:homework|A:at 3 the next day.', 'Tom bilang saya akan sedang mengerjakan PR pada pukul 3 keesokan harinya.'], ['T:Ana said that|S:they|V:would be|V:play~ing|O:football|A:at 7 the next day.', 'Ana bilang mereka akan sedang bermain sepak bola pada pukul 7 keesokan harinya.'], ['T:Mom said that|S:we|V:would be|V:swimm~ing|A:this time the next day.', 'Ibu bilang kami akan sedang berenang pada jam yang sama keesokan harinya.'], ['T:Dad said that|S:the dog|V:would be|V:runn~ing|A:at 3 the next day.', 'Ayah bilang anjing itu akan sedang berlari pada pukul 3 keesokan harinya.']],
    compare: [['Future Continuous', 'Dilaporkan ==sekarang== (says, will be).', 'T:Mom says that|S:she|V:will be|V:cook~ing|A:at 7 tomorrow.'], ['Past Future Continuous', 'Dari ==masa lalu== (said, would be).', 'T:Mom said that|S:she|V:would be|V:cook~ing|A:at 7 the next day.']],
    fixes: [['She said she would cooking.', 'T:She said|S:she|V:would be|V:cook~ing.', 'Kurang ==be==.'], ['He said he would be sleep.', 'T:He said|S:he|V:would be|V:sleep~ing.', 'Setelah be, pakai ==ing==.'], ['Mom said she will be working the next day.', 'T:Mom said|S:she|V:would be|V:work~ing|A:the next day.', 'Setelah said, pakai ==would==.'], ['Would be you playing?', 'V:Would|S:you|V:be|V:play~ing?', 'Hanya ==would== yang pindah ke depan.']],
    practice: [['mc', 'Mom said that she ___ at 7 the next day.', 'would be reading|would reading|would be read|would is reading', 'Would be + verb-ing.'], ['mc', 'Dad said that they would be ___ football.', 'playing|play|played|plays', 'Setelah be pakai ing.'], ['fill', 'Tom bilang saya akan sedang tidur', 'Tom said that I would', 'sleeping.', 'be', 'Would + be + verb-ing.'], ['fill', 'Dia bilang dia tidak akan sedang bekerja', 'She said she', 'be working.', "wouldn't|would not", "Negatif: wouldn't be."], ['order', 'Would you be studying at that time?', 'Apakah kamu akan sedang belajar pada waktu itu?', 'Would + subjek + be + verb-ing.'], ['order', 'He said he would be waiting.', 'Dia bilang dia akan sedang menunggu', 'Would be + verb-ing.'], ['mc', 'Would they be playing? Jawaban singkat untuk Tidak:', "No, they wouldn't.|No, they weren't be.|No, they don't.|No, they won't be would.", "Jawab dengan wouldn't."], ['listen', 'Dad said that he would be watching TV.', 'Ayah bilang dia akan sedang menonton TV.|Ayah bilang dia sudah menonton TV.|Ayah sedang menonton TV sekarang.|Ayah menonton TV setiap hari.', 'Would be watching: akan sedang menonton.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'I knew she would be sleeping at midnight.|I knew she would sleeping at midnight.|I knew she would be sleeps at midnight.|I knew she woulds be sleeping at midnight.', 'Would be + verb-ing.'], ['mc', 'Pilih ejaan yang benar dari dance + ing.', 'dancing|danceing|danccing|danceng', 'Buang e, tambah ing.'], ['fill', 'Apa yang akan sedang kamu lakukan?', 'What would you', 'doing?', 'be', 'Subjek + be + verb-ing.'], ['mc', '"tomorrow" dalam laporan lampau menjadi:', 'the next day|yesterday|the day ago|next the day', 'Tomorrow menjadi the next day.'], ['order', 'They said they would be working.', 'Mereka bilang mereka akan sedang bekerja', 'Would be + verb-ing.']]
  },

  /* ------------------------------------------------------- 15 */
  {
    id: 'pastfutureperfect', no: 15, title: 'Past Future Perfect', verb: 'v3',
    video: { file: 'past-future-perfect-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Dulu dikatakan akan sudah selesai: She said that she would have cleaned the room.',
    intro: 'dipakai untuk hal yang <mark class="hl">dulu diperkirakan akan sudah selesai pada batas waktu tertentu</mark>.',
    lead: 'Dilihat dari masa lalu, pada <mark class="hl">batas waktu itu kegiatannya sudah selesai</mark>.',
    aux: 'would, have', note: 'Would have sama untuk semua subjek, lalu diikuti V3.',
    core: '**would + have** + kata kerja bentuk ke-3 ({{e|V3}}).',
    remember: 'Setelah would selalu {{have}}, bukan has.',
    uses: [['🕔', 'Batas jam', 'Selesai ==paling lambat== jam tertentu.', 'T:Mom said that|S:she|V:would have|V:clean~ed|O:the room|A:by 5 the next day.'], ['📅', 'Batas hari', 'Selesai ==pada hari tertentu==.', 'T:Dad said that|S:they|V:would have|V:paint~ed|O:the wall|A:by the following Friday.'], ['🗓️', 'Akhir pekan itu', 'Selesai ==pada akhir minggu itu==.', 'T:Tom said that|S:I|V:would have|V:written|O:a letter|A:by the end of that week.']],
    tip: 'dalam kalimat pengandaian, would have + V3 juga berarti seharusnya akan terjadi tetapi tidak: I would have come if I had known.',
    signals: [['by 5 o\'clock the next day', 'pukul 5 keesokan harinya'], ['by the following Friday', 'pada Jumat berikutnya'], ['by the end of that week', 'pada akhir minggu itu'], ['by then', 'pada saat itu'], ['by that night', 'pada malam itu'], ['before', 'sebelum']],
    forms: [{ s: 'Semua subjek', pos: 'would have', neg: "wouldn't have" }],
    qFirst: 'Would', qRest: 'have',
    posTip: 'Semua subjek memakai ==would have==, lalu V3.',
    negTip: 'Pakai ==wouldn\'t have==.',
    askTip: 'Pindahkan ==would== ke depan subjek. Have tetap di belakang subjek.',
    short: 'Yes, they would. / No, she wouldn\'t.',
    pos: [['S:They|V:would have|V:bake~d|O:cookies|A:by 5 o\'clock the next day.', 'Mereka akan sudah memanggang kue kering pada pukul 5 keesokan harinya.'], ['S:She|V:would have|V:bake~d|O:cookies|A:by 5 o\'clock the next day.', 'Dia akan sudah memanggang kue kering pada pukul 5 keesokan harinya.']],
    neg: [['S:They|V:wouldn\'t have|V:finish~ed|A:by then.', 'Mereka belum akan selesai pada saat itu.'], ['S:She|V:wouldn\'t have|V:left|A:by that night.', 'Dia belum akan pergi pada malam itu.']],
    ask: [['V:Would|S:they|V:have|V:finish~ed|A:by then?', 'Apakah mereka akan sudah selesai pada saat itu?'], ['V:Would|S:she|V:have|V:arrive~d|A:by that night?', 'Apakah dia akan sudah tiba malam itu?']],
    wh: [['A:What|V:would|S:you|V:have|V:done|A:by then?', 'Apa yang akan sudah kamu kerjakan pada saat itu?'], ['A:Where|V:would|S:he|V:have|V:gone?', 'Waktu itu dia akan sudah pergi ke mana?']],
    examples: [['T:Mom said that|S:she|V:would have|V:bake~d|O:cookies|A:by 5 the next day.', 'Ibu bilang dia akan sudah memanggang kue kering pada pukul 5 keesokan harinya.'], ['T:Dad said that|S:he|V:would have|V:built|O:a sandcastle|A:by the following Friday.', 'Ayah bilang dia akan sudah membuat istana pasir pada Jumat berikutnya.'], ['T:Tom said that|S:I|V:would have|V:done|O:homework|A:by 8 that night.', 'Tom bilang saya akan sudah mengerjakan PR pada pukul 8 malam itu.'], ['T:Ana said that|S:they|V:would have|V:wash~ed|O:the dishes|A:by the end of that week.', 'Ana bilang mereka akan sudah mencuci piring pada akhir minggu itu.'], ['T:Mom said that|S:we|V:would have|V:eaten|O:an apple|A:by 5 the next day.', 'Ibu bilang kami akan sudah makan apel pada pukul 5 keesokan harinya.'], ['T:Dad said that|S:the cat|V:would have|V:drunk|O:milk|A:by 8 that night.', 'Ayah bilang kucing itu akan sudah minum susu pada pukul 8 malam itu.']],
    compare: [['Future Perfect', 'Dilaporkan ==sekarang== (says, will have).', 'T:Mom says that|S:she|V:will have|V:bake~d|O:cookies|A:by 5 tomorrow.'], ['Past Future Perfect', 'Dari ==masa lalu== (said, would have).', 'T:Mom said that|S:she|V:would have|V:bake~d|O:cookies|A:by 5 the next day.']],
    fixes: [['He said he would has finished.', 'T:He said|S:he|V:would have|V:finish~ed.', 'Setelah would selalu ==have==.'], ['I would have ate by then.', 'S:I|V:would have|V:eaten|A:by then.', 'Pakai ==V3==: eaten.'], ['She would of come.', 'S:She|V:would have|V:come.', 'Bunyinya mirip, tetapi yang benar ==have==, bukan of.'], ['Would have you done it?', 'V:Would|S:you|V:have|V:done|O:it?', 'Hanya ==would== yang pindah ke depan.']],
    practice: [['mc', 'Mom said she ___ the room by 5 the next day.', 'would have cleaned|would has cleaned|would have clean|would cleaned', 'Would have + V3.'], ['mc', 'Dad said they would have ___ the wall by Friday.', 'painted|paint|painting|paints', 'Pakai V3.'], ['fill', 'Tom bilang saya akan sudah menulis surat', 'Tom said I would', 'written a letter.', 'have', 'Would + have + V3.'], ['fill', 'Mereka belum akan selesai', 'They', 'have finished.', "wouldn't|would not", "Negatif: wouldn't have."], ['order', 'Would you have finished by then?', 'Apakah kamu akan sudah selesai pada saat itu?', 'Would + subjek + have + V3.'], ['order', 'She said she would have left.', 'Dia bilang dia akan sudah pergi', 'Would have + V3.'], ['mc', 'Would he have arrived? Jawaban singkat untuk Ya:', 'Yes, he would.|Yes, he has.|Yes, he did.|Yes, he is.', 'Jawab dengan would.'], ['listen', 'The cat would have drunk milk by that night.', 'Kucing itu akan sudah minum susu pada malam itu.|Kucing itu minum susu setiap malam.|Kucing itu sedang minum susu malam ini.|Kucing itu baru akan membeli susu.', 'Would have drunk by: akan sudah minum paling lambat saat itu.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'I would have come if I had known.|I would has come if I had known.|I would have came if I had known.|I would of come if I had known.', 'Would have + V3 (come).'], ['mc', 'Pilih V3 yang benar dari eat.', 'eaten|ate|eated|eating', 'eat, ate, eaten.'], ['fill', 'Apa yang akan sudah kamu kerjakan?', 'What would you', 'done?', 'have', 'Subjek + have + V3.'], ['mc', 'Pilih kalimat negatif yang benar.', "He wouldn't have finished.|He wouldn't has finished.|He didn't would have finished.|He wouldn't have finish.", "Wouldn't have + V3."], ['order', 'They would have eaten by then.', 'Mereka akan sudah makan pada saat itu', 'Would have + V3.']]
  },

  /* ------------------------------------------------------- 16 */
  {
    id: 'pastfutureperfectcontinuous', no: 16, title: 'Past Future Perfect Continuous', verb: 'ing',
    video: { file: 'past-future-perfect-continuous-penjelasan', length: 'sekitar 4 menit' },
    summary: 'Dulu diperkirakan sudah berlangsung berapa lama: She would have been cooking for two hours.',
    intro: 'dipakai untuk menyatakan <mark class="hl">dulu diperkirakan sebuah kegiatan akan sudah berlangsung berapa lama</mark>.',
    lead: 'Dari sudut pandang masa lalu, yang ditekankan adalah <mark class="hl">lamanya kegiatan sampai satu titik waktu</mark>.',
    aux: 'would, have, been', note: 'Would have been sama untuk semua subjek, lalu diikuti kata kerja berakhiran ing.',
    core: '**would + have been** + kata kerja berakhiran {{e|ing}}.',
    remember: 'Pola umum: {{would have been}} + ing + for ... + by ...',
    uses: [['🕔', 'Sampai saat itu', 'Dihitung ==sampai saat== yang disebut.', 'T:Mom said that|S:she|V:would have been|V:study~ing|A:for two hours by then.'], ['🌙', 'Sampai malam itu', 'Dihitung ==sampai malam itu==.', 'T:Dad said that|S:they|V:would have been|V:paint~ing|A:for three hours by that night.'], ['📅', 'Sampai keesokan hari', 'Dihitung ==sampai keesokan harinya==.', 'T:Tom said that|S:I|V:would have been|V:play~ing|A:for two hours by the next day.']],
    tip: 'for menunjukkan lamanya, by menunjukkan sampai kapan dihitung.',
    signals: [['for', 'selama'], ['by then', 'pada saat itu'], ['by that night', 'pada malam itu'], ['by the next day', 'pada keesokan harinya'], ['since', 'sejak'], ['how long', 'berapa lama']],
    forms: [{ s: 'Semua subjek', pos: 'would have been', neg: "wouldn't have been" }],
    qFirst: 'Would', qRest: 'have been',
    posTip: 'Semua subjek memakai ==would have been==.',
    negTip: 'Pakai ==wouldn\'t have been==.',
    askTip: 'Hanya ==would== yang pindah ke depan subjek.',
    short: 'Yes, they would. / No, she wouldn\'t.',
    pos: [['S:They|V:would have been|V:cook~ing|A:for two hours by then.', 'Mereka akan sudah memasak selama dua jam pada saat itu.'], ['S:She|V:would have been|V:cook~ing|A:for two hours by then.', 'Dia akan sudah memasak selama dua jam pada saat itu.']],
    neg: [['S:They|V:wouldn\'t have been|V:cook~ing|A:for two hours by then.', 'Mereka belum akan memasak selama dua jam pada saat itu.'], ['S:She|V:wouldn\'t have been|V:work~ing|A:for long by then.', 'Dia belum akan lama bekerja pada saat itu.']],
    ask: [['V:Would|S:they|V:have been|V:cook~ing|A:for two hours by then?', 'Apakah mereka akan sudah memasak dua jam pada saat itu?'], ['V:Would|S:she|V:have been|V:work~ing|A:for a year?', 'Apakah dia akan sudah bekerja selama setahun?']],
    wh: [['A:How long|V:would|S:you|V:have been|V:wait~ing|A:by then?', 'Sudah berapa lama kamu akan menunggu pada saat itu?'], ['A:What|V:would|S:he|V:have been|V:do~ing?', 'Waktu itu apa yang akan sudah dia kerjakan dari tadi?']],
    examples: [['T:Mom said that|S:she|V:would have been|V:cook~ing|A:for two hours by then.', 'Ibu bilang dia akan sudah memasak selama dua jam pada saat itu.'], ['T:Dad said that|S:he|V:would have been|V:play~ing|O:the piano|A:for three hours by that night.', 'Ayah bilang dia akan sudah bermain piano selama tiga jam pada malam itu.'], ['T:Tom said that|S:I|V:would have been|V:wait~ing|A:for two hours by the next day.', 'Tom bilang saya akan sudah menunggu selama dua jam pada keesokan harinya.'], ['T:Ana said that|S:they|V:would have been|V:work~ing|A:for two hours by then.', 'Ana bilang mereka akan sudah bekerja selama dua jam pada saat itu.'], ['T:Mom said that|S:we|V:would have been|V:swimm~ing|A:for three hours by that night.', 'Ibu bilang kami akan sudah berenang selama tiga jam pada malam itu.'], ['T:Dad said that|S:the dog|V:would have been|V:runn~ing|A:for two hours by the next day.', 'Ayah bilang anjing itu akan sudah berlari selama dua jam pada keesokan harinya.']],
    compare: [['Future Perfect Continuous', 'Dilaporkan ==sekarang== (says, will have been).', 'T:Mom says that|S:she|V:will have been|V:cook~ing|A:for two hours by 5 tomorrow.'], ['Past Future Perfect Continuous', 'Dari ==masa lalu== (said, would have been).', 'T:Mom said that|S:she|V:would have been|V:cook~ing|A:for two hours by then.']],
    fixes: [['She would has been working.', 'S:She|V:would have been|V:work~ing.', 'Setelah would selalu ==have==.'], ['I would have waiting for two hours.', 'S:I|V:would have been|V:wait~ing|A:for two hours.', 'Kurang ==been==.'], ['They would have been play.', 'S:They|V:would have been|V:play~ing.', 'Setelah been, pakai ==ing==.'], ['He would been studying.', 'S:He|V:would have been|V:study~ing.', 'Kurang ==have==.']],
    practice: [['mc', 'She said she ___ for two hours by then.', 'would have been cooking|would has been cooking|would have cooking|would been cooking', 'Would have been + verb-ing.'], ['mc', 'We would have been ___ for three hours.', 'swimming|swim|swam|swims', 'Setelah been pakai ing.'], ['fill', 'Ayah bilang mereka akan sudah mengecat selama tiga jam', 'Dad said they would have', 'painting for three hours.', 'been', 'Would have been + verb-ing.'], ['fill', 'Dia belum akan lama bekerja', 'He', 'have been working for long.', "wouldn't|would not", "Negatif: wouldn't have been."], ['order', 'Would you have been waiting by then?', 'Apakah kamu akan sudah menunggu pada saat itu?', 'Would + subjek + have been + verb-ing.'], ['order', 'They would have been working all day.', 'Mereka akan sudah bekerja sepanjang hari', 'Would have been + verb-ing.'], ['mc', 'Would she have been studying? Jawaban singkat untuk Ya:', 'Yes, she would.|Yes, she has.|Yes, she was.|Yes, she did.', 'Jawab dengan would.'], ['listen', 'The dog would have been running for two hours.', 'Anjing itu akan sudah berlari selama dua jam.|Anjing itu akan berlari dua jam lagi.|Anjing itu sedang berlari sekarang.|Anjing itu berlari setiap dua jam.', 'Would have been running for: akan sudah berlari selama.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'By then, I would have been studying for two hours.|By then, I would has been studying for two hours.|By then, I would have been study for two hours.|By then, I would have studying for two hours.', 'Would have been + verb-ing.'], ['mc', 'Urutan kata bantu yang benar:', 'would have been|have would been|would been have|been would have', 'Would, lalu have, lalu been.'], ['fill', 'Sudah berapa lama kamu akan menunggu?', 'How long', 'you have been waiting?', 'would', 'Kata tanya + would + subjek.'], ['mc', 'Would they have been playing? Jawaban singkat untuk Tidak:', "No, they wouldn't.|No, they haven't.|No, they weren't.|No, they don't.", "Jawab dengan wouldn't."], ['order', 'He said he would have been working.', 'Dia bilang dia akan sudah bekerja', 'Would have been + verb-ing.']]
  }
  ];

  const G = window.GRAMMAR;
  const tenses = G.lessons.filter(function (l) { return l.group !== 'lain'; }).concat(SPECS.map(build)).sort(function (a, b) { return a.no - b.no; });
  G.lessons = tenses.concat(G.lessons.filter(function (l) { return l.group === 'lain'; }));
})();
