/* ============================================================
   PEDE GRAMMAR: PART OF SPEECH (tampil sebelum Tenses)

   Cara mengubah isi: ubah teks di antara tanda kutip.
   Kata yang diberi [kurung siku] akan diwarnai di kalimat.
   Soal: pilihan pertama pada mc dan listen adalah jawaban yang benar
   (website mengacak urutannya sendiri).
   ============================================================ */
(function () {
  'use strict';
  const G = window.GRAMMAR;
  if (!G) return;

  function question(a) {
    if (a[0] === 'mc') return { type: 'mc', part: 'Pilih yang benar', q: a[1], options: a[2].split('|'), answer: 0, why: a[3] };
    if (a[0] === 'fill') return { type: 'fill', part: 'Isian', q: 'Lengkapi kalimatnya (artinya: ' + a[1] + ').', before: a[2], after: a[3], answers: a[4].split('|'), why: a[5] };
    if (a[0] === 'order') return { type: 'order', part: 'Susun kalimat', q: 'Susun kata-kata menjadi kalimat yang benar (artinya: ' + a[2] + ').', tokens: a[1].split(' '), answer: a[1], why: a[3] };
    return { type: 'mc', part: 'Dengar', say: a[1], q: 'Dengarkan kalimatnya. Apa artinya?', options: a[2].split('|'), answer: 0, why: a[3] };
  }

  function build(s, i) {
    const col = function (t) { return t.replace(/\[([^\]]+)\]/g, '{{' + s.color + '|$1}}'); };
    const pair = function (x) { return [col(x[0]), x[1]]; };
    const plain = function (t) { return t.replace(/\{\{[SVOAJ]\|([^{}]+)\}\}/g, '$1').replace(/==/g, '').replace(/[\[\]]/g, ''); };
    return {
      id: s.id, no: i + 1, group: 'pos', unit: 'Part of Speech', title: s.title, summary: s.summary, access: 'free', minutes: 12,
      learn: [
        { t: 'text', g: true, html: '<strong>' + s.title + '</strong> ' + s.intro + ' Tekan tombol speaker untuk mendengar contohnya.' },
        ...(s.keyExample ? [{ t: 'rolekey', aux: 'am, is, are', title: 'Kunci warna kalimat', example: col(s.keyExample), note: s.keyNote }] : []),
        { t: 'explain', title: 'Untuk apa ' + s.name + '?', lead: s.lead, points: s.uses.map(function (u, k) { return { icon: u[0], tone: ['y', 'm', 'l'][k], title: u[1], text: u[2], ex: col(u[3]) }; }), note: 'Tips: ' + s.tip },
        { t: 'phrases', g: 'y', title: 'A. Contoh kalimat', items: s.examples.slice(0, 3).map(pair) },
        { t: 'phrases', g: 'm', title: 'B. Contoh lainnya', items: s.examples.slice(3).map(pair) },
        s.table
          ? { t: 'table', title: s.table.title, head: s.table.head, rows: s.table.rows }
          : { t: 'table', adv: true, title: 'Kata yang sering dipakai', head: ['Kata', 'Artinya'], say: [0], rows: s.words.map(function (w) { return [s.color ? '{{' + s.color + '|' + w[0] + '}}' : w[0], w[1]]; }) }
      ],
      understand: [
        { t: 'key', label: 'Inti materi', text: s.core },
        { t: 'entries', g: true, title: 'Jenis dan aturan ' + s.name, items: s.kinds.map(function (k, n) { return { title: (n + 1) + '. ' + k[0], id: k[1], rows: [['Penjelasan', k[2]]], ex: k[3].map(pair) }; }) },
        { t: 'fix', side: true, title: 'Kesalahan yang sering terjadi', hint: 'Perhatikan kata yang diwarnai di kalimat yang benar.', items: s.fixes.map(function (f) { return [f[0], col(f[1]), f[2]]; }) },
        { t: 'key', label: 'Ingat ini', text: s.remember }
      ],
      practice: s.practice.map(question),
      apply: { prompt: 'Baca kalimat ini dengan suara.', lines: s.examples.map(function (x) { return [plain(x[0]), x[1]]; }) },
      review: s.review.map(question)
    };
  }

  const SPECS = [
  {
    id: 'pospronoun', color: '', keyExample: '{{S|==She==}} {{V|reads}} {{O|==her== book}} {{A|every night}}.', keyNote: 'Kata yang disorot adalah pronoun yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'pronoun', title: 'Pronoun (Kata Ganti)',
    summary: 'Subject, possessive adjective, object, reflexive, dan possessive pronoun.',
    intro: 'adalah kata yang <mark class="hl">menggantikan kata benda</mark> supaya namanya tidak diulang terus. Ada lima jenis: subject pronoun, possessive adjective, object pronoun, reflexive pronoun, dan possessive pronoun.',
    lead: 'Daripada bilang Rina berkali-kali, cukup pakai <mark class="hl">she</mark>.', tip: 'I selalu ditulis dengan huruf besar.',
    core: 'Lima bentuk: {{S|I}} (subjek) · {{O|me}} (objek) · ==my== + benda · ==mine== (tanpa benda) · ==myself== (diri sendiri).',
    remember: '==my== diikuti kata benda, ==mine== tidak. ==myself== dipakai kalau pelaku dan sasarannya ==orang yang sama==.',
    uses: [['🙋', 'Pelaku', 'Menjadi ==subjek== kalimat.', '{{S|==She==}} {{V|is}} {{O|a teacher}}.'], ['🎯', 'Sasaran', 'Menjadi ==objek== setelah kata kerja.', '{{S|I}} {{V|help}} {{O|==him==}}.'], ['🎒', 'Milik', 'Menunjukkan ==kepemilikan==.', '{{S|This}} {{V|is}} {{O|==my== bag}}.']],
    examples: [['{{S|==I==}} {{V|am}} {{O|a student}}.', 'Saya seorang pelajar.'], ['Please {{V|call}} {{O|==me==}}.', 'Tolong telepon saya.'], ['{{S|==Her== house}} {{V|is}} {{J|big}}.', 'Rumahnya (perempuan) besar.'], ['{{S|This pen}} {{V|is}} {{O|==mine==}}.', 'Pena ini milik saya.'], ['{{S|He}} {{V|cooks}} {{O|==himself==}}.', 'Dia memasak sendiri.'], ['{{S|==We==}} {{V|love}} {{O|==our== school}}.', 'Kami mencintai sekolah kami.']],
    table: { title: 'Tabel lima jenis pronoun', head: ['Subject pronoun', 'Possessive adjective', 'Object pronoun', 'Reflexive pronoun', 'Possessive pronoun'], rows: [['I', 'my', 'me', 'myself', 'mine'], ['you', 'your', 'you', 'yourself / yourselves', 'yours'], ['he', 'his', 'him', 'himself', 'his'], ['she', 'her', 'her', 'herself', 'hers'], ['it', 'its', 'it', 'itself', '-'], ['we', 'our', 'us', 'ourselves', 'ours'], ['they', 'their', 'them', 'themselves', 'theirs']] },
    words: [],
    kinds: [
      ['Subject pronoun', 'I, you, he, she, it, we, they', 'Menjadi ==pelaku== kalimat, letaknya ==sebelum kata kerja==.', [['{{S|==We==}} {{V|study}} {{O|English}}.', 'Kami belajar bahasa Inggris.'], ['{{S|==It==}} {{V|is}} {{O|a cat}}.', 'Itu seekor kucing.']]],
      ['Possessive adjective', 'my, your, his, her, its, our, their', 'Menunjukkan milik, ==selalu diikuti kata benda==.', [['{{S|==My== name}} {{V|is}} {{O|Budi}}.', 'Nama saya Budi.'], ['{{S|==Their== car}} {{V|is}} {{J|new}}.', 'Mobil mereka baru.']]],
      ['Object pronoun', 'me, you, him, her, it, us, them', 'Menjadi ==sasaran==, letaknya ==sesudah kata kerja atau kata depan==.', [['{{S|She}} {{V|likes}} {{O|==him==}}.', 'Dia menyukainya.'], ['{{V|Come}} {{A|with ==us==}}.', 'Ikutlah dengan kami.']]],
      ['Reflexive pronoun', 'myself, yourself, himself, herself, itself, ourselves, yourselves, themselves', 'Dipakai saat pelaku dan sasarannya ==orang yang sama==. Tunggal berakhiran ==self==, jamak ==selves==.', [['{{S|I}} {{V|made}} {{O|it}} {{O|==myself==}}.', 'Saya membuatnya sendiri.'], ['{{S|They}} {{V|enjoy}} {{O|==themselves==}}.', 'Mereka bersenang-senang.']]],
      ['Possessive pronoun', 'mine, yours, his, hers, ours, theirs', 'Menunjukkan milik, ==berdiri sendiri tanpa kata benda==.', [['{{S|This book}} {{V|is}} {{O|==mine==}}.', 'Buku ini milik saya.'], ['{{S|That pen}} {{V|is}} {{O|==yours==}}.', 'Pena itu milikmu.']]]
    ],
    fixes: [['Me am happy.', '{{S|==I==}} {{V|am}} {{J|happy}}.', 'Pelaku kalimat memakai ==I==, bukan me.'], ['I love she.', '{{S|I}} {{V|love}} {{O|==her==}}.', 'Setelah kata kerja pakai ==her==.'], ['This is mine book.', '{{S|This}} {{V|is}} {{O|==my== book}}.', 'Sebelum kata benda pakai ==my==.'], ['That bag is her.', '{{S|That bag}} {{V|is}} {{O|==hers==}}.', 'Tanpa kata benda pakai ==hers==.'], ['He hurt hisself.', '{{S|He}} {{V|hurt}} {{O|==himself==}}.', 'Bentuk yang benar ==himself==, bukan hisself.']],
    practice: [['mc', 'Rina is kind. ___ helps me.', 'She|He|Her|Herself', 'Pelaku memakai subject pronoun: she.'], ['mc', 'Can you help ___?', 'me|I|my|mine', 'Sesudah kata kerja: object pronoun me.'], ['fill', 'Ini tas saya', 'This is', 'bag.', 'my', 'Sebelum kata benda: my.'], ['mc', 'This bike is not yours. It is ___.', 'mine|my|me|myself', 'Tanpa kata benda: mine.'], ['mc', 'She looks at ___ in the mirror.', 'herself|hers|she|himself', 'Pelaku dan sasarannya sama: herself.'], ['order', 'They play with us.', 'Mereka bermain dengan kami', 'Setelah with pakai object pronoun: us.'], ['listen', 'He is my brother.', 'Dia saudara laki-laki saya.|Dia saudara perempuan saya.|Kamu saudara saya.|Mereka teman saya.', 'He = dia laki-laki, brother = saudara laki-laki.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'They are at home.|Them are at home.|Their are at home.|Theirs are at home.', 'Pelaku memakai they.'], ['mc', 'The cat is hungry. Give ___ some food.', 'it|its|itself|they', 'Hewan sebagai objek: it.'], ['mc', 'That bike is ___.', 'hers|her|she|herself', 'Possessive pronoun berdiri sendiri: hers.'], ['mc', 'We cleaned the room ___.', 'ourselves|ourself|us|ours', 'Jamak: ourselves.'], ['fill', 'Rumah mereka besar', '', 'house is big.', 'Their|their', 'Milik mereka: their.'], ['order', 'I know him well.', 'Saya mengenalnya dengan baik', 'Setelah know: him.']]
  },
  {
    id: 'posadjective', color: 'J', keyExample: '{{S|I}} {{V|have}} {{O|a}} [red] {{O|bag}} {{A|today}}.', name: 'adjective', title: 'Adjective (Kata Sifat)',
    summary: 'Kata yang menjelaskan orang atau benda: big, happy, new.',
    intro: 'adalah kata yang <mark class="hl">menjelaskan sifat atau keadaan</mark> orang dan benda. Warna di contoh kalimat mengikuti Kunci warna di bawah ini.',
    lead: 'Pakai adjective untuk bilang <mark class="hl">seperti apa</mark> seseorang atau sesuatu.', tip: 'Dalam bahasa Inggris, kata sifat diletakkan sebelum kata benda.',
    core: '{{J|Adjective}} + {{O|noun}}: ==a big house== (rumah besar).',
    remember: 'Adjective ==tidak diberi s== walaupun bendanya banyak: two big houses.',
    uses: [['📏', 'Ukuran', 'Menjelaskan ==besar kecil==.', '{{S|It}} {{V|is}} {{O|a}} [small] {{O|room}}.'], ['🎨', 'Warna', 'Menjelaskan ==warna==.', '{{S|I}} {{V|have}} {{O|a}} [red] {{O|bag}}.'], ['😊', 'Perasaan', 'Menjelaskan ==keadaan hati==.', '{{S|She}} {{V|is}} [happy].']],
    examples: [['{{S|This}} {{V|is}} {{O|a}} [new] {{O|phone}}.', 'Ini ponsel baru.'], ['{{S|The tea}} {{V|is}} [hot].', 'Tehnya panas.'], ['{{S|He}} {{V|is}} {{O|a}} [smart] {{O|boy}}.', 'Dia anak yang pintar.'], ['{{S|My bag}} {{V|is}} [heavy].', 'Tas saya berat.'], ['{{S|We}} {{V|have}} {{O|a}} [big] [green] {{O|garden}}.', 'Kami punya kebun hijau yang besar.'], ['{{S|You}} {{V|look}} [tired].', 'Kamu terlihat lelah.']],
    table: { title: 'Adjective yang sering dipakai dan lawan katanya', head: ['Adjective (arti)', 'Lawan kata (arti)'], rows: [['{{J|big}} (besar)', '{{J|small}} (kecil)'], ['{{J|tall}} (tinggi)', '{{J|short}} (pendek)'], ['{{J|long}} (panjang)', '{{J|short}} (pendek)'], ['{{J|new}} (baru)', '{{J|old}} (lama)'], ['{{J|young}} (muda)', '{{J|old}} (tua)'], ['{{J|hot}} (panas)', '{{J|cold}} (dingin)'], ['{{J|happy}} (senang)', '{{J|sad}} (sedih)'], ['{{J|easy}} (mudah)', '{{J|difficult}} (sulit)'], ['{{J|good}} (baik)', '{{J|bad}} (buruk)'], ['{{J|clean}} (bersih)', '{{J|dirty}} (kotor)'], ['{{J|fast}} (cepat)', '{{J|slow}} (lambat)'], ['{{J|heavy}} (berat)', '{{J|light}} (ringan)'], ['{{J|expensive}} (mahal)', '{{J|cheap}} (murah)'], ['{{J|rich}} (kaya)', '{{J|poor}} (miskin)'], ['{{J|strong}} (kuat)', '{{J|weak}} (lemah)'], ['{{J|full}} (penuh)', '{{J|empty}} (kosong)'], ['{{J|open}} (terbuka)', '{{J|closed}} (tertutup)'], ['{{J|early}} (awal)', '{{J|late}} (terlambat)'], ['{{J|near}} (dekat)', '{{J|far}} (jauh)'], ['{{J|wide}} (lebar)', '{{J|narrow}} (sempit)'], ['{{J|thick}} (tebal)', '{{J|thin}} (tipis)'], ['{{J|bright}} (terang)', '{{J|dark}} (gelap)'], ['{{J|noisy}} (berisik)', '{{J|quiet}} (tenang)'], ['{{J|beautiful}} (cantik, indah)', '{{J|ugly}} (jelek)'], ['{{J|kind}} (baik hati)', '{{J|cruel}} (kejam)'], ['{{J|brave}} (berani)', '{{J|afraid}} (takut)'], ['{{J|diligent}} (rajin)', '{{J|lazy}} (malas)'], ['{{J|smart}} (pintar)', '{{J|stupid}} (bodoh)'], ['{{J|wet}} (basah)', '{{J|dry}} (kering)'], ['{{J|safe}} (aman)', '{{J|dangerous}} (berbahaya)']] },
    words: [],
    kinds: [
      ['Sebelum kata benda', 'a + adjective + noun', 'Urutannya ==kata sifat dulu==, baru kata benda.', [['{{O|a}} [beautiful] {{O|flower}}', 'bunga yang indah'], ['{{O|an}} [old] {{O|man}}', 'seorang pria tua']]],
      ['Setelah be', 'am, is, are + adjective', 'Adjective bisa berdiri ==setelah am, is, are==.', [['{{S|I}} {{V|am}} [hungry].', 'Saya lapar.'], ['{{S|They}} {{V|are}} [busy].', 'Mereka sibuk.']]],
      ['Membandingkan dua', 'adjective + er / more ... than', 'Kata pendek ditambah ==er==, kata panjang memakai ==more==.', [['{{S|Dina}} {{V|is}} [taller] than {{O|me}}.', 'Dina lebih tinggi dari saya.'], ['{{S|This}} {{V|is}} [more expensive] than {{O|that}}.', 'Ini lebih mahal daripada itu.']]],
      ['Paling', 'the + adjective + est / the most', 'Untuk yang ==paling== di antara banyak.', [['{{S|He}} {{V|is}} {{O|the}} [tallest] {{O|student}}.', 'Dia murid paling tinggi.'], ['{{S|It}} {{V|is}} {{O|the}} [most beautiful] {{O|place}}.', 'Itu tempat paling indah.']]]
    ],
    fixes: [['I have a car red.', '{{S|I}} {{V|have}} {{O|a}} [red] {{O|car}}.', 'Kata sifat ==sebelum== kata benda.'], ['They are two bigs dogs.', '{{S|They}} {{V|are}} {{O|two}} [big] {{O|dogs}}.', 'Adjective tidak diberi ==s==.'], ['She is more tall than me.', '{{S|She}} {{V|is}} [taller] than {{O|me}}.', 'Tall kata pendek: ==taller==.']],
    practice: [['mc', 'Pilih kata sifat.', 'happy|run|table|quickly', 'Happy menjelaskan keadaan.'], ['mc', 'I need a ___.', 'clean shirt|shirt clean|cleans shirt|shirt cleaning', 'Adjective sebelum noun.'], ['mc', 'An elephant is ___ than a cat.', 'bigger|big|biggest|more big', 'Perbandingan dua: bigger than.'], ['fill', 'Sup ini panas', 'This soup is', '.', 'hot', 'Panas = hot.'], ['order', 'He has a new bike.', 'Dia punya sepeda baru', 'Urutan: a + new + bike.'], ['listen', 'The book is very easy.', 'Bukunya sangat mudah.|Bukunya sangat sulit.|Bukunya sangat baru.|Bukunya sangat tebal.', 'Easy = mudah.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'She has long hair.|She has hair long.|She has longs hair.|She long has hair.', 'Adjective sebelum noun.'], ['mc', 'This is the ___ building in the city.', 'tallest|taller|tall|most tall', 'Paling: the tallest.'], ['mc', 'Lawan kata "cold" adalah ___.', 'hot|old|small|sad', 'Cold dingin, hot panas.'], ['fill', 'Saya sedang sedih', 'I am', '.', 'sad', 'Sedih = sad.'], ['order', 'My house is very small.', 'Rumah saya sangat kecil', 'Subjek + is + very + adjective.']]
  },
  {
    id: 'posnoun', color: 'O', keyExample: '{{S|The ==girl==}} {{V|reads}} {{O|a}} {{J|new}} {{O|==book==}} {{A|today}}.', keyNote: 'Kata yang disorot adalah noun yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'noun', title: 'Noun (Kata Benda)',
    summary: 'Nama orang, benda, tempat, hewan, atau gagasan.',
    intro: 'adalah kata untuk <mark class="hl">menamai orang, benda, tempat, hewan, atau gagasan</mark>.',
    lead: 'Hampir semua yang bisa kamu sebut namanya adalah <mark class="hl">noun</mark>.', tip: 'Nama orang dan tempat diawali huruf besar.',
    core: 'Noun = nama sesuatu. Satu: ==a book==. Lebih dari satu: ==two books==.',
    remember: 'Cek bendanya ==satu atau banyak==. Kalau banyak, biasanya tambah s atau es.',
    uses: [['🧑', 'Orang', 'Nama atau sebutan ==orang==.', '{{S|The ==teacher==}} {{V|is}} {{A|here}}.'], ['🏫', 'Tempat', 'Nama ==tempat==.', '{{S|I}} {{V|go}} {{A|to ==school==}}.'], ['📘', 'Benda', 'Nama ==benda==.', '{{S|This}} {{V|is}} {{O|my ==book==}}.']],
    examples: [['{{S|My ==mother==}} {{V|cooks}} {{O|==rice==}}.', 'Ibu saya memasak nasi.'], ['{{S|The ==cat==}} {{V|is}} {{A|on the ==chair==}}.', 'Kucing itu di atas kursi.'], ['{{S|==Bandung==}} {{V|is}} {{O|a}} {{J|nice}} {{O|==city==}}.', 'Bandung kota yang menyenangkan.'], ['{{S|I}} {{V|have}} {{O|two ==brothers==}}.', 'Saya punya dua saudara laki-laki.'], ['There {{V|are}} {{S|three ==boxes==}}.', 'Ada tiga kotak.'], ['{{S|==Honesty==}} {{V|is}} {{J|important}}.', 'Kejujuran itu penting.']],
    words: [['person / people', 'orang / orang-orang'], ['house', 'rumah'], ['school', 'sekolah'], ['friend', 'teman'], ['water', 'air'], ['child / children', 'anak / anak-anak']],
    kinds: [
      ['Tunggal dan jamak', 'book → books, box → boxes', 'Jamak biasanya tambah ==s==. Akhiran s, sh, ch, x tambah ==es==.', [['{{O|two ==cats==}}', 'dua kucing'], ['{{O|three ==watches==}}', 'tiga jam tangan']]],
      ['Jamak tidak beraturan', 'child → children, man → men', 'Bentuknya ==berubah==, jadi perlu dihafal.', [['{{O|five ==children==}}', 'lima anak'], ['{{O|two ==women==}}', 'dua wanita']]],
      ['Bisa dan tidak bisa dihitung', 'apple (bisa), water (tidak)', 'Benda tak terhitung ==tidak memakai a== dan tidak diberi s.', [['{{S|I}} {{V|drink}} {{O|==water==}}.', 'Saya minum air.'], ['{{S|I}} {{V|eat}} {{O|an ==apple==}}.', 'Saya makan sebuah apel.']]],
      ['Nama khusus', 'Rina, Jakarta, Monday', 'Nama orang, tempat, dan hari diawali ==huruf besar==.', [['{{S|I}} {{V|live}} {{A|in ==Jakarta==}}.', 'Saya tinggal di Jakarta.'], ['{{V|See}} {{O|you}} {{A|on ==Monday==}}.', 'Sampai jumpa hari Senin.']]]
    ],
    fixes: [['I have two book.', '{{S|I}} {{V|have}} {{O|two ==books==}}.', 'Lebih dari satu: ==books==.'], ['There are many childs.', 'There {{V|are}} {{S|many ==children==}}.', 'Jamak child adalah ==children==.'], ['I need a water.', '{{S|I}} {{V|need}} {{O|some ==water==}}.', 'Water tak bisa dihitung: pakai ==some==.']],
    practice: [['mc', 'Pilih kata benda.', 'table|eat|slowly|red', 'Table adalah nama benda.'], ['mc', 'There are two ___ on the desk.', 'boxes|box|boxs|boxies', 'Akhiran x tambah es.'], ['mc', 'Jamak dari "man" adalah ___.', 'men|mans|manes|mens', 'Tidak beraturan: men.'], ['fill', 'Saya punya tiga kucing', 'I have three', '.', 'cats', 'Banyak: cats.'], ['order', 'My father reads a book.', 'Ayah saya membaca sebuah buku', 'Subjek + kata kerja + benda.'], ['listen', 'The students are in the library.', 'Para murid ada di perpustakaan.|Murid itu ada di kelas.|Para guru ada di perpustakaan.|Para murid ada di toko buku.', 'Library = perpustakaan.']],
    review: [['mc', 'Mana yang tidak bisa dihitung?', 'milk|egg|chair|pen', 'Milk tak terhitung.'], ['mc', 'Penulisan yang benar:', 'I visit Surabaya on Sunday.|I visit surabaya on sunday.|I visit Surabaya on sunday.|I visit surabaya on Sunday.', 'Nama tempat dan hari berhuruf besar.'], ['mc', 'Jamak dari "baby" adalah ___.', 'babies|babys|babyes|baby', 'Konsonan + y menjadi ies.'], ['fill', 'Ada lima anak', 'There are five', '.', 'children', 'Child menjadi children.'], ['order', 'The bag is on the table.', 'Tas itu di atas meja', 'Benda + is + letak.']]
  },
  {
    id: 'posconjunction', color: '', keyExample: '{{S|I}} {{V|like}} {{O|tea}} ==but== {{S|she}} {{V|likes}} {{O|coffee}}.', keyNote: 'Kata yang disorot adalah conjunction yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'conjunction', title: 'Conjunction (Kata Sambung)',
    summary: 'Penghubung kata atau kalimat: and, but, or, because, so.',
    intro: 'adalah kata untuk <mark class="hl">menyambungkan kata atau kalimat</mark>.',
    lead: 'Dengan conjunction, kalimat pendek bisa menjadi <mark class="hl">satu kalimat yang mengalir</mark>.', tip: 'because menjelaskan sebab, so menjelaskan akibat.',
    core: '==and== menambah, ==but== melawan, ==or== memilih, ==because== sebab, ==so== akibat.',
    remember: 'Jangan pakai ==because dan so sekaligus== dalam satu kalimat.',
    uses: [['➕', 'Menambah', 'Menggabungkan ==dua hal==.', '{{S|I}} {{V|like}} {{O|tea ==and== coffee}}.'], ['↔️', 'Melawan', 'Menunjukkan ==pertentangan==.', '{{S|It}} {{V|is}} {{J|small}} ==but== {{J|nice}}.'], ['💬', 'Alasan', 'Memberi ==sebab==.', '{{S|I}} {{V|stay}} {{A|home}} ==because== {{S|it}} {{V|rains}}.']],
    examples: [['{{S|Rina ==and== Budi}} {{V|are}} {{O|friends}}.', 'Rina dan Budi berteman.'], ['{{S|I}} {{V|am}} {{J|tired}} ==but== {{J|happy}}.', 'Saya lelah tetapi senang.'], ['{{O|Tea}} ==or== {{O|coffee}}?', 'Teh atau kopi?'], ['{{S|She}} {{V|is}} {{J|hungry}}, ==so== {{S|she}} {{V|eats}}.', 'Dia lapar, jadi dia makan.'], ['{{S|He}} {{V|sleeps}} ==because== {{S|he}} {{V|is}} {{J|sick}}.', 'Dia tidur karena sakit.'], ['{{V|Wash}} {{O|your hands}} ==before== {{S|you}} {{V|eat}}.', 'Cuci tanganmu sebelum makan.']],
    words: [['and', 'dan'], ['but', 'tetapi'], ['or', 'atau'], ['so', 'jadi'], ['because', 'karena'], ['when', 'ketika'], ['although', 'meskipun'], ['if', 'jika']],
    kinds: [
      ['Setara', 'and, but, or, so', 'Menghubungkan dua bagian yang ==sama kedudukannya==.', [['{{S|I}} {{V|sing}} ==and== {{S|she}} {{V|dances}}.', 'Saya bernyanyi dan dia menari.'], ['{{S|You}} {{V|can walk}} ==or== {{V|ride}}.', 'Kamu bisa berjalan atau naik kendaraan.']]],
      ['Bertingkat', 'because, when, if, although', 'Menambahkan ==alasan, waktu, atau syarat==.', [['{{V|Call}} {{O|me}} ==if== {{S|you}} {{V|need}} {{O|help}}.', 'Telepon saya jika butuh bantuan.'], ['==Although== {{S|it}} {{V|is}} {{J|hot}}, {{S|he}} {{V|runs}}.', 'Meskipun panas, dia berlari.']]],
      ['Berpasangan', 'both ... and, either ... or', 'Dipakai ==berdua==.', [['{{S|==Both== Ani ==and== Sari}} {{V|are}} {{A|here}}.', 'Ani dan Sari ada di sini.'], ['{{S|==Either== you ==or== I}} {{V|will go}}.', 'Kamu atau saya yang akan pergi.']]]
    ],
    fixes: [['Because it rains, so I stay home.', '==Because== {{S|it}} {{V|rains}}, {{S|I}} {{V|stay}} {{A|home}}.', 'Pilih salah satu: ==because== atau so.'], ['Although he is rich, but he is humble.', '==Although== {{S|he}} {{V|is}} {{J|rich}}, {{S|he}} {{V|is}} {{J|humble}}.', 'Setelah although tidak perlu ==but==.'], ['I like apples but mangoes. (artinya: dan)', '{{S|I}} {{V|like}} {{O|apples ==and== mangoes}}.', 'Menambah memakai ==and==.']],
    practice: [['mc', 'I want to go, ___ I am busy.', 'but|and|or|so', 'Pertentangan: but.'], ['mc', 'She studies hard ___ she wants to pass.', 'because|so|but|or', 'Alasan: because.'], ['mc', 'It is raining, ___ bring an umbrella.', 'so|because|although|or', 'Akibat: so.'], ['fill', 'Saya suka kucing dan anjing', 'I like cats', 'dogs.', 'and', 'Dan = and.'], ['order', 'Do you want rice or bread?', 'Kamu mau nasi atau roti', 'Pilihan: or.'], ['listen', 'I am hungry because I skipped breakfast.', 'Saya lapar karena melewatkan sarapan.|Saya lapar tetapi sudah sarapan.|Saya sarapan karena lapar.|Saya kenyang setelah sarapan.', 'Because = karena.']],
    review: [['mc', '___ you are free, join us.', 'If|But|Or|So', 'Syarat: if.'], ['mc', 'He is young ___ very wise.', 'but|or|because|if', 'Pertentangan.'], ['mc', 'Both Dina ___ Rudi can swim.', 'and|or|but|so', 'Pasangan both ... and.'], ['fill', 'Saya tidur karena lelah', 'I sleep', 'I am tired.', 'because', 'Karena = because.'], ['order', 'Call me when you arrive.', 'Telepon saya ketika kamu tiba', 'When = ketika.']]
  },
  {
    id: 'posadverb', color: 'A', keyExample: '{{S|She}} {{V|sings}} {{O|a}} {{J|new}} {{O|song}} {{A|beautifully}}.', keyNote: 'Kata yang disorot adalah adverb yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'adverb', title: 'Adverb (Kata Keterangan)',
    summary: 'Menjelaskan cara, waktu, tempat, dan seberapa sering.',
    intro: 'adalah kata yang <mark class="hl">menjelaskan kata kerja, kata sifat, atau kata keterangan lain</mark>.',
    lead: 'Adverb menjawab <mark class="hl">bagaimana, kapan, di mana, dan seberapa sering</mark>.', tip: 'Banyak adverb dibentuk dari adjective + ly.',
    core: '{{J|slow}} (sifat) menjadi {{A|slowly}} (cara).',
    remember: 'good menjadi ==well==. fast dan hard ==tidak berubah==.',
    uses: [['🏃', 'Cara', 'Bagaimana ==dilakukan==.', '{{S|He}} {{V|runs}} {{A|quickly}}.'], ['🕒', 'Waktu', '==Kapan== terjadi.', '{{S|I}} {{V|will go}} {{A|tomorrow}}.'], ['🔁', 'Kekerapan', '==Seberapa sering==.', '{{S|She}} {{A|always}} {{V|smiles}}.']],
    examples: [['Please {{V|speak}} {{A|slowly}}.', 'Tolong bicara pelan-pelan.'], ['{{S|She}} {{V|sings}} {{A|beautifully}}.', 'Dia bernyanyi dengan indah.'], ['{{S|They}} {{V|play}} {{A|outside}}.', 'Mereka bermain di luar.'], ['{{S|I}} {{A|usually}} {{V|wake up}} {{A|early}}.', 'Saya biasanya bangun pagi.'], ['{{S|The soup}} {{V|is}} {{A|very}} {{J|hot}}.', 'Supnya sangat panas.'], ['{{S|He}} {{V|speaks}} {{O|English}} {{A|well}}.', 'Dia berbahasa Inggris dengan baik.']],
    words: [['quickly / slowly', 'dengan cepat / pelan'], ['carefully', 'dengan hati-hati'], ['always / never', 'selalu / tidak pernah'], ['often / sometimes', 'sering / kadang-kadang'], ['here / there', 'di sini / di sana'], ['very', 'sangat']],
    kinds: [
      ['Cara', 'adjective + ly', 'Menjelaskan ==bagaimana== sesuatu dilakukan.', [['{{V|Drive}} {{A|carefully}}.', 'Mengemudilah dengan hati-hati.'], ['{{S|He}} {{V|answered}} {{A|politely}}.', 'Dia menjawab dengan sopan.']]],
      ['Waktu dan tempat', 'today, now, here, there', 'Biasanya di ==akhir kalimat==.', [['{{S|I}} {{V|am}} {{J|busy}} {{A|today}}.', 'Saya sibuk hari ini.'], ['{{V|Sit}} {{A|here}}.', 'Duduklah di sini.']]],
      ['Kekerapan', 'always, often, sometimes, never', 'Letaknya ==sebelum kata kerja utama==, tetapi ==sesudah be==.', [['{{S|I}} {{A|often}} {{V|read}}.', 'Saya sering membaca.'], ['{{S|He}} {{V|is}} {{A|never}} {{J|late}}.', 'Dia tidak pernah terlambat.']]],
      ['Derajat', 'very, too, quite', 'Menguatkan ==kata sifat atau adverb==.', [['{{S|It}} {{V|is}} {{A|too}} {{J|expensive}}.', 'Itu terlalu mahal.'], ['{{S|She}} {{V|is}} {{A|quite}} {{J|tall}}.', 'Dia cukup tinggi.']]]
    ],
    fixes: [['She sings beautiful.', '{{S|She}} {{V|sings}} {{A|beautifully}}.', 'Menjelaskan kata kerja memakai ==adverb==.'], ['He plays football good.', '{{S|He}} {{V|plays}} {{O|football}} {{A|well}}.', 'Adverb dari good adalah ==well==.'], ['I go often to the market.', '{{S|I}} {{A|often}} {{V|go}} {{A|to the market}}.', 'often ==sebelum kata kerja==.']],
    practice: [['mc', 'The old man walks ___.', 'slowly|slow|slowness|slower of', 'Menjelaskan walks: slowly.'], ['mc', 'Pilih adverb kekerapan.', 'sometimes|table|happy|under', 'Sometimes = kadang-kadang.'], ['mc', 'You did the test very ___.', 'well|good|goodly|best of', 'Adverb dari good: well.'], ['fill', 'Dia selalu tepat waktu', 'He is', 'on time.', 'always', 'Selalu = always.'], ['order', 'She never eats meat.', 'Dia tidak pernah makan daging', 'never sebelum kata kerja.'], ['listen', 'Please close the door quietly.', 'Tolong tutup pintunya dengan pelan.|Tolong tutup pintunya dengan cepat.|Tolong buka pintunya pelan-pelan.|Tolong jangan tutup pintunya.', 'Close quietly = tutup tanpa berisik.']],
    review: [['mc', 'Adverb dari "careful" adalah ___.', 'carefully|carefuly|carely|careful', 'careful + ly.'], ['mc', 'He runs very ___.', 'fast|fastly|faster than|fasten', 'fast tidak berubah.'], ['mc', 'Pilih kalimat yang benar.', 'I am usually at home.|I usually am at home usually.|Usually I at home am.|I am at usually home.', 'Setelah be.'], ['fill', 'Bicaralah dengan pelan', 'Speak', ', please.', 'slowly', 'Pelan = slowly.'], ['order', 'We will meet tomorrow.', 'Kita akan bertemu besok', 'Waktu di akhir kalimat.']]
  },
  {
    id: 'posverb', color: 'V', keyExample: '{{S|They}} {{V|are playing}} {{O|football}} {{A|now}}.', keyNote: 'Kata yang disorot adalah verb yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'verb', title: 'Verb (Kata Kerja)',
    summary: 'Kata untuk kegiatan atau keadaan: eat, go, read, be.',
    intro: 'adalah kata yang menunjukkan <mark class="hl">kegiatan atau keadaan</mark>.',
    lead: 'Setiap kalimat bahasa Inggris <mark class="hl">butuh verb</mark>.', tip: 'Untuk he, she, it di Simple Present, kata kerja diberi s atau es.',
    core: 'Kalimat = {{S|subjek}} + {{V|verb}}.',
    remember: 'Kalimat tanpa kata kerja memakai ==am, is, atau are==.',
    uses: [['🏃', 'Kegiatan', 'Sesuatu yang ==dilakukan==.', '{{S|They}} {{V|play}} {{O|football}}.'], ['💭', 'Perasaan dan pikiran', '==Tidak terlihat== tetapi terjadi.', '{{S|I}} {{V|love}} {{O|music}}.'], ['🪪', 'Keadaan', 'Menyatakan ==siapa atau bagaimana==.', '{{S|She}} {{V|is}} {{O|a nurse}}.']],
    examples: [['{{S|I}} {{V|read}} {{O|a book}}.', 'Saya membaca buku.'], ['{{S|She}} {{V|drinks}} {{O|milk}}.', 'Dia minum susu.'], ['{{S|We}} {{V|are}} {{A|at school}}.', 'Kami di sekolah.'], ['{{S|He}} {{V|can swim}}.', 'Dia bisa berenang.'], ['{{S|They}} {{V|went}} {{A|home}}.', 'Mereka sudah pulang.'], ['{{S|I}} {{V|am studying}} {{A|now}}.', 'Saya sedang belajar sekarang.']],
    words: [['eat / drink', 'makan / minum'], ['go / come', 'pergi / datang'], ['read / write', 'membaca / menulis'], ['sleep', 'tidur'], ['like / love', 'suka / cinta'], ['be (am, is, are)', 'adalah, berada']],
    kinds: [
      ['Kata kerja utama', 'eat, run, study', 'Menyatakan ==kegiatan utama== kalimat.', [['{{S|We}} {{V|cook}} {{O|dinner}}.', 'Kami memasak makan malam.'], ['{{S|Birds}} {{V|fly}}.', 'Burung terbang.']]],
      ['Be', 'am, is, are, was, were', 'Menghubungkan subjek dengan ==keterangan atau sifat==.', [['{{S|I}} {{V|am}} {{J|ready}}.', 'Saya siap.'], ['{{S|They}} {{V|were}} {{A|here}}.', 'Mereka tadi di sini.']]],
      ['Kata bantu modal', 'can, will, must, should', 'Diikuti kata kerja ==dasar==.', [['{{S|You}} {{V|must rest}}.', 'Kamu harus istirahat.'], ['{{S|I}} {{V|will help}}.', 'Saya akan membantu.']]],
      ['Beraturan dan tidak', 'play → played, go → went', 'Beraturan tambah ==ed==, tidak beraturan ==berubah bentuk==.', [['{{S|I}} {{V|watched}} {{O|TV}}.', 'Saya menonton TV.'], ['{{S|She}} {{V|bought}} {{O|a bag}}.', 'Dia membeli tas.']]]
    ],
    fixes: [['He eat rice.', '{{S|He}} {{V|eats}} {{O|rice}}.', 'he memakai kata kerja ==+ s==.'], ['She can sings.', '{{S|She}} {{V|can sing}}.', 'Setelah can, kata kerja ==dasar==.'], ['I happy.', '{{S|I}} {{V|am}} {{J|happy}}.', 'Butuh ==am== sebagai kata kerja.']],
    practice: [['mc', 'Pilih kata kerja.', 'write|blue|chair|slowly', 'Write = menulis.'], ['mc', 'My sister ___ to music.', 'listens|listen|listening|to listen', 'My sister = she.'], ['mc', 'They ___ students.', 'are|is|am|be', 'They memakai are.'], ['fill', 'Saya bisa memasak', 'I can', '.', 'cook', 'Setelah can: cook.'], ['order', 'We play badminton every Sunday.', 'Kami bermain bulu tangkis setiap Minggu', 'Subjek + verb + objek + waktu.'], ['listen', 'You should drink more water.', 'Kamu sebaiknya minum lebih banyak air.|Kamu tidak boleh minum air.|Kamu sudah minum banyak air.|Kamu ingin membeli air.', 'Should = sebaiknya.']],
    review: [['mc', 'Bentuk lampau dari "go" adalah ___.', 'went|goed|gone to|goes', 'Tidak beraturan.'], ['mc', 'He must ___ now.', 'leave|leaves|left|leaving', 'Setelah must: dasar.'], ['mc', 'Pilih kalimat yang benar.', 'The baby is sleepy.|The baby sleepy.|The baby are sleepy.|The baby be sleepy.', 'Butuh is.'], ['fill', 'Dia (perempuan) minum teh', 'She', 'tea.', 'drinks', 'She + drinks.'], ['order', 'I will call you tonight.', 'Saya akan meneleponmu malam ini', 'will + verb dasar.']]
  },
  {
    id: 'posinterjection', color: '', keyExample: '==Wow==!  {{S|You}} {{V|have}} {{O|a}} {{J|new}} {{O|bike}}.', keyNote: 'Kata yang disorot adalah interjection yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'interjection', title: 'Interjection (Kata Seru)',
    summary: 'Ungkapan spontan: wow, oh, oops, hooray.',
    intro: 'adalah kata untuk <mark class="hl">mengungkapkan perasaan secara spontan</mark>.',
    lead: 'Interjection membuat ucapanmu terdengar <mark class="hl">hidup dan alami</mark>.', tip: 'Biasanya diikuti tanda seru atau koma.',
    core: 'Interjection berdiri sendiri: ==Wow==! ==Oops==! ==Hey==!',
    remember: 'Pakai di percakapan santai, ==hindari di tulisan resmi==.',
    uses: [['🤩', 'Kagum', 'Saat ==terkesan==.', '==Wow==! {{S|That}} {{V|is}} {{J|amazing}}.'], ['😣', 'Sakit atau salah', 'Saat ==kaget==.', '==Ouch==! {{S|That}} {{V|hurts}}.'], ['👋', 'Memanggil', 'Menarik ==perhatian==.', '==Hey==! {{V|Wait}} {{A|for me}}.']],
    examples: [['==Wow==! {{O|What a}} {{J|nice}} {{O|house}}.', 'Wah! Rumah yang bagus.'], ['==Oops==! {{S|I}} {{V|dropped}} {{O|my pen}}.', 'Ups! Pena saya jatuh.'], ['==Hooray==! {{S|We}} {{V|won}}.', 'Hore! Kita menang.'], ['==Oh==, {{S|I}} {{V|see}}.', 'Oh, begitu.'], ['==Hmm==, {{V|let}} {{O|me}} {{V|think}}.', 'Hmm, saya pikir dulu.'], ['==Yuck==! {{S|This}} {{V|is}} {{J|sour}}.', 'Iyh! Ini asam.']],
    words: [['wow', 'wah'], ['oops', 'ups'], ['ouch', 'aduh'], ['hooray', 'hore'], ['hmm', 'hmm (berpikir)'], ['alas', 'aduh, sayang sekali'], ['yay', 'asyik']],
    kinds: [
      ['Gembira', 'yay, hooray, wow', 'Mengungkapkan ==senang atau kagum==.', [['==Yay==! {{O|Holiday}}!', 'Asyik! Libur!'], ['==Wow==, {{S|you}} {{V|did}} {{O|it}}!', 'Wah, kamu berhasil!']]],
      ['Sakit atau sedih', 'ouch, alas, oh no', 'Mengungkapkan ==sakit atau kecewa==.', [['==Ouch==! {{S|My foot}}.', 'Aduh! Kakiku.'], ['==Oh no==! {{S|It}} {{V|is raining}}.', 'Aduh! Hujan.']]],
      ['Sapaan dan jeda', 'hey, hi, well, um', 'Untuk ==menyapa== atau ==mengisi jeda==.', [['==Hi==! {{A|How}} {{V|are}} {{S|you}}?', 'Hai! Apa kabar?'], ['==Well==, {{S|I}} {{V|am}} {{A|not}} {{J|sure}}.', 'Hmm, saya tidak yakin.']]]
    ],
    fixes: [['Ouch! I got a present. (senang)', '==Yay==! {{S|I}} {{V|got}} {{O|a present}}.', 'ouch untuk sakit, ==yay== untuk senang.'], ['Hooray! I lost my money.', '==Oh no==! {{S|I}} {{V|lost}} {{O|my money}}.', 'Kabar buruk: ==oh no==.'], ['Yuck! This cake is delicious.', '==Yum==! {{S|This cake}} {{V|is}} {{J|delicious}}.', 'Enak: ==yum==.']],
    practice: [['mc', '___! I stepped on a nail.', 'Ouch|Yay|Yum|Hi', 'Sakit: ouch.'], ['mc', '___! We passed the exam.', 'Hooray|Alas|Ouch|Yuck', 'Gembira: hooray.'], ['mc', '___, I spilled the water.', 'Oops|Yum|Bye|Yay', 'Tidak sengaja: oops.'], ['fill', 'Wah, gambarmu indah', '', ', your picture is beautiful.', 'Wow|wow', 'Kagum: wow.'], ['order', 'Hey, wait for me!', 'Hei, tunggu saya', 'Interjection di depan.'], ['listen', 'Oh no, I forgot my bag.', 'Aduh, saya lupa tas saya.|Hore, saya dapat tas.|Hai, ini tas saya.|Wah, tasmu bagus.', 'Oh no = aduh.']],
    review: [['mc', 'Ungkapan saat berpikir:', 'Hmm|Yay|Ouch|Bye', 'Hmm tanda berpikir.'], ['mc', '___! This milk smells bad.', 'Yuck|Yum|Wow|Hooray', 'Jijik: yuck.'], ['mc', 'Mana yang termasuk interjection?', 'Wow|Quick|Under|Chair', 'Wow = kata seru.'], ['fill', 'Hore, hari libur', '', ', it is a holiday!', 'Hooray|hooray|Yay|yay', 'Gembira: hooray atau yay.'], ['order', 'Oops, I am sorry.', 'Ups, maaf', 'Oops lalu permintaan maaf.']]
  },
  {
    id: 'pospreposition', color: '', keyExample: '{{S|I}} {{V|read}} {{O|a book}} {{A|==in== my room}}.', keyNote: 'Kata yang disorot adalah preposition yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'preposition', title: 'Preposition (Kata Depan)',
    summary: 'Menunjukkan tempat, waktu, dan arah: in, on, at, under.',
    intro: 'adalah kata yang menunjukkan <mark class="hl">hubungan tempat, waktu, atau arah</mark>.',
    lead: 'Preposition menjelaskan <mark class="hl">di mana, kapan, dan ke mana</mark>.', tip: 'at untuk jam, on untuk hari, in untuk bulan dan tahun.',
    core: '{{A|==at== 7 o\'clock}} · {{A|==on== Monday}} · {{A|==in== May}}.',
    remember: 'Dari sempit ke luas: ==at, on, in==.',
    uses: [['📍', 'Tempat', 'Menunjukkan ==letak==.', '{{S|The cat}} {{V|is}} {{A|==under== the table}}.'], ['🕒', 'Waktu', 'Menunjukkan ==kapan==.', '{{S|We}} {{V|meet}} {{A|==at== noon}}.'], ['➡️', 'Arah', 'Menunjukkan ==tujuan==.', '{{S|I}} {{V|walk}} {{A|==to== school}}.']],
    examples: [['{{S|The book}} {{V|is}} {{A|==on== the desk}}.', 'Buku itu di atas meja.'], ['{{S|My keys}} {{V|are}} {{A|==in== the bag}}.', 'Kunci saya di dalam tas.'], ['{{S|She}} {{V|sits}} {{A|==beside== me}}.', 'Dia duduk di samping saya.'], ['{{S|The class}} {{V|starts}} {{A|==at== eight}}.', 'Kelas mulai pukul delapan.'], ['{{S|I}} {{V|was born}} {{A|==in== July}}.', 'Saya lahir bulan Juli.'], ['{{S|This gift}} {{V|is}} {{A|==for== you}}.', 'Hadiah ini untukmu.']],
    words: [['in', 'di dalam'], ['on', 'di atas, pada'], ['at', 'di, pada pukul'], ['under', 'di bawah'], ['behind', 'di belakang'], ['between', 'di antara'], ['to / from', 'ke / dari'], ['with', 'dengan']],
    kinds: [
      ['Tempat', 'in, on, under, behind, between', 'Menjawab ==di mana==.', [['{{S|The ball}} {{V|is}} {{A|==behind== the door}}.', 'Bola itu di belakang pintu.'], ['{{S|I}} {{V|sit}} {{A|==between== them}}.', 'Saya duduk di antara mereka.']]],
      ['Waktu', 'at, on, in', '==at== jam, ==on== hari dan tanggal, ==in== bulan dan tahun.', [['{{V|See}} {{O|you}} {{A|==on== Friday}}.', 'Sampai jumpa hari Jumat.'], ['{{S|It}} {{V|happened}} {{A|==in== 2020}}.', 'Itu terjadi tahun 2020.']]],
      ['Arah', 'to, from, into, out of', 'Menunjukkan ==gerak==.', [['{{S|He}} {{V|comes}} {{A|==from== Bogor}}.', 'Dia berasal dari Bogor.'], ['{{S|She}} {{V|runs}} {{A|==into== the room}}.', 'Dia berlari masuk ke ruangan.']]]
    ],
    fixes: [['I wake up in 5 o\'clock.', '{{S|I}} {{V|wake up}} {{A|==at== 5 o\'clock}}.', 'Jam memakai ==at==.'], ['We have class in Monday.', '{{S|We}} {{V|have}} {{O|class}} {{A|==on== Monday}}.', 'Hari memakai ==on==.'], ['I go school.', '{{S|I}} {{V|go}} {{A|==to== school}}.', 'Tujuan memakai ==to==.']],
    practice: [['mc', 'The meeting is ___ 9 a.m.', 'at|on|in|to', 'Jam: at.'], ['mc', 'My birthday is ___ June.', 'in|on|at|from', 'Bulan: in.'], ['mc', 'The shoes are ___ the bed. (di bawah)', 'under|on|between|to', 'Di bawah: under.'], ['fill', 'Saya pergi ke pasar', 'I go', 'the market.', 'to', 'Ke = to.'], ['order', 'The picture is on the wall.', 'Gambar itu di dinding', 'Menempel di permukaan: on.'], ['listen', 'The shop is between the bank and the school.', 'Toko itu di antara bank dan sekolah.|Toko itu di belakang bank.|Toko itu di depan sekolah.|Toko itu di dalam bank.', 'Between = di antara.']],
    review: [['mc', 'We rest ___ Sunday.', 'on|in|at|into', 'Hari: on.'], ['mc', 'The fish live ___ the water.', 'in|on|at|to', 'Di dalam: in.'], ['mc', 'This letter is ___ my mother.', 'from|in|at|under', 'Dari: from.'], ['fill', 'Kucing itu di belakang kursi', 'The cat is', 'the chair.', 'behind', 'Di belakang = behind.'], ['order', 'I study with my friend.', 'Saya belajar dengan teman saya', 'Dengan = with.']]
  },
  {
    id: 'posarticle', color: '', keyExample: '{{S|==The== boy}} {{V|has}} {{O|==a==}} {{J|red}} {{O|bag}}.', keyNote: 'Kata yang disorot adalah article yang sedang dipelajari. Warnanya mengikuti perannya di kalimat.', name: 'article', title: 'Articles (a, an, the)',
    summary: 'Kata sandang sebelum kata benda: a, an, the.',
    intro: 'adalah kata kecil <mark class="hl">a, an, dan the</mark> yang diletakkan sebelum kata benda.',
    lead: 'a dan an untuk benda <mark class="hl">belum tertentu</mark>, the untuk yang <mark class="hl">sudah jelas</mark>.', tip: 'Yang dilihat adalah bunyi awal kata, bukan hurufnya saja.',
    core: '==a== + bunyi konsonan · ==an== + bunyi vokal · ==the== + sudah tertentu.',
    remember: 'a dan an hanya untuk ==satu benda yang bisa dihitung==.',
    uses: [['1️⃣', 'Satu benda', 'Belum ditentukan ==yang mana==.', '{{S|I}} {{V|have}} {{O|==a== cat}}.'], ['🔤', 'Bunyi vokal', 'Pakai ==an==.', '{{S|She}} {{V|eats}} {{O|==an== egg}}.'], ['👉', 'Sudah jelas', 'Pembicara ==sama-sama tahu==.', '{{V|Close}} {{O|==the== door}}.']],
    examples: [['{{S|This}} {{V|is}} {{O|==a== book}}.', 'Ini sebuah buku.'], ['{{S|I}} {{V|want}} {{O|==an== orange}}.', 'Saya mau sebuah jeruk.'], ['{{S|==The== sun}} {{V|is}} {{J|hot}}.', 'Matahari itu panas.'], ['{{S|He}} {{V|is}} {{O|==an==}} {{J|honest}} {{O|man}}.', 'Dia pria yang jujur.'], ['{{S|I}} {{V|study}} {{A|at ==a== university}}.', 'Saya kuliah di sebuah universitas.'], ['{{S|I}} {{V|saw}} {{O|==a== dog}}. {{S|==The== dog}} {{V|was}} {{J|big}}.', 'Saya melihat anjing. Anjing itu besar.']],
    words: [['a', 'sebuah (bunyi konsonan)'], ['an', 'sebuah (bunyi vokal)'], ['the', 'itu, tersebut']],
    kinds: [
      ['A', 'a book, a car, a university', 'Sebelum ==bunyi konsonan==. University berbunyi "yu", jadi memakai a.', [['{{O|==a== pencil}}', 'sebuah pensil'], ['{{O|==a== uniform}}', 'sebuah seragam']]],
      ['An', 'an apple, an hour', 'Sebelum ==bunyi vokal==. Huruf h pada hour tidak dibaca.', [['{{O|==an== umbrella}}', 'sebuah payung'], ['{{O|==an== hour}}', 'satu jam']]],
      ['The', 'the moon, the door', 'Untuk benda ==tertentu== atau hanya satu di dunia.', [['{{O|==the== moon}}', 'bulan'], ['{{V|Open}} {{O|==the== window}}.', 'Buka jendela itu.']]],
      ['Tanpa article', 'water, English, breakfast', 'Nama bahasa, waktu makan, dan benda jamak umum ==tidak perlu article==.', [['{{S|I}} {{V|speak}} {{O|English}}.', 'Saya berbicara bahasa Inggris.'], ['{{S|We}} {{V|have}} {{O|breakfast}}.', 'Kami sarapan.']]]
    ],
    fixes: [['I have a apple.', '{{S|I}} {{V|have}} {{O|==an== apple}}.', 'Bunyi vokal: ==an==.'], ['She is teacher.', '{{S|She}} {{V|is}} {{O|==a== teacher}}.', 'Profesi tunggal butuh ==a==.'], ['Sun rises in the east.', '{{S|==The== sun}} {{V|rises}} {{A|in the east}}.', 'Matahari hanya satu: ==the==.']],
    practice: [['mc', 'I need ___ umbrella.', 'an|a|the an|(kosong)', 'Bunyi vokal: an.'], ['mc', 'He is ___ doctor.', 'a|an|(kosong)|the a', 'Bunyi konsonan: a.'], ['mc', '___ moon is bright tonight.', 'The|A|An|(kosong)', 'Hanya satu: the.'], ['fill', 'Saya punya sebuah jeruk', 'I have', 'orange.', 'an', 'Orange berbunyi vokal.'], ['order', 'She is reading a book.', 'Dia sedang membaca sebuah buku', 'a sebelum book.'], ['listen', 'Please open the door.', 'Tolong buka pintu itu.|Tolong tutup pintu itu.|Tolong buka sebuah jendela.|Tolong cat pintu itu.', 'The door = pintu itu.']],
    review: [['mc', 'We waited for ___ hour.', 'an|a|(kosong)|the a', 'h tidak dibaca: an.'], ['mc', 'She studies at ___ university.', 'a|an|(kosong)|an the', 'Berbunyi "yu": a.'], ['mc', 'They speak ___ English.', '(kosong)|a|an|the an', 'Nama bahasa tanpa article.'], ['fill', 'Ini sebuah rumah', 'This is', 'house.', 'a', 'House berbunyi konsonan.'], ['order', 'The sky is blue.', 'Langit itu biru', 'The untuk langit.']]
  }
  ];

  G.lessons = SPECS.map(build).concat(G.lessons);
})();
