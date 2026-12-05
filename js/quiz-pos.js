/* ============================================================
   KUIS Part of Speech (menambah topik di halaman #kuis)
   Satu soal satu baris: "soal|jawaban BENAR|salah|salah|penjelasan"
   Tulis ___ untuk bagian kosong. Urutan pilihan A/B/C diacak otomatis.
   Tiap topik: 3 set x 5 soal. rules = rumus untuk tiap set.
   ============================================================ */
(function () {
  const Q = window.GRAMMAR && window.GRAMMAR.quiz;
  if (!Q) return;

  function add(no, id, label, sets, rules, rows) {
    const items = rows.map((r, i) => {
      const p = r.split('|');
      const answer = (i * 2 + no + Math.floor(i / 4)) % 3;
      const options = [p[2], p[3]];
      options.splice(answer, 0, p[1]);
      const set = Math.floor(i / 5);
      return { set: set, q: p[0], options: options, answer: answer, rule: rules[set], why: p[4] };
    });
    Q.topics.push({
      id: 'pos' + no, group: 'Part of Speech', label: label,
      intro: rows.length + ' soal. Jawab di kolom komentar: A, B, atau C!',
      sets: sets.map((s, i) => 'Set ' + (i + 1) + ': ' + s),
      items: items,
      cta: {
        title: 'Sudah ketemu jawabannya? Sekarang pahami alasannya.',
        text: 'Materinya dibahas lengkap, dengan contoh, kata berwarna, dan latihan, di course Pede Grammar, Part of Speech: ' + label + '.',
        buttons: [['Mulai belajar ' + label, '#pelajaran-' + id + '-pelajari'], ['Lihat cara beli', '#beli']]
      }
    });
  }

  add(1, 'pospronoun', 'Pronoun', ['Subject pronoun', 'Object pronoun', 'Possessive adjective dan pronoun', 'Reflexive pronoun'], [
    '{{S|I / you / he / she / it / we / they}} + {{V|kata kerja}}',
    '{{V|kata kerja / kata depan}} + {{O|me / him / her / us / them}}',
    '{{J|my / your / his / her / our / their}} + {{O|kata benda}}',
    '{{S|subjek}} + {{V|kata kerja}} + {{O|...self / ...selves}}'
  ], [
    'Sinta is a doctor. ___ works at night.|She|He|Her|Sinta perempuan dan menjadi pelaku: ==she==.',
    'Andi and I are classmates. ___ sit together.|We|They|Us|Andi dan saya sama dengan ==we==.',
    'The phone is new. ___ is very fast.|It|He|Its|Benda diganti dengan ==it==.',
    'My parents are at home. ___ are watching TV.|They|Them|Their|Pelaku jamak memakai ==they==.',
    'Doni is my neighbor. ___ is friendly.|He|Him|His|Doni laki-laki dan menjadi pelaku: ==he==.',
    'Please help ___.|me|I|my|Sesudah kata kerja help: ==me==.',
    'I know Budi. I see ___ every morning.|him|he|his|Budi sebagai sasaran: ==him==.',
    'The teacher gives ___ homework. (kepada kami)|us|we|our|Sesudah kata kerja: ==us==.',
    'These cookies are good. Try ___.|them|they|it|Cookies jamak sebagai objek: ==them==.',
    'This letter is for ___. (dia perempuan)|her|she|hers|Sesudah kata depan for: ==her==.',
    'I have a cat. ___ name is Mimi. (kucing itu)|Its|It|It\'s|Milik untuk hewan: ==its==. It\'s artinya it is.',
    'We love ___ school.|our|us|we|Sebelum kata benda: ==our==.',
    'The students open ___ books.|their|they|them|Milik mereka: ==their==.',
    'This bag is ___. (milik saya)|mine|my|me|Tanpa kata benda sesudahnya: ==mine==.',
    'That house is ___. (milik mereka)|theirs|their|them|Berdiri sendiri: ==theirs==.',
    'I can do it ___.|myself|me|mine|Saya sendiri: ==myself==.',
    'He taught ___ to swim.|himself|hisself|him|Bentuk yang benar: ==himself==.',
    'The children dress ___.|themselves|themself|theirselves|Jamak: ==themselves==.',
    'The cat is cleaning ___.|itself|its|it\'s|Hewan: ==itself==.',
    'You and Budi must do it ___.|yourselves|yourself|yours|You jamak: ==yourselves==.'
  ]);

  add(2, 'posadjective', 'Adjective', ['Mengenali kata sifat', 'Letak kata sifat', 'Perbandingan'], [
    '{{J|kata sifat}} + {{O|kata benda}}',
    '{{V|am / is / are}} + {{J|kata sifat}}',
    '{{J|adjective + er / more ...}} + {{V|than}}'
  ], [
    'Mana yang termasuk kata sifat?|beautiful|dance|quickly|==Beautiful== menjelaskan bagaimana orang atau benda.',
    'Dalam "a red car", kata sifatnya adalah ___.|red|car|a|==Red== menjelaskan warna mobil.',
    'Lawan kata "difficult" adalah ___.|easy|heavy|expensive|Difficult sulit, ==easy== mudah.',
    'The ice is very ___.|cold|coldly|freeze|Sesudah is very pakai kata sifat: ==cold==.',
    'He got a ___ score. (bagus)|good|well|goodly|Sebelum kata benda: ==good==.',
    'I have ___.|a black cat|a cat black|black a cat|Urutan: a, ==kata sifat==, kata benda.',
    'These are two ___ houses.|big|bigs|bigger than|Kata sifat tidak diberi ==s==.',
    'The children are ___.|happy|happily|happiness|Sesudah are: kata sifat ==happy==.',
    'She wears ___.|a new dress|a dress new|new a dress|Kata sifat ==sebelum== kata benda.',
    'Pilih kalimat yang benar.|My room is clean.|My room clean.|My room are clean.|Kata sifat memakai ==is== untuk satu benda.',
    'A car is ___ than a bike.|faster|fast|fastest|Membandingkan dua: ==faster than==.',
    'Gold is ___ than silver.|more expensive|expensiver|most expensive|Kata panjang memakai ==more==.',
    'Rudi is the ___ boy in the class.|tallest|taller|most tall|Paling di antara banyak: ==the tallest==.',
    'This is the ___ movie of the year.|most interesting|more interesting|interestingest|Kata panjang: ==the most==.',
    'My test score is ___ than yesterday.|better|gooder|more good|Good berubah menjadi ==better==.'
  ]);

  add(3, 'posnoun', 'Noun', ['Mengenali kata benda', 'Tunggal dan jamak', 'Bisa dihitung dan nama khusus'], [
    '{{O|noun}} + {{S|nama orang, benda, tempat, hewan, gagasan}}',
    '{{O|kata benda}} + {{e|s / es}}',
    '{{J|some}} + {{O|benda tak terhitung}}'
  ], [
    'Mana yang termasuk kata benda?|teacher|teach|quickly|==Teacher== adalah sebutan orang.',
    'Dalam "The cat sleeps", kata bendanya adalah ___.|cat|sleeps|the|==Cat== adalah nama hewan.',
    'Mana yang merupakan nama tempat?|market|buy|cheap|==Market== (pasar) adalah tempat.',
    'Mana kata benda berupa gagasan?|freedom|free|freely|==Freedom== (kebebasan) adalah gagasan.',
    'My ___ is a nurse.|mother|kind|cook quickly|Sesudah my perlu kata benda: ==mother==.',
    'I have two ___.|books|book|bookes|Lebih dari satu: tambah ==s==.',
    'She washes three ___.|dishes|dishs|dish|Akhiran sh tambah ==es==.',
    'There are many ___ in the park.|children|childs|childrens|Jamak child: ==children==.',
    'He has two ___.|feet|foots|feets|Jamak foot: ==feet==.',
    'We visit two big ___.|cities|citys|city|Konsonan + y menjadi ==ies==.',
    'I need some ___.|water|a water|waters|Water tak bisa dihitung.',
    'Mana yang bisa dihitung?|chair|rice|sugar|==Chair== bisa dihitung: one chair, two chairs.',
    'Penulisan yang benar adalah ___.|Jakarta|jakarta|jaKarta|Nama kota diawali ==huruf besar==.',
    'I will meet you on ___.|Friday|friday|a friday|Nama hari diawali ==huruf besar==.',
    'She gives me some ___. (saran)|advice|advices|an advice|==Advice== tak bisa dihitung, tanpa s.'
  ]);

  add(4, 'posconjunction', 'Conjunction', ['and, but, or', 'because dan so', 'when, if, although'], [
    '{{S|bagian 1}} + {{V|and / but / or}} + {{S|bagian 2}}',
    '{{S|akibat}} + {{V|because}} + {{A|sebab}}',
    '{{V|when / if / although}} + {{S|subjek}} + {{V|kata kerja}}'
  ], [
    'I like apples ___ bananas.|and|but|so|Menambah: ==and==.',
    'The bag is cheap ___ strong.|but|or|so|Pertentangan: ==but==.',
    'Do you want juice ___ milk?|or|so|because|Pilihan: ==or==.',
    'He can read ___ he cannot write.|but|or|because|Dua hal berlawanan: ==but==.',
    'She sings ___ dances at the same time.|and|or|so|Dua kegiatan sekaligus: ==and==.',
    'I am sleepy ___ I stayed up late.|because|so|but|Memberi sebab: ==because==.',
    'I stayed up late, ___ I am sleepy.|so|because|or|Memberi akibat: ==so==.',
    'He takes an umbrella ___ it is raining.|because|so|or|Hujan adalah sebabnya: ==because==.',
    'The shop is closed, ___ we go home.|so|because|although|Akibat dari toko tutup: ==so==.',
    'Pilih kalimat yang benar.|Because I am hungry, I eat.|Because I am hungry, so I eat.|So I am hungry, because I eat.|Pakai ==salah satu==: because atau so.',
    'Call me ___ you arrive.|when|but|or|Waktu: ==when==.',
    '___ you study, you will pass.|If|But|Or|Syarat: ==if==.',
    '___ he is tired, he keeps working.|Although|Because|So|Meskipun: ==although==.',
    'Wash your hands ___ you eat. (sebelum)|before|after|although|Sebelum: ==before==.',
    'Either you ___ I must go.|or|and|nor|Pasangan: ==either ... or==.'
  ]);

  add(5, 'posadverb', 'Adverb', ['Cara', 'Waktu dan tempat', 'Kekerapan dan derajat'], [
    '{{V|kata kerja}} + {{A|adjective + ly}}',
    '{{S|kalimat}} + {{A|here / there / today / yesterday}}',
    '{{S|subjek}} + {{A|always / often / never}} + {{V|kata kerja}}'
  ], [
    'The baby sleeps ___.|peacefully|peaceful|peace|Menjelaskan sleeps: ==peacefully==.',
    'Please walk ___.|slowly|slow down to|slowness|Cara berjalan: ==slowly==.',
    'She speaks English ___.|fluently|fluent|fluency|Menjelaskan speaks: ==fluently==.',
    'He drives very ___. (dengan baik)|well|good|nice|Adverb dari good: ==well==.',
    'They work ___.|hard|hardly work|hardness|Bekerja keras: ==hard==. Hardly artinya hampir tidak.',
    'Mana yang termasuk keterangan waktu?|yesterday|happy|table|==Yesterday== menjawab kapan.',
    'Sit ___, please.|here|this|these|Tempat: ==here==.',
    'I will see you ___.|tomorrow|yesterday|last week|Dengan will pakai waktu depan: ==tomorrow==.',
    'The children are playing ___. (di luar)|outside|quickly|tonight|Di luar: ==outside==.',
    'Dalam "He left early", adverbnya adalah ___.|early|left|he|==Early== menjelaskan waktu ia pergi.',
    'Pilih kalimat yang benar.|She always wakes up early.|She wakes always up early.|Always she wakes early up.|Always ==sebelum kata kerja utama==.',
    'Pilih kalimat yang benar.|He is never late.|He never is late.|He is late never.|Dengan be, adverb ==sesudah be==.',
    'Mana yang artinya "kadang-kadang"?|sometimes|often|always|==Sometimes== berarti kadang-kadang.',
    'The coffee is ___ hot to drink. (terlalu)|too|many|much of|Terlalu: ==too==.',
    'She is ___ clever. (sangat)|very|much|many|Menguatkan kata sifat: ==very==.'
  ]);

  add(6, 'posverb', 'Verb', ['Kata kerja utama', 'Be: am, is, are', 'Kata bantu dan bentuk lampau'], [
    '{{S|he / she / it}} + {{V|kata kerja + s / es}}',
    '{{S|subjek}} + {{V|am / is / are}} + {{J|sifat / keterangan}}',
    '{{V|can / will / must / should}} + {{V|kata kerja dasar}}'
  ], [
    'Mana yang termasuk kata kerja?|swim|slow|chair|==Swim== menunjukkan kegiatan.',
    'Dalam "We study math", kata kerjanya adalah ___.|study|we|math|==Study== adalah kegiatannya.',
    'My father ___ coffee every morning.|drinks|drink|drinking|He memakai kata kerja ==+ s==.',
    'They ___ football on Sunday.|play|plays|playing|They memakai ==kata kerja dasar==.',
    'She ___ her teeth twice a day.|brushes|brush|brushs|Akhiran sh tambah ==es==.',
    'I ___ ready.|am|is|are|I memakai ==am==.',
    'The weather ___ nice today.|is|are|am|Satu hal memakai ==is==.',
    'Your shoes ___ under the table.|are|is|am|Jamak memakai ==are==.',
    'Pilih kalimat yang benar.|He is a pilot.|He a pilot.|He are a pilot.|Kalimat butuh kata kerja: ==is==.',
    'Rina and Sari ___ friends.|are|is|am|Dua orang memakai ==are==.',
    'She can ___ very well.|cook|cooks|cooking|Setelah can: ==kata kerja dasar==.',
    'You must ___ a helmet.|wear|wears|to wear|Setelah must: ==dasar==, tanpa to.',
    'We will ___ you tomorrow.|visit|visited|visiting|Setelah will: ==dasar==.',
    'Yesterday I ___ to the zoo.|went|go|goed|Lampau dari go: ==went==.',
    'Last night he ___ his homework.|finished|finish|finishes|Beraturan, lampau: tambah ==ed==.'
  ]);

  add(7, 'posinterjection', 'Interjection', ['Gembira dan kagum', 'Sakit, kaget, dan kecewa', 'Sapaan dan jeda'], [
    '{{V|Wow / Yay / Hooray}} + {{S|kalimat}}',
    '{{V|Ouch / Oops / Oh no}} + {{S|kalimat}}',
    '{{V|Hey / Hi / Well / Hmm}} + {{S|kalimat}}'
  ], [
    '___! What a beautiful view.|Wow|Ouch|Oops|Kagum: ==wow==.',
    '___! School is on holiday.|Yay|Alas|Yuck|Gembira: ==yay==.',
    '___! Our team won the game.|Hooray|Oh no|Ouch|Bersorak menang: ==hooray==.',
    '___! This soup is delicious.|Yum|Yuck|Alas|Enak: ==yum==.',
    'Mana yang termasuk interjection?|Hooray|Happy|Quickly|==Hooray== adalah seruan.',
    '___! I cut my finger.|Ouch|Yay|Yum|Sakit: ==ouch==.',
    '___! I broke the glass.|Oops|Hooray|Yum|Tidak sengaja: ==oops==.',
    '___! I lost my wallet.|Oh no|Yay|Yum|Kabar buruk: ==oh no==.',
    '___! This drink tastes awful.|Yuck|Yum|Hooray|Tidak enak: ==yuck==.',
    '___, our old friend has passed away.|Alas|Yay|Yum|Sedih (bahasa resmi): ==alas==.',
    '___! Wait for me!|Hey|Yuck|Alas|Memanggil: ==hey==.',
    '___, let me think about it.|Hmm|Ouch|Yay|Sedang berpikir: ==hmm==.',
    '___, I am not really sure.|Well|Hooray|Yum|Mengisi jeda: ==well==.',
    '___! Nice to meet you.|Hi|Oops|Yuck|Menyapa: ==hi==.',
    'Interjection sebaiknya dihindari dalam ___.|surat resmi|obrolan dengan teman|pesan santai|Interjection untuk ==situasi santai==.'
  ]);

  add(8, 'pospreposition', 'Preposition', ['Tempat', 'Waktu: at, on, in', 'Arah dan lainnya'], [
    '{{V|in / on / under / behind / between}} + {{O|tempat}}',
    '{{V|at}} + {{A|jam}} + {{V|on}} + {{A|hari}} + {{V|in}} + {{A|bulan, tahun}}',
    '{{V|to / from / into / with / for}} + {{O|tujuan, asal, orang}}'
  ], [
    'The pencil is ___ the box. (di dalam)|in|on|at|Di dalam: ==in==.',
    'The clock is ___ the wall.|on|in|under|Menempel di permukaan: ==on==.',
    'The cat hides ___ the sofa. (di bawah)|under|on|between|Di bawah: ==under==.',
    'The garden is ___ the house. (di belakang)|behind|between|into|Di belakang: ==behind==.',
    'I sit ___ Ani and Budi.|between|under|from|Di antara dua: ==between==.',
    'The movie starts ___ seven.|at|on|in|Jam memakai ==at==.',
    'We have a test ___ Tuesday.|on|in|at|Hari memakai ==on==.',
    'My sister was born ___ 2015.|in|on|at|Tahun memakai ==in==.',
    'It is often rainy ___ December.|in|on|at|Bulan memakai ==in==.',
    'The party is ___ 5 May.|on|in|at|Tanggal memakai ==on==.',
    'I go ___ school by bike.|to|at|from|Tujuan: ==to==.',
    'She comes ___ Medan.|from|to|at|Asal: ==from==.',
    'The frog jumps ___ the pond.|into|between|behind|Gerak masuk: ==into==.',
    'He eats lunch ___ his friends.|with|for|from|Bersama: ==with==.',
    'This flower is ___ you.|for|at|into|Untuk: ==for==.'
  ]);

  add(9, 'posarticle', 'Article', ['a dan an', 'the', 'Tanpa article'], [
    '{{V|a / an}} + {{O|satu benda yang bisa dihitung}}',
    '{{V|the}} + {{O|benda yang sudah tertentu}}',
    '{{S|bahasa, waktu makan, benda umum}}'
  ], [
    'She eats ___ apple.|an|a|(kosong)|Bunyi vokal: ==an==.',
    'I have ___ bicycle.|a|an|(kosong)|Bunyi konsonan: ==a==.',
    'He waits for ___ hour.|an|a|(kosong)|h pada hour tidak dibaca: ==an==.',
    'It is ___ useful book.|a|an|(kosong)|Useful berbunyi "yu": ==a==.',
    'My uncle is ___ engineer.|an|a|(kosong)|Engineer berbunyi vokal: ==an==.',
    '___ sun rises in the east.|The|A|An|Matahari hanya satu: ==the==.',
    'Please close ___ door. (pintu itu)|the|a|an|Sudah sama-sama tahu: ==the==.',
    'I bought a shirt. ___ shirt is blue.|The|A|An|Disebut kedua kali: ==the==.',
    'Look at ___ moon!|the|a|an|Bulan hanya satu: ==the==.',
    'He is ___ best player in the team.|the|a|an|Bentuk paling memakai ==the==.',
    'We speak ___ Indonesian.|(kosong)|a|the|Nama bahasa ==tanpa article==.',
    'I have ___ breakfast at six.|(kosong)|a|an|Waktu makan ==tanpa article==.',
    '___ cats are cute. (kucing pada umumnya)|(kosong)|A|An|Jamak umum ==tanpa article==.',
    'She lives in ___ Surabaya.|(kosong)|a|the|Nama kota ==tanpa article==.',
    'Pilih kalimat yang benar.|I drink water every day.|I drink a water every day.|I drink an water every day.|Water tak dihitung, ==tidak memakai a==.'
  ]);
})();
