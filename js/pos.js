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
    const plain = function (t) { return t.replace(/[\[\]]/g, ''); };
    return {
      id: s.id, no: i + 1, group: 'pos', unit: 'Part of Speech', title: s.title, summary: s.summary, access: 'free', minutes: 12,
      learn: [
        { t: 'text', g: true, html: '<strong>' + s.title + '</strong> ' + s.intro + ' Tekan tombol speaker untuk mendengar contohnya.' },
        { t: 'explain', title: 'Untuk apa ' + s.name + '?', lead: s.lead, points: s.uses.map(function (u, k) { return { icon: u[0], tone: ['y', 'm', 'l'][k], title: u[1], text: u[2], ex: col(u[3]) }; }), note: 'Tips: ' + s.tip },
        { t: 'phrases', g: 'y', title: 'A. Contoh kalimat', items: s.examples.slice(0, 3).map(pair) },
        { t: 'phrases', g: 'm', title: 'B. Contoh lainnya', items: s.examples.slice(3).map(pair) },
        { t: 'table', adv: true, title: 'Kata yang sering dipakai', head: ['Kata', 'Artinya'], say: [0], rows: s.words.map(function (w) { return ['{{' + s.color + '|' + w[0] + '}}', w[1]]; }) }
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
    id: 'pospronoun', color: 'S', name: 'pronoun', title: 'Pronoun (Kata Ganti)',
    summary: 'Kata pengganti orang atau benda: I, you, he, she, it, we, they.',
    intro: 'adalah kata yang <mark class="hl">menggantikan kata benda</mark> supaya namanya tidak diulang terus.',
    lead: 'Daripada bilang Rina berkali-kali, cukup pakai <mark class="hl">she</mark>.', tip: 'I selalu ditulis dengan huruf besar.',
    core: 'Pronoun = ==pengganti== kata benda: I, you, he, she, it, we, they.',
    remember: 'Sebelum kata kerja pakai {{S|I, he, she, we, they}}. Sesudah kata kerja pakai {{S|me, him, her, us, them}}.',
    uses: [['🙋', 'Pelaku', 'Menjadi ==subjek== kalimat.', '[She] is a teacher.'], ['🎯', 'Sasaran', 'Menjadi ==objek== setelah kata kerja.', 'I help [him].'], ['🎒', 'Milik', 'Menunjukkan ==kepemilikan==.', 'This is [my] bag.']],
    examples: [['[I] am a student.', 'Saya seorang pelajar.'], ['[He] plays football.', 'Dia (laki-laki) bermain sepak bola.'], ['[They] are my friends.', 'Mereka teman-teman saya.'], ['Please call [me].', 'Tolong telepon saya.'], ['[Her] house is big.', 'Rumahnya (perempuan) besar.'], ['[We] love [our] school.', 'Kami mencintai sekolah kami.']],
    words: [['I / me / my', 'saya'], ['you / your', 'kamu'], ['he / him / his', 'dia (laki-laki)'], ['she / her', 'dia (perempuan)'], ['it / its', 'itu (benda, hewan)'], ['we / us / our', 'kami, kita'], ['they / them / their', 'mereka']],
    kinds: [
      ['Pronoun subjek', 'I, you, he, she, it, we, they', 'Dipakai ==sebelum kata kerja== sebagai pelaku.', [['[We] study English.', 'Kami belajar bahasa Inggris.'], ['[It] is a cat.', 'Itu seekor kucing.']]],
      ['Pronoun objek', 'me, you, him, her, it, us, them', 'Dipakai ==sesudah kata kerja atau kata depan==.', [['She likes [him].', 'Dia menyukainya.'], ['Come with [us].', 'Ikutlah dengan kami.']]],
      ['Kata ganti milik', 'my, your, his, her, our, their', 'Diletakkan ==sebelum kata benda==.', [['[My] name is Budi.', 'Nama saya Budi.'], ['[Their] car is new.', 'Mobil mereka baru.']]],
      ['Milik berdiri sendiri', 'mine, yours, his, hers, ours, theirs', 'Dipakai ==tanpa kata benda== sesudahnya.', [['This book is [mine].', 'Buku ini milik saya.'], ['That pen is [yours].', 'Pena itu milikmu.']]]
    ],
    fixes: [['Me am happy.', '[I] am happy.', 'Pelaku kalimat memakai ==I==, bukan me.'], ['I love she.', 'I love [her].', 'Setelah kata kerja pakai ==her==.'], ['This is mine book.', 'This is [my] book.', 'Sebelum kata benda pakai ==my==.']],
    practice: [['mc', 'Rina is kind. ___ helps me.', 'She|He|Her|They', 'Rina perempuan dan menjadi pelaku: she.'], ['mc', 'Can you help ___?', 'me|I|my|mine', 'Setelah kata kerja help: me.'], ['mc', 'Budi and I are friends. ___ are happy.', 'We|They|Us|Our', 'Budi dan saya = we.'], ['fill', 'Ini tas saya', 'This is', 'bag.', 'my', 'Sebelum kata benda: my.'], ['order', 'They play with us.', 'Mereka bermain dengan kami', 'Setelah with pakai pronoun objek: us.'], ['listen', 'He is my brother.', 'Dia saudara laki-laki saya.|Dia saudara perempuan saya.|Kamu saudara saya.|Mereka teman saya.', 'He = dia laki-laki, brother = saudara laki-laki.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'They are at home.|Them are at home.|Their are at home.|Theirs are at home.', 'Pelaku memakai they.'], ['mc', 'The cat is hungry. Give ___ some food.', 'it|its|he|they', 'Hewan sebagai objek: it.'], ['mc', 'That bike is ___.', 'hers|her|she|she\'s', 'Berdiri sendiri: hers.'], ['fill', 'Rumah mereka besar', '', 'house is big.', 'Their|their', 'Milik mereka: their.'], ['order', 'I know him well.', 'Saya mengenalnya dengan baik', 'Setelah know: him.']]
  },
  {
    id: 'posadjective', color: 'O', name: 'adjective', title: 'Adjective (Kata Sifat)',
    summary: 'Kata yang menjelaskan orang atau benda: big, happy, new.',
    intro: 'adalah kata yang <mark class="hl">menjelaskan sifat atau keadaan</mark> orang dan benda.',
    lead: 'Pakai adjective untuk bilang <mark class="hl">seperti apa</mark> seseorang atau sesuatu.', tip: 'Dalam bahasa Inggris, kata sifat diletakkan sebelum kata benda.',
    core: '{{O|Adjective}} + kata benda: ==a big house== (rumah besar).',
    remember: 'Adjective ==tidak diberi s== walaupun bendanya banyak: two big houses.',
    uses: [['📏', 'Ukuran', 'Menjelaskan ==besar kecil==.', 'It is a [small] room.'], ['🎨', 'Warna', 'Menjelaskan ==warna==.', 'I have a [red] bag.'], ['😊', 'Perasaan', 'Menjelaskan ==keadaan hati==.', 'She is [happy].']],
    examples: [['This is a [new] phone.', 'Ini ponsel baru.'], ['The tea is [hot].', 'Tehnya panas.'], ['He is a [smart] boy.', 'Dia anak yang pintar.'], ['My bag is [heavy].', 'Tas saya berat.'], ['We have a [big] [green] garden.', 'Kami punya kebun hijau yang besar.'], ['You look [tired].', 'Kamu terlihat lelah.']],
    words: [['big / small', 'besar / kecil'], ['new / old', 'baru / tua, lama'], ['hot / cold', 'panas / dingin'], ['happy / sad', 'senang / sedih'], ['easy / difficult', 'mudah / sulit'], ['beautiful', 'cantik, indah']],
    kinds: [
      ['Sebelum kata benda', 'a + adjective + noun', 'Urutannya ==kata sifat dulu==, baru kata benda.', [['a [beautiful] flower', 'bunga yang indah'], ['an [old] man', 'seorang pria tua']]],
      ['Setelah be', 'am, is, are + adjective', 'Adjective bisa berdiri ==setelah am, is, are==.', [['I am [hungry].', 'Saya lapar.'], ['They are [busy].', 'Mereka sibuk.']]],
      ['Membandingkan dua', 'adjective + er / more ... than', 'Kata pendek ditambah ==er==, kata panjang memakai ==more==.', [['Dina is [taller] than me.', 'Dina lebih tinggi dari saya.'], ['This is [more expensive] than that.', 'Ini lebih mahal daripada itu.']]],
      ['Paling', 'the + adjective + est / the most', 'Untuk yang ==paling== di antara banyak.', [['He is the [tallest] student.', 'Dia murid paling tinggi.'], ['It is the [most beautiful] place.', 'Itu tempat paling indah.']]]
    ],
    fixes: [['I have a car red.', 'I have a [red] car.', 'Kata sifat ==sebelum== kata benda.'], ['They are two bigs dogs.', 'They are two [big] dogs.', 'Adjective tidak diberi ==s==.'], ['She is more tall than me.', 'She is [taller] than me.', 'Tall kata pendek: ==taller==.']],
    practice: [['mc', 'Pilih kata sifat.', 'happy|run|table|quickly', 'Happy menjelaskan keadaan.'], ['mc', 'I need a ___.', 'clean shirt|shirt clean|cleans shirt|shirt cleaning', 'Adjective sebelum noun.'], ['mc', 'An elephant is ___ than a cat.', 'bigger|big|biggest|more big', 'Perbandingan dua: bigger than.'], ['fill', 'Sup ini panas', 'This soup is', '.', 'hot', 'Panas = hot.'], ['order', 'He has a new bike.', 'Dia punya sepeda baru', 'Urutan: a + new + bike.'], ['listen', 'The book is very easy.', 'Bukunya sangat mudah.|Bukunya sangat sulit.|Bukunya sangat baru.|Bukunya sangat tebal.', 'Easy = mudah.']],
    review: [['mc', 'Pilih kalimat yang benar.', 'She has long hair.|She has hair long.|She has longs hair.|She long has hair.', 'Adjective sebelum noun.'], ['mc', 'This is the ___ building in the city.', 'tallest|taller|tall|most tall', 'Paling: the tallest.'], ['mc', 'Lawan kata "cold" adalah ___.', 'hot|old|small|sad', 'Cold dingin, hot panas.'], ['fill', 'Saya sedang sedih', 'I am', '.', 'sad', 'Sedih = sad.'], ['order', 'My house is very small.', 'Rumah saya sangat kecil', 'Subjek + is + very + adjective.']]
  },
  {
    id: 'posnoun', color: 'S', name: 'noun', title: 'Noun (Kata Benda)',
    summary: 'Nama orang, benda, tempat, hewan, atau gagasan.',
    intro: 'adalah kata untuk <mark class="hl">menamai orang, benda, tempat, hewan, atau gagasan</mark>.',
    lead: 'Hampir semua yang bisa kamu sebut namanya adalah <mark class="hl">noun</mark>.', tip: 'Nama orang dan tempat diawali huruf besar.',
    core: 'Noun = nama sesuatu. Satu: {{S|a book}}. Lebih dari satu: {{S|two books}}.',
    remember: 'Cek bendanya ==satu atau banyak==. Kalau banyak, biasanya tambah s atau es.',
    uses: [['🧑', 'Orang', 'Nama atau sebutan ==orang==.', 'The [teacher] is here.'], ['🏫', 'Tempat', 'Nama ==tempat==.', 'I go to [school].'], ['📘', 'Benda', 'Nama ==benda==.', 'This is my [book].']],
    examples: [['My [mother] cooks [rice].', 'Ibu saya memasak nasi.'], ['The [cat] is on the [chair].', 'Kucing itu di atas kursi.'], ['[Bandung] is a nice [city].', 'Bandung kota yang menyenangkan.'], ['I have two [brothers].', 'Saya punya dua saudara laki-laki.'], ['There are three [boxes].', 'Ada tiga kotak.'], ['[Honesty] is important.', 'Kejujuran itu penting.']],
    words: [['person / people', 'orang / orang-orang'], ['house', 'rumah'], ['school', 'sekolah'], ['friend', 'teman'], ['water', 'air'], ['child / children', 'anak / anak-anak']],
    kinds: [
      ['Tunggal dan jamak', 'book → books, box → boxes', 'Jamak biasanya tambah ==s==. Akhiran s, sh, ch, x tambah ==es==.', [['two [cats]', 'dua kucing'], ['three [watches]', 'tiga jam tangan']]],
      ['Jamak tidak beraturan', 'child → children, man → men', 'Bentuknya ==berubah==, jadi perlu dihafal.', [['five [children]', 'lima anak'], ['two [women]', 'dua wanita']]],
      ['Bisa dan tidak bisa dihitung', 'apple (bisa), water (tidak)', 'Benda tak terhitung ==tidak memakai a== dan tidak diberi s.', [['I drink [water].', 'Saya minum air.'], ['I eat an [apple].', 'Saya makan sebuah apel.']]],
      ['Nama khusus', 'Rina, Jakarta, Monday', 'Nama orang, tempat, dan hari diawali ==huruf besar==.', [['I live in [Jakarta].', 'Saya tinggal di Jakarta.'], ['See you on [Monday].', 'Sampai jumpa hari Senin.']]]
    ],
    fixes: [['I have two book.', 'I have two [books].', 'Lebih dari satu: ==books==.'], ['There are many childs.', 'There are many [children].', 'Jamak child adalah ==children==.'], ['I need a water.', 'I need some [water].', 'Water tak bisa dihitung: pakai ==some==.']],
    practice: [['mc', 'Pilih kata benda.', 'table|eat|slowly|red', 'Table adalah nama benda.'], ['mc', 'There are two ___ on the desk.', 'boxes|box|boxs|boxies', 'Akhiran x tambah es.'], ['mc', 'Jamak dari "man" adalah ___.', 'men|mans|manes|mens', 'Tidak beraturan: men.'], ['fill', 'Saya punya tiga kucing', 'I have three', '.', 'cats', 'Banyak: cats.'], ['order', 'My father reads a book.', 'Ayah saya membaca sebuah buku', 'Subjek + kata kerja + benda.'], ['listen', 'The students are in the library.', 'Para murid ada di perpustakaan.|Murid itu ada di kelas.|Para guru ada di perpustakaan.|Para murid ada di toko buku.', 'Library = perpustakaan.']],
    review: [['mc', 'Mana yang tidak bisa dihitung?', 'milk|egg|chair|pen', 'Milk tak terhitung.'], ['mc', 'Penulisan yang benar:', 'I visit Surabaya on Sunday.|I visit surabaya on sunday.|I visit Surabaya on sunday.|I visit surabaya on Sunday.', 'Nama tempat dan hari berhuruf besar.'], ['mc', 'Jamak dari "baby" adalah ___.', 'babies|babys|babyes|baby', 'Konsonan + y menjadi ies.'], ['fill', 'Ada lima anak', 'There are five', '.', 'children', 'Child menjadi children.'], ['order', 'The bag is on the table.', 'Tas itu di atas meja', 'Benda + is + letak.']]
  },
  {
    id: 'posconjunction', color: 'V', name: 'conjunction', title: 'Conjunction (Kata Sambung)',
    summary: 'Penghubung kata atau kalimat: and, but, or, because, so.',
    intro: 'adalah kata untuk <mark class="hl">menyambungkan kata atau kalimat</mark>.',
    lead: 'Dengan conjunction, kalimat pendek bisa menjadi <mark class="hl">satu kalimat yang mengalir</mark>.', tip: 'because menjelaskan sebab, so menjelaskan akibat.',
    core: '{{V|and}} menambah, {{V|but}} melawan, {{V|or}} memilih, {{V|because}} sebab, {{V|so}} akibat.',
    remember: 'Jangan pakai ==because dan so sekaligus== dalam satu kalimat.',
    uses: [['➕', 'Menambah', 'Menggabungkan ==dua hal==.', 'I like tea [and] coffee.'], ['↔️', 'Melawan', 'Menunjukkan ==pertentangan==.', 'It is small [but] nice.'], ['💬', 'Alasan', 'Memberi ==sebab==.', 'I stay home [because] it rains.']],
    examples: [['Rina [and] Budi are friends.', 'Rina dan Budi berteman.'], ['I am tired [but] happy.', 'Saya lelah tetapi senang.'], ['Tea [or] coffee?', 'Teh atau kopi?'], ['She is hungry, [so] she eats.', 'Dia lapar, jadi dia makan.'], ['He sleeps [because] he is sick.', 'Dia tidur karena sakit.'], ['Wash your hands [before] you eat.', 'Cuci tanganmu sebelum makan.']],
    words: [['and', 'dan'], ['but', 'tetapi'], ['or', 'atau'], ['so', 'jadi'], ['because', 'karena'], ['when', 'ketika'], ['although', 'meskipun'], ['if', 'jika']],
    kinds: [
      ['Setara', 'and, but, or, so', 'Menghubungkan dua bagian yang ==sama kedudukannya==.', [['I sing [and] she dances.', 'Saya bernyanyi dan dia menari.'], ['You can walk [or] ride.', 'Kamu bisa berjalan atau naik kendaraan.']]],
      ['Bertingkat', 'because, when, if, although', 'Menambahkan ==alasan, waktu, atau syarat==.', [['Call me [if] you need help.', 'Telepon saya jika butuh bantuan.'], ['[Although] it is hot, he runs.', 'Meskipun panas, dia berlari.']]],
      ['Berpasangan', 'both ... and, either ... or', 'Dipakai ==berdua==.', [['[Both] Ani [and] Sari are here.', 'Ani dan Sari ada di sini.'], ['[Either] you [or] I will go.', 'Kamu atau saya yang akan pergi.']]]
    ],
    fixes: [['Because it rains, so I stay home.', '[Because] it rains, I stay home.', 'Pilih salah satu: ==because== atau so.'], ['Although he is rich, but he is humble.', '[Although] he is rich, he is humble.', 'Setelah although tidak perlu ==but==.'], ['I like apples but mangoes. (artinya: dan)', 'I like apples [and] mangoes.', 'Menambah memakai ==and==.']],
    practice: [['mc', 'I want to go, ___ I am busy.', 'but|and|or|so', 'Pertentangan: but.'], ['mc', 'She studies hard ___ she wants to pass.', 'because|so|but|or', 'Alasan: because.'], ['mc', 'It is raining, ___ bring an umbrella.', 'so|because|although|or', 'Akibat: so.'], ['fill', 'Saya suka kucing dan anjing', 'I like cats', 'dogs.', 'and', 'Dan = and.'], ['order', 'Do you want rice or bread?', 'Kamu mau nasi atau roti', 'Pilihan: or.'], ['listen', 'I am hungry because I skipped breakfast.', 'Saya lapar karena melewatkan sarapan.|Saya lapar tetapi sudah sarapan.|Saya sarapan karena lapar.|Saya kenyang setelah sarapan.', 'Because = karena.']],
    review: [['mc', '___ you are free, join us.', 'If|But|Or|So', 'Syarat: if.'], ['mc', 'He is young ___ very wise.', 'but|or|because|if', 'Pertentangan.'], ['mc', 'Both Dina ___ Rudi can swim.', 'and|or|but|so', 'Pasangan both ... and.'], ['fill', 'Saya tidur karena lelah', 'I sleep', 'I am tired.', 'because', 'Karena = because.'], ['order', 'Call me when you arrive.', 'Telepon saya ketika kamu tiba', 'When = ketika.']]
  },
  {
    id: 'posadverb', color: 'A', name: 'adverb', title: 'Adverb (Kata Keterangan)',
    summary: 'Menjelaskan cara, waktu, tempat, dan seberapa sering.',
    intro: 'adalah kata yang <mark class="hl">menjelaskan kata kerja, kata sifat, atau kata keterangan lain</mark>.',
    lead: 'Adverb menjawab <mark class="hl">bagaimana, kapan, di mana, dan seberapa sering</mark>.', tip: 'Banyak adverb dibentuk dari adjective + ly.',
    core: '{{O|slow}} (sifat) menjadi {{A|slowly}} (cara).',
    remember: 'good menjadi ==well==. fast dan hard ==tidak berubah==.',
    uses: [['🏃', 'Cara', 'Bagaimana ==dilakukan==.', 'He runs [quickly].'], ['🕒', 'Waktu', '==Kapan== terjadi.', 'I will go [tomorrow].'], ['🔁', 'Kekerapan', '==Seberapa sering==.', 'She [always] smiles.']],
    examples: [['Please speak [slowly].', 'Tolong bicara pelan-pelan.'], ['She sings [beautifully].', 'Dia bernyanyi dengan indah.'], ['They play [outside].', 'Mereka bermain di luar.'], ['I [usually] wake up early.', 'Saya biasanya bangun pagi.'], ['The soup is [very] hot.', 'Supnya sangat panas.'], ['He speaks English [well].', 'Dia berbahasa Inggris dengan baik.']],
    words: [['quickly / slowly', 'dengan cepat / pelan'], ['carefully', 'dengan hati-hati'], ['always / never', 'selalu / tidak pernah'], ['often / sometimes', 'sering / kadang-kadang'], ['here / there', 'di sini / di sana'], ['very', 'sangat']],
    kinds: [
      ['Cara', 'adjective + ly', 'Menjelaskan ==bagaimana== sesuatu dilakukan.', [['Drive [carefully].', 'Mengemudilah dengan hati-hati.'], ['He answered [politely].', 'Dia menjawab dengan sopan.']]],
      ['Waktu dan tempat', 'today, now, here, there', 'Biasanya di ==akhir kalimat==.', [['I am busy [today].', 'Saya sibuk hari ini.'], ['Sit [here].', 'Duduklah di sini.']]],
      ['Kekerapan', 'always, often, sometimes, never', 'Letaknya ==sebelum kata kerja utama==, tetapi ==sesudah be==.', [['I [often] read.', 'Saya sering membaca.'], ['He is [never] late.', 'Dia tidak pernah terlambat.']]],
      ['Derajat', 'very, too, quite', 'Menguatkan ==kata sifat atau adverb==.', [['It is [too] expensive.', 'Itu terlalu mahal.'], ['She is [quite] tall.', 'Dia cukup tinggi.']]]
    ],
    fixes: [['She sings beautiful.', 'She sings [beautifully].', 'Menjelaskan kata kerja memakai ==adverb==.'], ['He plays football good.', 'He plays football [well].', 'Adverb dari good adalah ==well==.'], ['I go often to the market.', 'I [often] go to the market.', 'often ==sebelum kata kerja==.']],
    practice: [['mc', 'The old man walks ___.', 'slowly|slow|slowness|slower of', 'Menjelaskan walks: slowly.'], ['mc', 'Pilih adverb kekerapan.', 'sometimes|table|happy|under', 'Sometimes = kadang-kadang.'], ['mc', 'You did the test very ___.', 'well|good|goodly|best of', 'Adverb dari good: well.'], ['fill', 'Dia selalu tepat waktu', 'He is', 'on time.', 'always', 'Selalu = always.'], ['order', 'She never eats meat.', 'Dia tidak pernah makan daging', 'never sebelum kata kerja.'], ['listen', 'Please close the door quietly.', 'Tolong tutup pintunya dengan pelan.|Tolong tutup pintunya dengan cepat.|Tolong buka pintunya pelan-pelan.|Tolong jangan tutup pintunya.', 'Close quietly = tutup tanpa berisik.']],
    review: [['mc', 'Adverb dari "careful" adalah ___.', 'carefully|carefuly|carely|careful', 'careful + ly.'], ['mc', 'He runs very ___.', 'fast|fastly|faster than|fasten', 'fast tidak berubah.'], ['mc', 'Pilih kalimat yang benar.', 'I am usually at home.|I usually am at home usually.|Usually I at home am.|I am at usually home.', 'Setelah be.'], ['fill', 'Bicaralah dengan pelan', 'Speak', ', please.', 'slowly', 'Pelan = slowly.'], ['order', 'We will meet tomorrow.', 'Kita akan bertemu besok', 'Waktu di akhir kalimat.']]
  },
  {
    id: 'posverb', color: 'V', name: 'verb', title: 'Verb (Kata Kerja)',
    summary: 'Kata untuk kegiatan atau keadaan: eat, go, read, be.',
    intro: 'adalah kata yang menunjukkan <mark class="hl">kegiatan atau keadaan</mark>.',
    lead: 'Setiap kalimat bahasa Inggris <mark class="hl">butuh verb</mark>.', tip: 'Untuk he, she, it di Simple Present, kata kerja diberi s atau es.',
    core: 'Kalimat = {{S|subjek}} + {{V|verb}}.',
    remember: 'Kalimat tanpa kata kerja memakai ==am, is, atau are==.',
    uses: [['🏃', 'Kegiatan', 'Sesuatu yang ==dilakukan==.', 'They [play] football.'], ['💭', 'Perasaan dan pikiran', '==Tidak terlihat== tetapi terjadi.', 'I [love] music.'], ['🪪', 'Keadaan', 'Menyatakan ==siapa atau bagaimana==.', 'She [is] a nurse.']],
    examples: [['I [read] a book.', 'Saya membaca buku.'], ['She [drinks] milk.', 'Dia minum susu.'], ['We [are] at school.', 'Kami di sekolah.'], ['He [can] swim.', 'Dia bisa berenang.'], ['They [went] home.', 'Mereka sudah pulang.'], ['I [am] [studying] now.', 'Saya sedang belajar sekarang.']],
    words: [['eat / drink', 'makan / minum'], ['go / come', 'pergi / datang'], ['read / write', 'membaca / menulis'], ['sleep', 'tidur'], ['like / love', 'suka / cinta'], ['be (am, is, are)', 'adalah, berada']],
    kinds: [
      ['Kata kerja utama', 'eat, run, study', 'Menyatakan ==kegiatan utama== kalimat.', [['We [cook] dinner.', 'Kami memasak makan malam.'], ['Birds [fly].', 'Burung terbang.']]],
      ['Be', 'am, is, are, was, were', 'Menghubungkan subjek dengan ==keterangan atau sifat==.', [['I [am] ready.', 'Saya siap.'], ['They [were] here.', 'Mereka tadi di sini.']]],
      ['Kata bantu modal', 'can, will, must, should', 'Diikuti kata kerja ==dasar==.', [['You [must] rest.', 'Kamu harus istirahat.'], ['I [will] help.', 'Saya akan membantu.']]],
      ['Beraturan dan tidak', 'play → played, go → went', 'Beraturan tambah ==ed==, tidak beraturan ==berubah bentuk==.', [['I [watched] TV.', 'Saya menonton TV.'], ['She [bought] a bag.', 'Dia membeli tas.']]]
    ],
    fixes: [['He eat rice.', 'He [eats] rice.', 'he memakai kata kerja ==+ s==.'], ['She can sings.', 'She can [sing].', 'Setelah can, kata kerja ==dasar==.'], ['I happy.', 'I [am] happy.', 'Butuh ==am== sebagai kata kerja.']],
    practice: [['mc', 'Pilih kata kerja.', 'write|blue|chair|slowly', 'Write = menulis.'], ['mc', 'My sister ___ to music.', 'listens|listen|listening|to listen', 'My sister = she.'], ['mc', 'They ___ students.', 'are|is|am|be', 'They memakai are.'], ['fill', 'Saya bisa memasak', 'I can', '.', 'cook', 'Setelah can: cook.'], ['order', 'We play badminton every Sunday.', 'Kami bermain bulu tangkis setiap Minggu', 'Subjek + verb + objek + waktu.'], ['listen', 'You should drink more water.', 'Kamu sebaiknya minum lebih banyak air.|Kamu tidak boleh minum air.|Kamu sudah minum banyak air.|Kamu ingin membeli air.', 'Should = sebaiknya.']],
    review: [['mc', 'Bentuk lampau dari "go" adalah ___.', 'went|goed|gone to|goes', 'Tidak beraturan.'], ['mc', 'He must ___ now.', 'leave|leaves|left|leaving', 'Setelah must: dasar.'], ['mc', 'Pilih kalimat yang benar.', 'The baby is sleepy.|The baby sleepy.|The baby are sleepy.|The baby be sleepy.', 'Butuh is.'], ['fill', 'Dia (perempuan) minum teh', 'She', 'tea.', 'drinks', 'She + drinks.'], ['order', 'I will call you tonight.', 'Saya akan meneleponmu malam ini', 'will + verb dasar.']]
  },
  {
    id: 'posinterjection', color: 'V', name: 'interjection', title: 'Interjection (Kata Seru)',
    summary: 'Ungkapan spontan: wow, oh, oops, hooray.',
    intro: 'adalah kata untuk <mark class="hl">mengungkapkan perasaan secara spontan</mark>.',
    lead: 'Interjection membuat ucapanmu terdengar <mark class="hl">hidup dan alami</mark>.', tip: 'Biasanya diikuti tanda seru atau koma.',
    core: 'Interjection berdiri sendiri: {{V|Wow}}! {{V|Oops}}! {{V|Hey}}!',
    remember: 'Pakai di percakapan santai, ==hindari di tulisan resmi==.',
    uses: [['🤩', 'Kagum', 'Saat ==terkesan==.', '[Wow]! That is amazing.'], ['😣', 'Sakit atau salah', 'Saat ==kaget==.', '[Ouch]! That hurts.'], ['👋', 'Memanggil', 'Menarik ==perhatian==.', '[Hey]! Wait for me.']],
    examples: [['[Wow]! What a nice house.', 'Wah! Rumah yang bagus.'], ['[Oops]! I dropped my pen.', 'Ups! Pena saya jatuh.'], ['[Hooray]! We won.', 'Hore! Kita menang.'], ['[Oh], I see.', 'Oh, begitu.'], ['[Hmm], let me think.', 'Hmm, saya pikir dulu.'], ['[Yuck]! This is sour.', 'Iyh! Ini asam.']],
    words: [['wow', 'wah'], ['oops', 'ups'], ['ouch', 'aduh'], ['hooray', 'hore'], ['hmm', 'hmm (berpikir)'], ['alas', 'aduh, sayang sekali'], ['yay', 'asyik']],
    kinds: [
      ['Gembira', 'yay, hooray, wow', 'Mengungkapkan ==senang atau kagum==.', [['[Yay]! Holiday!', 'Asyik! Libur!'], ['[Wow], you did it!', 'Wah, kamu berhasil!']]],
      ['Sakit atau sedih', 'ouch, alas, oh no', 'Mengungkapkan ==sakit atau kecewa==.', [['[Ouch]! My foot.', 'Aduh! Kakiku.'], ['[Oh no]! It is raining.', 'Aduh! Hujan.']]],
      ['Sapaan dan jeda', 'hey, hi, well, um', 'Untuk ==menyapa== atau ==mengisi jeda==.', [['[Hi]! How are you?', 'Hai! Apa kabar?'], ['[Well], I am not sure.', 'Hmm, saya tidak yakin.']]]
    ],
    fixes: [['Ouch! I got a present. (senang)', '[Yay]! I got a present.', 'ouch untuk sakit, ==yay== untuk senang.'], ['Hooray! I lost my money.', '[Oh no]! I lost my money.', 'Kabar buruk: ==oh no==.'], ['Yuck! This cake is delicious.', '[Yum]! This cake is delicious.', 'Enak: ==yum==.']],
    practice: [['mc', '___! I stepped on a nail.', 'Ouch|Yay|Yum|Hi', 'Sakit: ouch.'], ['mc', '___! We passed the exam.', 'Hooray|Alas|Ouch|Yuck', 'Gembira: hooray.'], ['mc', '___, I spilled the water.', 'Oops|Yum|Bye|Yay', 'Tidak sengaja: oops.'], ['fill', 'Wah, gambarmu indah', '', ', your picture is beautiful.', 'Wow|wow', 'Kagum: wow.'], ['order', 'Hey, wait for me!', 'Hei, tunggu saya', 'Interjection di depan.'], ['listen', 'Oh no, I forgot my bag.', 'Aduh, saya lupa tas saya.|Hore, saya dapat tas.|Hai, ini tas saya.|Wah, tasmu bagus.', 'Oh no = aduh.']],
    review: [['mc', 'Ungkapan saat berpikir:', 'Hmm|Yay|Ouch|Bye', 'Hmm tanda berpikir.'], ['mc', '___! This milk smells bad.', 'Yuck|Yum|Wow|Hooray', 'Jijik: yuck.'], ['mc', 'Mana yang termasuk interjection?', 'Wow|Quick|Under|Chair', 'Wow = kata seru.'], ['fill', 'Hore, hari libur', '', ', it is a holiday!', 'Hooray|hooray|Yay|yay', 'Gembira: hooray atau yay.'], ['order', 'Oops, I am sorry.', 'Ups, maaf', 'Oops lalu permintaan maaf.']]
  },
  {
    id: 'pospreposition', color: 'A', name: 'preposition', title: 'Preposition (Kata Depan)',
    summary: 'Menunjukkan tempat, waktu, dan arah: in, on, at, under.',
    intro: 'adalah kata yang menunjukkan <mark class="hl">hubungan tempat, waktu, atau arah</mark>.',
    lead: 'Preposition menjelaskan <mark class="hl">di mana, kapan, dan ke mana</mark>.', tip: 'at untuk jam, on untuk hari, in untuk bulan dan tahun.',
    core: '{{A|at}} 7 o\'clock · {{A|on}} Monday · {{A|in}} May.',
    remember: 'Dari sempit ke luas: ==at, on, in==.',
    uses: [['📍', 'Tempat', 'Menunjukkan ==letak==.', 'The cat is [under] the table.'], ['🕒', 'Waktu', 'Menunjukkan ==kapan==.', 'We meet [at] noon.'], ['➡️', 'Arah', 'Menunjukkan ==tujuan==.', 'I walk [to] school.']],
    examples: [['The book is [on] the desk.', 'Buku itu di atas meja.'], ['My keys are [in] the bag.', 'Kunci saya di dalam tas.'], ['She sits [beside] me.', 'Dia duduk di samping saya.'], ['The class starts [at] eight.', 'Kelas mulai pukul delapan.'], ['I was born [in] July.', 'Saya lahir bulan Juli.'], ['This gift is [for] you.', 'Hadiah ini untukmu.']],
    words: [['in', 'di dalam'], ['on', 'di atas, pada'], ['at', 'di, pada pukul'], ['under', 'di bawah'], ['behind', 'di belakang'], ['between', 'di antara'], ['to / from', 'ke / dari'], ['with', 'dengan']],
    kinds: [
      ['Tempat', 'in, on, under, behind, between', 'Menjawab ==di mana==.', [['The ball is [behind] the door.', 'Bola itu di belakang pintu.'], ['I sit [between] them.', 'Saya duduk di antara mereka.']]],
      ['Waktu', 'at, on, in', '==at== jam, ==on== hari dan tanggal, ==in== bulan dan tahun.', [['See you [on] Friday.', 'Sampai jumpa hari Jumat.'], ['It happened [in] 2020.', 'Itu terjadi tahun 2020.']]],
      ['Arah', 'to, from, into, out of', 'Menunjukkan ==gerak==.', [['He comes [from] Bogor.', 'Dia berasal dari Bogor.'], ['She runs [into] the room.', 'Dia berlari masuk ke ruangan.']]]
    ],
    fixes: [['I wake up in 5 o\'clock.', 'I wake up [at] 5 o\'clock.', 'Jam memakai ==at==.'], ['We have class in Monday.', 'We have class [on] Monday.', 'Hari memakai ==on==.'], ['I go school.', 'I go [to] school.', 'Tujuan memakai ==to==.']],
    practice: [['mc', 'The meeting is ___ 9 a.m.', 'at|on|in|to', 'Jam: at.'], ['mc', 'My birthday is ___ June.', 'in|on|at|from', 'Bulan: in.'], ['mc', 'The shoes are ___ the bed. (di bawah)', 'under|on|between|to', 'Di bawah: under.'], ['fill', 'Saya pergi ke pasar', 'I go', 'the market.', 'to', 'Ke = to.'], ['order', 'The picture is on the wall.', 'Gambar itu di dinding', 'Menempel di permukaan: on.'], ['listen', 'The shop is between the bank and the school.', 'Toko itu di antara bank dan sekolah.|Toko itu di belakang bank.|Toko itu di depan sekolah.|Toko itu di dalam bank.', 'Between = di antara.']],
    review: [['mc', 'We rest ___ Sunday.', 'on|in|at|into', 'Hari: on.'], ['mc', 'The fish live ___ the water.', 'in|on|at|to', 'Di dalam: in.'], ['mc', 'This letter is ___ my mother.', 'from|in|at|under', 'Dari: from.'], ['fill', 'Kucing itu di belakang kursi', 'The cat is', 'the chair.', 'behind', 'Di belakang = behind.'], ['order', 'I study with my friend.', 'Saya belajar dengan teman saya', 'Dengan = with.']]
  },
  {
    id: 'posarticle', color: 'e', name: 'article', title: 'Articles (a, an, the)',
    summary: 'Kata sandang sebelum kata benda: a, an, the.',
    intro: 'adalah kata kecil <mark class="hl">a, an, dan the</mark> yang diletakkan sebelum kata benda.',
    lead: 'a dan an untuk benda <mark class="hl">belum tertentu</mark>, the untuk yang <mark class="hl">sudah jelas</mark>.', tip: 'Yang dilihat adalah bunyi awal kata, bukan hurufnya saja.',
    core: '{{e|a}} + bunyi konsonan · {{e|an}} + bunyi vokal · {{e|the}} + sudah tertentu.',
    remember: 'a dan an hanya untuk ==satu benda yang bisa dihitung==.',
    uses: [['1️⃣', 'Satu benda', 'Belum ditentukan ==yang mana==.', 'I have [a] cat.'], ['🔤', 'Bunyi vokal', 'Pakai ==an==.', 'She eats [an] egg.'], ['👉', 'Sudah jelas', 'Pembicara ==sama-sama tahu==.', 'Close [the] door.']],
    examples: [['This is [a] book.', 'Ini sebuah buku.'], ['I want [an] orange.', 'Saya mau sebuah jeruk.'], ['[The] sun is hot.', 'Matahari itu panas.'], ['He is [an] honest man.', 'Dia pria yang jujur.'], ['I study at [a] university.', 'Saya kuliah di sebuah universitas.'], ['I saw a dog. [The] dog was big.', 'Saya melihat anjing. Anjing itu besar.']],
    words: [['a', 'sebuah (bunyi konsonan)'], ['an', 'sebuah (bunyi vokal)'], ['the', 'itu, tersebut']],
    kinds: [
      ['A', 'a book, a car, a university', 'Sebelum ==bunyi konsonan==. University berbunyi "yu", jadi memakai a.', [['[a] pencil', 'sebuah pensil'], ['[a] uniform', 'sebuah seragam']]],
      ['An', 'an apple, an hour', 'Sebelum ==bunyi vokal==. Huruf h pada hour tidak dibaca.', [['[an] umbrella', 'sebuah payung'], ['[an] hour', 'satu jam']]],
      ['The', 'the moon, the door', 'Untuk benda ==tertentu== atau hanya satu di dunia.', [['[the] moon', 'bulan'], ['Open [the] window.', 'Buka jendela itu.']]],
      ['Tanpa article', 'water, English, breakfast', 'Nama bahasa, waktu makan, dan benda jamak umum ==tidak perlu article==.', [['I speak English.', 'Saya berbicara bahasa Inggris.'], ['We have breakfast.', 'Kami sarapan.']]]
    ],
    fixes: [['I have a apple.', 'I have [an] apple.', 'Bunyi vokal: ==an==.'], ['She is teacher.', 'She is [a] teacher.', 'Profesi tunggal butuh ==a==.'], ['Sun rises in the east.', '[The] sun rises in the east.', 'Matahari hanya satu: ==the==.']],
    practice: [['mc', 'I need ___ umbrella.', 'an|a|the an|(kosong)', 'Bunyi vokal: an.'], ['mc', 'He is ___ doctor.', 'a|an|(kosong)|the a', 'Bunyi konsonan: a.'], ['mc', '___ moon is bright tonight.', 'The|A|An|(kosong)', 'Hanya satu: the.'], ['fill', 'Saya punya sebuah jeruk', 'I have', 'orange.', 'an', 'Orange berbunyi vokal.'], ['order', 'She is reading a book.', 'Dia sedang membaca sebuah buku', 'a sebelum book.'], ['listen', 'Please open the door.', 'Tolong buka pintu itu.|Tolong tutup pintu itu.|Tolong buka sebuah jendela.|Tolong cat pintu itu.', 'The door = pintu itu.']],
    review: [['mc', 'We waited for ___ hour.', 'an|a|(kosong)|the a', 'h tidak dibaca: an.'], ['mc', 'She studies at ___ university.', 'a|an|(kosong)|an the', 'Berbunyi "yu": a.'], ['mc', 'They speak ___ English.', '(kosong)|a|an|the an', 'Nama bahasa tanpa article.'], ['fill', 'Ini sebuah rumah', 'This is', 'house.', 'a', 'House berbunyi konsonan.'], ['order', 'The sky is blue.', 'Langit itu biru', 'The untuk langit.']]
  }
  ];

  G.lessons = SPECS.map(build).concat(G.lessons);
})();
