/* Pede Reading: membaca cerita dengan teks berjalan, bacaan dikoreksi sambil dibaca.
   Penilaian memakai pengenal suara browser, jadi hasilnya perkiraan. */
(function () {
  'use strict';

  /* cerita: p = [paragraf Inggris, terjemahan] */
  const STORIES = [
    { id: 'daily', icon: '🌅', level: 'Mudah', title: 'My Daily Life', arti: 'Keseharianku', p: [
      ['Hello, everyone. My name is Rani. Today I want to tell you about my daily life.', 'Halo semuanya. Nama saya Rani. Hari ini saya mau bercerita tentang keseharian saya.'],
      ['I wake up at five o\'clock every morning. First, I drink a glass of water. Then I take a shower and get dressed.', 'Saya bangun jam lima setiap pagi. Pertama, saya minum segelas air. Lalu saya mandi dan berpakaian.'],
      ['I have breakfast with my family. My mother usually cooks fried rice. It is simple, but it is very delicious.', 'Saya sarapan bersama keluarga. Ibu biasanya memasak nasi goreng. Sederhana, tetapi enak sekali.'],
      ['At seven, I go to school. I study hard and I play with my friends. In the evening, I read a book before I sleep.', 'Jam tujuh saya berangkat sekolah. Saya belajar giat dan bermain dengan teman. Malam harinya saya membaca buku sebelum tidur.'],
      ['After school, I walk home with my best friend. We talk about our lessons and sometimes we laugh at funny things that happened in class.', 'Sepulang sekolah saya berjalan pulang bersama sahabat saya. Kami mengobrol tentang pelajaran dan kadang menertawakan hal lucu di kelas.'],
      ['When I get home, I change my clothes and help my mother in the kitchen. I wash the dishes, sweep the floor and water the plants.', 'Sampai di rumah saya ganti baju dan membantu ibu di dapur. Saya mencuci piring, menyapu lantai, dan menyiram tanaman.'],
      ['On weekends, my routine is different. I wake up a little later, ride my bicycle around the village and visit my grandmother.', 'Di akhir pekan rutinitas saya berbeda. Saya bangun agak siang, bersepeda keliling desa, dan mengunjungi nenek.'],
      ['She always tells me interesting stories about her childhood. I listen carefully because I learn a lot from her.', 'Nenek selalu bercerita menarik tentang masa kecilnya. Saya menyimak baik-baik karena banyak belajar darinya.'],
      ['My days are simple, but I am happy. I want to use my time well and become a better person. Thank you for listening to my story.', 'Hari-hari saya sederhana, tetapi saya bahagia. Saya ingin memakai waktu dengan baik dan menjadi orang yang lebih baik. Terima kasih sudah mendengarkan cerita saya.']
    ] },
    { id: 'family', icon: '👨‍👩‍👧', level: 'Mudah', title: 'My Family', arti: 'Keluargaku', p: [
      ['I have a small family. There are four people in my house: my father, my mother, my little brother and me.', 'Keluarga saya kecil. Ada empat orang di rumah: ayah, ibu, adik laki-laki, dan saya.'],
      ['My father is a farmer. He works in the rice field. He is quiet, but he is very kind.', 'Ayah saya petani. Beliau bekerja di sawah. Beliau pendiam, tetapi sangat baik.'],
      ['My mother is a teacher. She helps me with my homework every night.', 'Ibu saya guru. Beliau membantu saya mengerjakan PR setiap malam.'],
      ['My brother is six years old. He likes to draw cats and cars. I love my family very much.', 'Adik saya berumur enam tahun. Dia suka menggambar kucing dan mobil. Saya sangat menyayangi keluarga saya.'],
      ['We live in a small house near a river. There is a mango tree in front of the house, and we often sit under it in the afternoon.', 'Kami tinggal di rumah kecil dekat sungai. Ada pohon mangga di depan rumah, dan sore hari kami sering duduk di bawahnya.'],
      ['My father goes to work very early. Before he leaves, he drinks a cup of coffee and says goodbye to everyone.', 'Ayah berangkat kerja pagi sekali. Sebelum pergi, beliau minum secangkir kopi dan pamit kepada semua.'],
      ['My mother is patient and cheerful. When I make a mistake, she does not get angry. She explains what I should do next time.', 'Ibu sabar dan ceria. Kalau saya salah, beliau tidak marah. Beliau menjelaskan apa yang sebaiknya saya lakukan lain kali.'],
      ['My little brother is funny and noisy. Sometimes he takes my pencil without asking, but I cannot stay angry with him for long.', 'Adik saya lucu dan ramai. Kadang dia mengambil pensil saya tanpa bilang, tetapi saya tidak bisa lama-lama marah kepadanya.'],
      ['Every Friday night, we eat together and share our stories. Those moments are the most precious part of my week.', 'Setiap Jumat malam kami makan bersama dan saling bercerita. Saat itulah bagian paling berharga dalam minggu saya.']
    ] },
    { id: 'market', icon: '🛒', level: 'Mudah', title: 'At the Market', arti: 'Di pasar', p: [
      ['On Sunday morning, I go to the market with my mother. The market is busy and noisy.', 'Minggu pagi saya pergi ke pasar bersama ibu. Pasarnya ramai dan berisik.'],
      ['We buy fresh vegetables, some fish and a bag of oranges.', 'Kami membeli sayur segar, ikan, dan sekantong jeruk.'],
      ['"How much are these oranges?" my mother asks. "Twenty thousand rupiah," says the seller.', '"Berapa harga jeruk ini?" tanya ibu. "Dua puluh ribu rupiah," kata penjual.'],
      ['My mother smiles and says, "Can you give me a better price?" The seller laughs and agrees.', 'Ibu tersenyum dan berkata, "Bisa dikurangi harganya?" Penjual tertawa dan setuju.'],
      ['Next, we walk to the vegetable stall. A young woman sells carrots, spinach, tomatoes and green beans. Everything looks fresh.', 'Lalu kami berjalan ke lapak sayur. Seorang perempuan muda menjual wortel, bayam, tomat, dan buncis. Semuanya tampak segar.'],
      ['My mother chooses the tomatoes carefully. She says the red ones are sweet and good for soup.', 'Ibu memilih tomat dengan teliti. Kata ibu, yang merah itu manis dan enak untuk sup.'],
      ['After that, we stop at a food stall. The smell of fried bananas makes me hungry, so my mother buys five pieces for us.', 'Setelah itu kami berhenti di warung makanan. Aroma pisang goreng membuat saya lapar, jadi ibu membeli lima potong.'],
      ['Our bags are heavy when we leave. I carry the oranges and the vegetables, and my mother carries the fish and the rice.', 'Tas kami berat saat pulang. Saya membawa jeruk dan sayur, ibu membawa ikan dan beras.'],
      ['I like going to the market because I can practice counting money and talking politely to people.', 'Saya suka pergi ke pasar karena bisa berlatih menghitung uang dan berbicara sopan kepada orang.']
    ] },
    { id: 'rain', icon: '🌧️', level: 'Sedang', title: 'A Rainy Afternoon', arti: 'Sore yang hujan', p: [
      ['Yesterday afternoon, dark clouds covered the sky. I was walking home when it suddenly started to rain.', 'Kemarin sore awan gelap menutupi langit. Saya sedang berjalan pulang ketika tiba-tiba hujan turun.'],
      ['I did not have an umbrella, so I ran to a small coffee shop and waited there.', 'Saya tidak membawa payung, jadi saya berlari ke warung kopi kecil dan menunggu di sana.'],
      ['An old man was sitting near the door. He gave me a warm smile and asked about my day.', 'Seorang kakek duduk di dekat pintu. Dia tersenyum hangat dan bertanya tentang hari saya.'],
      ['We talked for almost an hour. When the rain stopped, I realized that I had made a new friend.', 'Kami mengobrol hampir satu jam. Ketika hujan berhenti, saya sadar telah mendapat teman baru.'],
      ['He told me that he used to be a fisherman. For many years, he sailed to the sea before sunrise and came back late at night.', 'Dia bercerita bahwa dulu dia nelayan. Bertahun-tahun dia melaut sebelum matahari terbit dan pulang larut malam.'],
      ['He had seen terrible storms and enormous waves, but he said that the sea had also taught him to be calm.', 'Dia pernah melihat badai dahsyat dan ombak raksasa, tetapi katanya laut juga mengajarinya untuk tenang.'],
      ['I asked him what he missed the most. He looked at the rain for a moment and answered, "My old friends."', 'Saya bertanya apa yang paling dia rindukan. Dia memandang hujan sejenak lalu menjawab, "Teman-teman lamaku."'],
      ['Before we said goodbye, he gave me some advice. "Listen to people," he said. "Everyone has a story worth hearing."', 'Sebelum berpisah, dia memberi nasihat. "Dengarkan orang," katanya. "Setiap orang punya cerita yang layak didengar."'],
      ['I walked home slowly while the street was still wet. I have never forgotten that afternoon.', 'Saya berjalan pulang pelan-pelan saat jalan masih basah. Saya tidak pernah melupakan sore itu.']
    ] },
    { id: 'speak', icon: '🪞', level: 'Sedang', title: 'Speak to Yourself', arti: 'Berbicaralah dengan dirimu', p: [
      ['Many people say they cannot practice English because nobody around them speaks it.', 'Banyak orang bilang tidak bisa latihan bahasa Inggris karena tidak ada orang di sekitarnya yang memakainya.'],
      ['But you always have one partner: yourself. Stand in front of a mirror and start talking.', 'Padahal kamu selalu punya satu teman latihan: dirimu sendiri. Berdirilah di depan cermin dan mulai bicara.'],
      ['Describe your room. Talk about your plans. Explain what you did today.', 'Gambarkan kamarmu. Ceritakan rencanamu. Jelaskan apa yang kamu lakukan hari ini.'],
      ['You will make mistakes, and that is fine. Every sentence you try makes you a little braver.', 'Kamu akan membuat kesalahan, dan itu tidak apa-apa. Setiap kalimat yang kamu coba membuatmu sedikit lebih berani.'],
      ['Do not wait until your grammar is perfect. If you wait for perfect, you may never begin.', 'Jangan menunggu tata bahasamu sempurna. Kalau menunggu sempurna, bisa-bisa kamu tidak pernah mulai.'],
      ['Start with short sentences. I am tired. I am hungry. I want to study. I need more practice.', 'Mulai dari kalimat pendek. Saya lelah. Saya lapar. Saya ingin belajar. Saya perlu lebih banyak latihan.'],
      ['When you do not know a word, try to explain it in another way. This habit will help you in real conversations.', 'Kalau tidak tahu sebuah kata, coba jelaskan dengan cara lain. Kebiasaan ini akan membantumu dalam percakapan sungguhan.'],
      ['Record your voice once a week and listen to it. You may feel shy at first, but you will notice your progress.', 'Rekam suaramu seminggu sekali dan dengarkan. Awalnya mungkin malu, tetapi kamu akan melihat kemajuanmu.'],
      ['Ten minutes every day is better than three hours once a month. Small steps, done again and again, will take you far.', 'Sepuluh menit setiap hari lebih baik daripada tiga jam sebulan sekali. Langkah kecil yang diulang terus akan membawamu jauh.']
    ] }
  ];
  const SPEEDS = [['70', 'Pelan'], ['100', 'Sedang'], ['140', 'Cepat'], ['190', 'Cepat sekali']];
  const RANK = { ok: 0, near: 1, bad: 2, miss: 3 };
  const FATAL = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'];

  let A = null; /* alat bantu dari app.js */
  let S = null; /* sesi halaman baca yang sedang dibuka */
  let ownText = '';
  const opt = { mode: 'follow', wpm: '100', size: 1, arti: false, strict: true };
  /* kata yang bunyinya sama: pengenal suara tidak mungkin membedakannya */
  const HOMO = [['to', 'two', 'too'], ['for', 'four'], ['there', 'their'], ['i', 'eye'], ['read', 'red', 'reed'], ['one', 'won'], ['new', 'knew'], ['no', 'know'], ['buy', 'by', 'bye'], ['hour', 'our'], ['son', 'sun']];
  const same = (a, b) => a === b || HOMO.some((g) => g.indexOf(a) >= 0 && g.indexOf(b) >= 0);
  /* petunjuk untuk bunyi yang sering sulit bagi penutur Indonesia */
  const TIPS = [['θ', 'θ: ujung lidah di antara gigi, lalu tiup (bukan "t")'], ['ð', 'ð: ujung lidah di antara gigi, dengan suara (bukan "d")'], ['v', 'v: gigi atas menyentuh bibir bawah, bergetar (bukan "f" atau "p")'], ['f', 'f: gigi atas menyentuh bibir bawah, tiup (bukan "p")'], ['ʃ', 'ʃ: seperti "sy" pada "syarat"'], ['tʃ', 'tʃ: seperti "c" pada "cari"'], ['dʒ', 'dʒ: seperti "j" pada "jalan"'], ['ʒ', 'ʒ: seperti "sy" tetapi bersuara'], ['z', 'z: seperti "s" tetapi pita suara bergetar'], ['æ', 'æ: antara "a" dan "e", mulut dibuka lebar'], ['ɜːr', 'ɜːr: "e" pada "emas" yang panjang, lalu lidah ditarik untuk "r"'], ['ː', 'ː: bunyi sebelumnya dibaca panjang'], ['ˈ', 'ˈ: tekanan ada pada suku kata sesudah tanda ini']];
  const clean = (w) => String(w).toLowerCase().replace(/[‘’]/g, "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  const ipaOf = (w) => (window.PHONETICS || {})[clean(w)] || '';
  let wordRec = null;

  const records = () => { const s = A.store(); if (!s.reading) s.reading = {}; return s.reading; };
  const storyById = (id) => {
    if (id === 'sendiri') return ownText ? { id: 'sendiri', icon: '✍️', level: 'Teks sendiri', title: 'Teks sendiri', arti: '', p: ownText.split(/\n+/).filter((x) => x.trim()).map((x) => [x.trim(), '']) } : null;
    return STORIES.find((x) => x.id === id) || null;
  };
  const wordCount = (st) => st.p.reduce((n, p) => n + p[0].split(/\s+/).length, 0);

  /* ---------- halaman daftar cerita ---------- */
  function listView() {
    const rec = records();
    const cards = STORIES.map((s, i) => {
      const lock = i > 0 && !A.user();
      const r = rec[s.id];
      return '<a class="pr-card" href="' + (lock ? '#masuk' : '#reading-' + s.id) + '"><span class="pr-ico" aria-hidden="true">' + s.icon + '</span>' +
        '<span class="pr-card-t"><strong>' + A.esc(s.title) + '</strong><span>' + A.esc(s.arti) + '</span>' +
        '<span class="pr-meta">' + s.level + ' · ' + wordCount(s) + ' kata' + (r ? ' · terbaik ' + r.best + '%' : '') + (lock ? ' · masuk dulu (gratis)' : '') + '</span></span></a>';
    }).join('');
    return A.header(['reading']) + '<main id="main" class="page pr-page">' +
      A.pgHero({ tone: 'tone-lav', title: '<span class="t1">Pede</span> <span class="t2">Reading</span>', sub: 'Baca cerita dengan suara. Kata yang kamu ucapkan langsung diperiksa sambil teksnya berjalan.', mood: 'think', say: 'Pilih satu cerita, lalu baca dengan lantang!' }) +
      '<div class="pr-list">' + cards + '</div>' +
      '<section class="card card-shadow stack pr-own" aria-labelledby="pr-own-h"><h2 id="pr-own-h" style="font-size:20px">✍️ Baca teks sendiri</h2><p class="muted" style="margin:0">Tempel teks bahasa Inggris pilihanmu. Teks ini tidak disimpan.</p>' +
      '<label class="sr-only" for="pr-own-text">Teks bahasa Inggris</label><textarea id="pr-own-text" rows="4" maxlength="8000" placeholder="Paste your English text here...">' + A.esc(ownText) + '</textarea>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary" data-pr="own">' + (A.user() ? 'Baca teks ini' : 'Masuk dulu untuk membaca (gratis)') + '</button></div></section></main>' + A.FOOT;
  }

  /* ---------- halaman baca ---------- */
  function readerView(story) {
    const tokens = []; const words = [];
    const body = story.p.map((p) => {
      const html = p[0].split(/\s+/).filter(Boolean).map((t) => {
        const k = tokens.length; const n = A.normWords(t);
        tokens.push({ t: t, n: n });
        n.forEach((w) => words.push({ w: w, tok: k }));
        return '<span class="pr-w" data-k="' + k + '">' + A.esc(t) + '</span>';
      }).join(' ');
      return '<p lang="en">' + html + '</p>' + (p[1] ? '<p class="pr-arti">' + A.esc(p[1]) + '</p>' : '');
    }).join('');
    S = { story: story, tokens: tokens, words: words, run: false, rec: null, raf: 0, done: newState(words.length), view: null, t0: 0, t1: 0 };
    const seg = (name, cur, list) => list.map((o) => '<button type="button" class="pr-opt" data-pr="' + name + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + '</button>').join('');
    const hasArti = story.p.some((p) => p[1]);
    return A.header(['reading']) + '<main id="main" class="page pr-page">' +
      '<div class="lesson-head"><a class="back" href="#reading" aria-label="Kembali ke daftar cerita">' + A.back + '</a><div><p class="muted" style="font-size:14px">Pede Reading · ' + story.level + '</p><h1 id="main-title" tabindex="-1" style="font-size:22px">' + A.esc(story.title) + '</h1></div></div>' +
      '<div class="pr-opts"><div role="group" aria-label="Cara teks berjalan" class="pr-seg">' + seg('mode', opt.mode, [['follow', 'Ikuti suaraku'], ['auto', 'Tantangan: teks jalan sendiri']]) + '</div>' +
      '<div role="group" aria-label="Kecepatan teks" class="pr-seg pr-speed"' + (opt.mode === 'auto' ? '' : ' hidden') + '>' + seg('wpm', opt.wpm, SPEEDS) + '</div>' +
      '<div role="group" aria-label="Tingkat penilaian" class="pr-seg">' + seg('strict', opt.strict ? '1' : '0', [['1', 'Penilaian ketat'], ['0', 'Biasa']]) + '</div>' +
      '<div class="pr-seg"><button type="button" class="pr-opt" data-pr="size" data-v="-1" aria-label="Perkecil huruf">A−</button><button type="button" class="pr-opt" data-pr="size" data-v="1" aria-label="Perbesar huruf">A+</button>' +
      (hasArti ? '<button type="button" class="pr-opt" data-pr="arti" aria-pressed="' + opt.arti + '">Arti</button>' : '') + '</div></div>' +
      '<div class="pr-stage' + (opt.arti ? ' show-arti' : '') + '" id="pr-stage" style="--pr-size:' + opt.size + '" tabindex="0" aria-label="Teks cerita"><div class="pr-text">' + body + '</div></div>' +
      '<div class="pr-controls"><button type="button" class="btn btn-primary pr-main" data-pr="toggle">🎤 Mulai membaca</button><button type="button" class="btn" data-pr="reset">Ulangi dari awal</button></div>' +
      '<p class="pr-status" id="pr-status" role="status">Tekan Mulai, lalu baca dengan suara jelas. Ketuk kata untuk melihat simbol fonetik dan mengujinya.</p>' +
      '<p class="pr-legend"><span class="pr-w w-ok">benar</span><span class="pr-w w-near">hampir</span><span class="pr-w w-bad">salah</span><span class="pr-w w-miss">terlewat</span></p>' +
      '<div id="pr-ask"></div><div id="pr-word"></div><div id="pr-result"></div></main>' + A.FOOT;
  }

  /* ---------- mencocokkan suara dengan teks ---------- */
  function newState(n) { return { ptr: 0, st: new Array(n), heard: new Array(n), tryw: '' }; }
  const copy = (x) => ({ ptr: x.ptr, st: x.st.slice(), heard: x.heard.slice(), tryw: x.tryw });
  const match = (a, b) => (same(a, b) ? 'ok' : (A.isNear(a, b) ? 'near' : ''));
  /* cari tiap kata terdengar di sekitar posisi sekarang; lompatan jauh harus dikuatkan kata berikutnya */
  function feed(state, heard, doubt) {
    const W = S.words;
    for (let j = 0; j < heard.length; j++) {
      const h = heard[j]; let hit = -1; let kind = '';
      for (let k = 0; k <= 5 && state.ptr + k < W.length; k++) {
        const i = state.ptr + k; const m = match(W[i].w, h);
        if (!m) continue;
        if (k > 0 && m !== 'ok') continue;
        if (k > 1 && !(heard[j + 1] && W[i + 1] && match(W[i + 1].w, heard[j + 1]))) continue;
        if (k === 1 && h.length < 3 && !(heard[j + 1] && W[i + 1] && match(W[i + 1].w, heard[j + 1]))) continue;
        hit = i; kind = m; break;
      }
      if (hit < 0) { state.tryw = h; continue; }
      for (let i = state.ptr; i < hit; i++) {
        if (i === state.ptr && state.tryw) { state.st[i] = 'bad'; state.heard[i] = state.tryw; } else state.st[i] = 'miss';
      }
      if (kind === 'ok' && doubt && doubt[j]) kind = 'near'; /* pengenal suara sendiri ragu */
      state.st[hit] = kind; state.heard[hit] = kind === 'ok' || h === W[hit].w ? '' : h;
      state.ptr = hit + 1; state.tryw = '';
    }
  }
  /* kata yang diragukan: kalimat berkeyakinan rendah, atau tebakan lain berbeda di posisi itu */
  function doubts(result, words) {
    const d = words.map(() => false);
    if (!opt.strict) return d;
    const c = result[0].confidence;
    if (c > 0 && c < 0.75) return words.map(() => true);
    for (let a = 1; a < result.length; a++) {
      const al = A.alignWords(words, A.normWords(result[a].transcript));
      /* tebakan yang jauh berbeda diabaikan supaya tidak semua kata ikut ditandai */
      if (al.filter((x) => x.st !== 'ok').length > Math.max(1, words.length * 0.4)) continue;
      al.forEach((x, i) => { if (x.st !== 'ok' && !(x.heard && same(words[i], x.heard))) d[i] = true; });
    }
    return d;
  }
  function tokenStates(state) {
    const out = [];
    S.words.forEach((w, i) => {
      const s = state.st[i];
      if (!s) return;
      const o = out[w.tok];
      if (!o || RANK[s] > RANK[o.st]) out[w.tok] = { st: s, heard: state.heard[i] || '' };
    });
    return out;
  }
  function paint() {
    const state = S.view || S.done;
    const toks = tokenStates(state);
    const cur = state.ptr < S.words.length ? S.words[state.ptr].tok : -1;
    document.querySelectorAll('.pr-text .pr-w').forEach((el) => {
      const k = Number(el.getAttribute('data-k'));
      el.className = 'pr-w' + (toks[k] ? ' w-' + toks[k].st : '') + (S.run && k === cur ? ' w-now' : '');
    });
    if (S.run && opt.mode === 'follow' && cur >= 0) scrollToTok(cur);
  }
  function scrollToTok(k) {
    const stage = document.getElementById('pr-stage'); const el = stage && stage.querySelector('.pr-w[data-k="' + k + '"]');
    if (!el) return;
    const top = el.getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - stage.clientHeight * 0.38;
    if (Math.abs(top - stage.scrollTop) > 4) stage.scrollTo({ top: top, behavior: 'smooth' });
  }
  function autoScroll() {
    const stage = document.getElementById('pr-stage');
    if (!stage) return;
    const dist = stage.scrollHeight - stage.clientHeight;
    const speed = dist / ((S.words.length / Number(opt.wpm)) * 60); /* px per detik */
    let last = performance.now(); let pos = stage.scrollTop; const from = last + 2000; /* jeda 2 detik sebelum jalan */
    const step = (now) => {
      if (!S || !S.run || opt.mode !== 'auto') return;
      if (now > from) { pos = Math.min(dist, pos + (speed * (now - last)) / 1000); stage.scrollTop = pos; }
      last = now;
      if (pos < dist) S.raf = requestAnimationFrame(step); else if (!S.rec) finish();
    };
    S.raf = requestAnimationFrame(step);
  }

  /* ---------- merekam ---------- */
  const setStatus = (t) => { const el = document.getElementById('pr-status'); if (el) el.textContent = t; };
  function setButton() {
    const b = document.querySelector('.pr-main');
    if (b) { b.textContent = S.run ? '⏹ Selesai' : (S.done.ptr ? '🎤 Lanjutkan membaca' : '🎤 Mulai membaca'); b.classList.toggle('is-rec', S.run); }
  }
  function listen() {
    const Ctor = A.speechCtor();
    const r = new Ctor(); const sess = S;
    r.lang = A.lang(); r.continuous = true; r.interimResults = true; r.maxAlternatives = 5;
    let used = 0; let pending = [];
    r.onresult = (e) => {
      if (S !== sess || sess.rec !== r) return;
      pending = [];
      for (let i = used; i < e.results.length; i++) {
        const words = A.normWords(e.results[i][0].transcript);
        if (e.results[i].isFinal && i === used) { feed(sess.done, words, doubts(e.results[i], words)); used++; } else pending = pending.concat(words);
      }
      sess.view = copy(sess.done); feed(sess.view, pending);
      if (sess.view.ptr && !sess.t0) sess.t0 = Date.now();
      sess.t1 = Date.now();
      paint();
      if (sess.view.ptr >= sess.words.length) finish();
    };
    r.onerror = (e) => {
      if (S !== sess || sess.rec !== r || FATAL.indexOf(e.error) < 0) return;
      const framed = (function () { try { return window.self !== window.top; } catch (x) { return true; } })();
      const msg = framed ? 'Pratinjau ini memblokir mikrofon. Buka website langsung di Chrome.' : (A.errText(e.error) || 'Pengenalan suara gagal. Coba lagi.');
      halt(); setStatus(msg);
    };
    r.onend = () => {
      if (S !== sess || sess.rec !== r) return;
      if (sess.view) { sess.done = sess.view; sess.view = null; } /* simpan hasil sementara */
      if (sess.run) listen(); /* browser berhenti sendiri saat hening: sambung lagi */
    };
    sess.rec = r;
    try { r.start(); } catch (e) { halt(); setStatus('Pengenalan suara belum bisa dimulai. Coba lagi.'); }
  }
  function start() {
    const can = !!A.speechCtor();
    if (can && !A.micOk()) {
      document.getElementById('pr-ask').innerHTML = '<div class="notice stack pr-askbox"><p style="margin:0"><strong>Sebelum merekam:</strong> suaramu diproses oleh layanan pengenal suara milik browser (di Chrome: server Google). Website ini tidak menyimpan rekaman suaramu.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-pr="allow">Setuju, mulai</button><button type="button" class="btn" data-pr="deny">Batal</button></div></div>';
      return;
    }
    if (!can && opt.mode !== 'auto') { setStatus('Browser ini belum bisa memeriksa suara. Pakai Chrome, atau pilih mode Tantangan untuk berlatih tanpa koreksi.'); return; }
    if (S.done.ptr >= S.words.length) reset();
    A.stopAudio();
    document.getElementById('pr-result').innerHTML = '';
    document.getElementById('pr-word').innerHTML = '';
    S.run = true;
    setStatus(can ? 'Mendengarkan… baca dengan suara jelas.' : 'Teks berjalan tanpa koreksi suara. Baca dengan lantang!');
    if (can) listen();
    if (opt.mode === 'auto') autoScroll();
    setButton(); paint();
  }
  function stopWord() { if (wordRec) { const r = wordRec; wordRec = null; try { r.onresult = r.onerror = r.onend = null; r.abort(); } catch (e) { /* abaikan */ } } }
  function halt() {
    stopWord();
    if (!S) return;
    S.run = false; cancelAnimationFrame(S.raf);
    if (S.view) { S.done = S.view; S.view = null; }
    if (S.rec) { const r = S.rec; S.rec = null; try { r.onresult = r.onerror = r.onend = null; r.abort(); } catch (e) { /* abaikan */ } }
    if (document.getElementById('pr-stage')) { setButton(); paint(); }
  }
  function reset() {
    halt();
    S.done = newState(S.words.length); S.t0 = 0; S.t1 = 0;
    document.getElementById('pr-result').innerHTML = '';
    document.getElementById('pr-word').innerHTML = '';
    document.getElementById('pr-stage').scrollTop = 0;
    setButton(); paint(); setStatus('Siap. Tekan Mulai membaca.');
  }

  /* ---------- kartu kata: simbol fonetik, contoh suara, uji ucapan ---------- */
  function wordCard(word, st, heard) {
    const w = word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
    const ipa = ipaOf(w);
    const tips = TIPS.filter((t) => ipa.indexOf(t[0]) >= 0 && !(t[0] === 'ʒ' && ipa.indexOf('dʒ') >= 0)).slice(0, 3);
    const note = heard ? 'terdengar: ' + heard : (st === 'miss' ? 'tidak terdengar' : (st === 'near' ? 'kurang jelas' : ''));
    return '<div class="pr-wcard' + (st ? ' st-' + st : '') + '"><div class="pr-whead"><b lang="en">' + A.esc(w) + '</b>' +
      (ipa ? '<span class="pr-ipa" aria-label="simbol fonetik">/' + ipa + '/</span>' : '<span class="muted">simbol fonetik belum tersedia</span>') +
      (note ? '<span class="pr-note">' + A.esc(note) + '</span>' : '') + '</div>' +
      (tips.length ? '<ul class="pr-tips">' + tips.map((t) => '<li>' + A.esc(t[1]) + '</li>').join('') + '</ul>' : '') +
      '<div class="btn-row"><button type="button" class="pr-opt" data-pr="say" data-v="' + A.esc(w) + '">🔊 Dengar</button><button type="button" class="pr-opt" data-pr="test" data-v="' + A.esc(w) + '">🎤 Uji ucapan</button></div>' +
      '<p class="pr-test" role="status"></p></div>';
  }
  function testWord(word, card) {
    const out = card.querySelector('.pr-test');
    const show = (cls, t) => { out.className = 'pr-test ' + cls; out.textContent = t; };
    const Ctor = A.speechCtor();
    if (!Ctor) { show('bad', 'Browser ini belum bisa memeriksa suara. Pakai Chrome.'); return; }
    if (!A.micOk()) { show('', 'Tekan "Mulai membaca" sekali dulu untuk menyetujui pemakaian mikrofon.'); return; }
    halt(); A.stopAudio(); if (window.speechSynthesis) window.speechSynthesis.cancel();
    const target = A.normWords(word).join(' ');
    const r = new Ctor(); let got = false;
    r.lang = A.lang(); r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
    r.onresult = (e) => {
      got = true;
      const res = e.results[0]; const alts = [];
      for (let i = 0; i < res.length; i++) alts.push(A.normWords(res[i].transcript).join(' '));
      const top = alts[0] || ''; const conf = res[0].confidence;
      if (same(target, top) && (!opt.strict || !conf || conf >= 0.8)) show('ok', '✓ Betul! Ucapanmu dikenali sebagai "' + word + '".');
      else if (same(target, top)) show('near', 'Hampir. Terdengar mirip, tetapi belum jelas. Tirukan lagi.');
      else if (alts.some((a) => same(target, a))) show(opt.strict ? 'near' : 'ok', opt.strict ? 'Hampir. Terdengar seperti "' + top + '". Perhatikan simbol fonetiknya.' : '✓ Cukup jelas.');
      else show('bad', '✗ Belum betul. Terdengar: "' + top + '".');
    };
    r.onerror = (e) => { got = true; show('bad', A.errText(e.error) || 'Belum terbaca. Coba lagi.'); };
    r.onend = () => { if (wordRec === r) wordRec = null; if (!got) show('bad', 'Suaramu belum terbaca. Coba lagi.'); };
    wordRec = r; show('', 'Mendengarkan… ucapkan "' + word + '".');
    try { r.start(); } catch (e) { wordRec = null; show('bad', 'Belum bisa dimulai. Coba lagi.'); }
  }

  /* ---------- hasil ---------- */
  function adviceHTML(pc) {
    const a = pc >= 90 ? ['Keren! Bacaanmu jelas sekali.', 'Hampir semua katamu dikenali dengan benar.', 'Coba cerita yang lain, atau mode Tantangan dengan kecepatan lebih tinggi.']
      : pc >= 70 ? ['Bagus! Tinggal beberapa kata lagi.', 'Sebagian besar sudah jelas, ada beberapa kata yang perlu dilatih.', 'Ketuk kata yang bertanda, tirukan suaranya, lalu baca ulang ceritanya.']
        : ['Tidak apa-apa, membaca lancar memang butuh latihan. Kamu bisa!', 'Banyak kata belum terbaca jelas.', 'Baca pelan-pelan, dengarkan kata yang sulit satu per satu, dan pastikan tempatmu tidak berisik.'];
    return '<dl class="rpa"><div><dt>💪 Semangat</dt><dd>' + a[0] + '</dd></div><div><dt>📌 Kesimpulan</dt><dd>' + a[1] + '</dd></div><div><dt>💡 Saran</dt><dd>' + a[2] + '</dd></div></dl>';
  }
  function finish() {
    halt();
    const st = S.done; const total = S.words.length;
    if (!st.ptr) { setStatus('Belum ada suara yang terbaca.'); return; }
    let ok = 0; let near = 0;
    for (let i = 0; i < st.ptr; i++) { if (st.st[i] === 'ok') ok++; else if (st.st[i] === 'near') near++; }
    const pc = Math.round(((ok + near * (opt.strict ? 0 : 0.5)) / st.ptr) * 100);
    const full = st.ptr >= total;
    const secs = Math.max(1, Math.round((S.t1 - S.t0) / 1000));
    const wpm = secs >= 5 ? Math.round((st.ptr / secs) * 60) : 0;
    const toks = tokenStates(st);
    const wrong = []; const seen = {};
    toks.forEach((o, k) => {
      if (!o || o.st === 'ok') return;
      const word = S.tokens[k].t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
      if (!word || seen[word.toLowerCase()]) return;
      seen[word.toLowerCase()] = true; wrong.push({ w: word, st: o.st, heard: o.heard });
    });
    if (S.story.id !== 'sendiri') {
      const rec = records(); const r = rec[S.story.id] || { best: 0, attempts: 0 };
      r.attempts++; r.last = pc;
      if (full) r.best = Math.max(r.best, pc);
      rec[S.story.id] = r; A.save();
    }
    const box = document.getElementById('pr-result');
    box.innerHTML = '<section class="card card-shadow stack pr-sum" aria-labelledby="pr-sum-h"><h2 id="pr-sum-h" style="font-size:22px">Hasil bacaanmu</h2>' +
      '<div class="pr-nums"><div><b>' + pc + '%</b><span>ketepatan (perkiraan)</span></div><div><b>' + st.ptr + '/' + total + '</b><span>kata dibaca</span></div>' + (wpm ? '<div><b>' + wpm + '</b><span>kata per menit</span></div>' : '') + '</div>' +
      (full ? '' : '<p class="muted" style="margin:0">Cerita belum selesai. Nilai terbaik hanya disimpan kalau dibaca sampai akhir.</p>') +
      adviceHTML(pc) +
      (wrong.length ? '<h3 style="font-size:16px;margin:0">Latih kata ini (' + wrong.length + ')</h3><div class="pr-words">' + wrong.slice(0, 30).map((x) => wordCard(x.w, x.st, x.heard)).join('') + '</div>' : '') +
      '</section>';
    setStatus('Selesai membaca.');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function say(text) {
    if (!window.speechSynthesis) { A.toast('Browser ini tidak bisa memutar suara.'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9']+$/g, ''));
    u.lang = A.lang(); u.rate = 0.8;
    window.speechSynthesis.speak(u);
  }

  document.addEventListener('click', (e) => {
    if (!A) return;
    const word = e.target.closest('.pr-text .pr-w');
    if (word && S && !S.run) {
      stopWord();
      const o = tokenStates(S.done)[Number(word.getAttribute('data-k'))];
      document.getElementById('pr-word').innerHTML = wordCard(word.textContent, o ? o.st : '', o ? o.heard : '');
      say(word.textContent); return;
    }
    const el = e.target.closest('[data-pr]');
    if (!el) return;
    const act = el.getAttribute('data-pr'); const v = el.getAttribute('data-v');
    if (act === 'own') {
      ownText = document.getElementById('pr-own-text').value.trim();
      if (!A.user()) { location.hash = '#masuk'; return; }
      if (!A.normWords(ownText).length) { A.toast('Tempel teks bahasa Inggrisnya dulu.'); return; }
      location.hash = '#reading-sendiri'; return;
    }
    if (act === 'say') { stopWord(); say(v); return; }
    if (act === 'test') { testWord(v, el.closest('.pr-wcard')); return; }
    if (!S) return;
    const press = () => el.parentNode.querySelectorAll('[data-pr="' + act + '"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    if (act === 'toggle') { if (S.run) finish(); else start(); }
    else if (act === 'reset') reset();
    else if (act === 'allow') { A.micAllow(); document.getElementById('pr-ask').innerHTML = ''; start(); }
    else if (act === 'deny') document.getElementById('pr-ask').innerHTML = '';
    else if (act === 'mode') { halt(); opt.mode = v; press(); document.querySelector('.pr-speed').hidden = v !== 'auto'; }
    else if (act === 'strict') { reset(); opt.strict = v === '1'; press(); }
    else if (act === 'wpm') { halt(); opt.wpm = v; press(); }
    else if (act === 'size') { opt.size = Math.min(1.5, Math.max(0.8, Math.round((opt.size + Number(v) * 0.1) * 10) / 10)); document.getElementById('pr-stage').style.setProperty('--pr-size', opt.size); }
    else if (act === 'arti') { opt.arti = !opt.arti; el.setAttribute('aria-pressed', String(opt.arti)); document.getElementById('pr-stage').classList.toggle('show-arti', opt.arti); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S && S.run) { halt(); setStatus('Dijeda karena halaman ditinggalkan.'); } });

  window.PedeReading = {
    /* dipanggil render() di app.js */
    view: function (id, helpers) {
      A = helpers;
      if (!id) return { html: listView(), title: 'Pede Reading | pedeinggris' };
      const story = storyById(id);
      if (!story) return { redirect: '#reading' };
      if (!A.user() && id !== STORIES[0].id) return { redirect: '#masuk' };
      return { html: readerView(story), title: story.title + ' | Pede Reading' };
    },
    stop: function () { stopWord(); if (S) { S.run = false; cancelAnimationFrame(S.raf); if (S.rec) { const r = S.rec; S.rec = null; try { r.onresult = r.onerror = r.onend = null; r.abort(); } catch (e) { /* abaikan */ } } S = null; } }
  };
})();
