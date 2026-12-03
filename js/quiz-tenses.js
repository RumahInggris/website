/* ============================================================
   KUIS tense 4-16 (menambah topik di halaman #kuis)
   Satu soal satu baris: "soal|jawaban BENAR|salah|salah|penjelasan"
   Tulis ___ untuk bagian kosong. Urutan pilihan A/B/C diacak otomatis.
   Tiap tense: 3 set x 5 soal, rules = rumus untuk tiap set.
   ============================================================ */
(function () {
  const Q = window.GRAMMAR && window.GRAMMAR.quiz;
  if (!Q) return;
  const S = '{{S|Subjek}} + ';

  function add(group, no, id, label, rules, rows) {
    const items = rows.map((r, i) => {
      const p = r.split('|');
      const answer = (i * 2 + no + Math.floor(i / 4)) % 3;
      const options = [p[2], p[3]];
      options.splice(answer, 0, p[1]);
      const set = Math.floor(i / 5);
      return { set: set, q: p[0], options: options, answer: answer, rule: rules[set], why: p[4] };
    });
    Q.topics.push({
      id: 't' + no, group: group, label: label,
      intro: rows.length + ' soal. Jawab di kolom komentar: A, B, atau C!',
      sets: ['Set 1: Kalimat positif', 'Set 2: Kalimat negatif', 'Set 3: Pertanyaan dan penanda waktu'],
      items: items,
      cta: {
        title: 'Sudah ketemu jawabannya? Sekarang pahami alasannya.',
        text: 'Materinya dibahas lengkap, dengan contoh, rumus berwarna, dan latihan, di course Pede Grammar, Topik ' + no + ': ' + label + '.',
        buttons: [['Mulai belajar ' + label, '#pelajaran-' + id + '-pelajari'], ['Lihat cara beli', '#beli']]
      }
    });
  }

  add('Present', 4, 'presentperfectcontinuous', 'Present Perfect Continuous', [
    S + '{{V|have / has been}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|haven't / hasn't been}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Have / Has}} + {{S|subjek}} + {{V|been}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'She ___ English for two hours.|has been studying|have been studying|is been studying|{{S|She}} memakai ==has been==, lalu kata kerja-ing.',
    'They ___ football since morning.|have been playing|has been playing|have playing|{{S|They}} memakai ==have been==. Been tidak boleh hilang.',
    'I have been ___ in the garden all day.|working|work|worked|Setelah ==have been==, kata kerja memakai ==ing==.',
    'My father ___ the car since 7 o\'clock.|has been washing|have been washing|has washing|{{S|My father}} sama dengan he: ==has been==.',
    'We have ___ waiting for an hour.|been|be|being|Rumusnya ==have + been== + kata kerja-ing.',
    'He ___ been sleeping well lately.|hasn\'t|haven\'t|isn\'t|{{S|He}} memakai ==hasn\'t been==.',
    'You ___ been listening to me.|haven\'t|hasn\'t|aren\'t|{{S|You}} memakai ==haven\'t been==.',
    'She hasn\'t been ___ since Monday.|working|work|works|Setelah been tetap ==ing==.',
    'The children haven\'t ___ playing long.|been|be|are|==Been== tetap ada dalam kalimat negatif.',
    'It ___ raining all week.|hasn\'t been|haven\'t been|not been|{{S|It}} memakai ==hasn\'t been==.',
    '___ she been crying?|Has|Have|Is|{{S|She}}: pertanyaan diawali ==Has==.',
    '___ they been studying all night?|Have|Has|Are|{{S|They}}: pertanyaan diawali ==Have==.',
    'How long have you ___ here?|been living|living|be living|How long + have + subjek + ==been + ing==.',
    'I have been cooking ___ two hours.|for|since|at|==For== untuk lamanya waktu.',
    'He has been reading ___ this morning.|since|for|in|==Since== untuk titik mulai.'
  ]);

  add('Past', 5, 'simplepast', 'Simple Past', [
    S + '{{V|kata kerja bentuk kedua (V2)}}',
    S + "{{V|didn't}} + {{V|kata kerja dasar (V1)}}",
    '{{V|Did}} + {{S|subjek}} + {{V|kata kerja dasar (V1)}}?'
  ], [
    'I ___ TV yesterday.|watched|watch|watching|==Yesterday== sudah lewat, jadi pakai V2: watched.',
    'She ___ an apple last night.|ate|eat|eats|V2 dari eat adalah ==ate==.',
    'He ___ a gift two days ago.|bought|buyed|buys|Buy tidak beraturan: V2-nya ==bought==.',
    'We ___ Grandma last week.|visited|visit|visiting|Kata kerja beraturan ditambah ==ed==.',
    'They ___ to Bandung in 2020.|went|goed|go|V2 dari go adalah ==went==.',
    'I didn\'t ___ the movie.|watch|watched|watches|Setelah ==didn\'t== kembali ke V1.',
    'She ___ come to class yesterday.|didn\'t|doesn\'t|wasn\'t|Negatif masa lampau memakai ==didn\'t==.',
    'They didn\'t ___ football.|play|played|playing|Setelah didn\'t pakai ==V1==.',
    'He didn\'t ___ breakfast this morning.|have|had|has|Setelah didn\'t pakai ==have==.',
    'We ___ see him last night.|didn\'t|don\'t|weren\'t|==Last night== memakai didn\'t.',
    '___ you sleep well last night?|Did|Do|Were|Pertanyaan masa lampau diawali ==Did==.',
    'Did she ___ the letter?|write|wrote|written|Setelah ==Did== pakai V1.',
    'Where did you ___ yesterday?|go|went|gone|Kata tanya + did + subjek + ==V1==.',
    'My uncle moved here three years ___.|ago|since|for|==Ago== berarti yang lalu.',
    'When I ___ a child, I liked milk.|was|am|were|{{S|I}} di masa lalu memakai ==was==.'
  ]);

  add('Past', 6, 'pastcontinuous', 'Past Continuous', [
    S + '{{V|was / were}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|wasn't / weren't}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Was / Were}} + {{S|subjek}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'I ___ dinner at 7 o\'clock yesterday.|was cooking|were cooking|am cooking|{{S|I}} memakai ==was== + ing.',
    'They ___ football this time yesterday.|were playing|was playing|are playing|{{S|They}} memakai ==were==.',
    'She was ___ a book yesterday afternoon.|reading|read|reads|Setelah was pakai ==ing==.',
    'We ___ when the phone rang.|were sleeping|was sleeping|are sleeping|{{S|We}} memakai ==were==.',
    'While he ___, I was cleaning.|was studying|were studying|study|{{S|He}} memakai ==was==.',
    'He ___ singing at that time.|wasn\'t|weren\'t|didn\'t|{{S|He}}: ==wasn\'t== + ing.',
    'You ___ listening when I called.|weren\'t|wasn\'t|don\'t|{{S|You}}: ==weren\'t== + ing.',
    'I wasn\'t ___ TV at 8 last night.|watching|watch|watched|Negatif tetap memakai ==ing==.',
    'The students ___ paying attention.|weren\'t|wasn\'t|isn\'t|{{S|The students}} jamak: ==weren\'t==.',
    'It ___ raining this morning.|wasn\'t|weren\'t|aren\'t|{{S|It}}: ==wasn\'t==.',
    '___ she singing a song?|Was|Were|Did|{{S|She}}: ==Was== di depan.',
    '___ they waiting for you?|Were|Was|Did|{{S|They}}: ==Were== di depan.',
    'What were you ___ at 9 last night?|doing|do|did|What + were + subjek + ==ing==.',
    'I was walking home ___ it started to rain.|when|while|during|==When== untuk kejadian singkat yang memotong.',
    'She was cooking ___ her brother was sleeping.|while|during|ago|==While== untuk dua kegiatan yang berlangsung bersamaan.'
  ]);

  add('Past', 7, 'pastperfect', 'Past Perfect', [
    S + '{{V|had}} + {{V|kata kerja bentuk ketiga (V3)}}',
    S + "{{V|hadn't}} + {{V|kata kerja bentuk ketiga (V3)}}",
    '{{V|Had}} + {{S|subjek}} + {{V|kata kerja bentuk ketiga (V3)}}?'
  ], [
    'She ___ dinner before the guests came.|had cooked|has cooked|had cook|Selesai sebelum kejadian lain: ==had + V3==.',
    'I had ___ my homework by 7 o\'clock.|done|did|do|V3 dari do adalah ==done==.',
    'They had ___ before we arrived.|left|leave|leaving|V3 dari leave adalah ==left==.',
    'We had ___ the room before the class started.|cleaned|clean|cleaning|Setelah had pakai ==V3==.',
    'He ___ eaten before he went to school.|had|has|was|Semua subjek memakai ==had==.',
    'I ___ finished when the bell rang.|hadn\'t|haven\'t|didn\'t|==Hadn\'t + V3==.',
    'She hadn\'t ___ before the class started.|eaten|ate|eat|V3 dari eat: ==eaten==.',
    'They hadn\'t ___ the movie before.|seen|saw|see|V3 dari see: ==seen==.',
    'He ___ studied before the test.|hadn\'t|doesn\'t|wasn\'t|Negatifnya ==hadn\'t + V3==.',
    'We hadn\'t ___ there before 2020.|been|was|be|V3 dari be: ==been==.',
    '___ she left before you arrived?|Had|Has|Did|Pertanyaan diawali ==Had==.',
    'Had they ___ the cookies before the guests came?|baked|bake|baking|Had + subjek + ==V3==.',
    'The train had gone ___ we reached the station.|before|since|for|==Before==: kereta pergi lebih dulu.',
    '___ the time we came, the film had started.|By|On|At|==By the time== berarti pada saat.',
    'After he ___ finished work, he went home.|had|has|have|==After + had + V3== untuk kejadian yang lebih dulu.'
  ]);

  add('Past', 8, 'pastperfectcontinuous', 'Past Perfect Continuous', [
    S + '{{V|had been}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|hadn't been}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Had}} + {{S|subjek}} + {{V|been}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'They ___ for two hours before 7 o\'clock.|had been playing|have been playing|had playing|==Had been + ing== sampai suatu titik di masa lalu.',
    'She had been ___ for an hour before the rain stopped.|waiting|wait|waited|Setelah had been pakai ==ing==.',
    'I had ___ studying before the bell rang.|been|be|was|Rumusnya ==had been==.',
    'He ___ been working there before he moved.|had|has|was|Semua subjek memakai ==had been==.',
    'We were tired because we had been ___ all day.|walking|walk|walked|Menekankan lamanya: ==had been walking==.',
    'They ___ been waiting for long.|hadn\'t|haven\'t|weren\'t|Negatif: ==hadn\'t been==.',
    'She hadn\'t been ___ before you called.|sleeping|slept|sleep|Tetap memakai ==ing==.',
    'I hadn\'t ___ reading long when he came.|been|be|being|==Been== tetap ada.',
    'He ___ practicing before the match.|hadn\'t been|hasn\'t been|didn\'t been|Yang benar ==hadn\'t been==.',
    'It hadn\'t been ___ before noon.|raining|rained|rains|Hadn\'t been + ==ing==.',
    '___ she been crying before that?|Had|Has|Was|Pertanyaan diawali ==Had==.',
    'Had they ___ waiting for an hour?|been|be|being|Had + subjek + ==been== + ing.',
    'How long had you been ___ before the bus came?|waiting|wait|waited|Setelah been pakai ==ing==.',
    'He had been running ___ 30 minutes before he stopped.|for|since|at|==For== untuk lamanya.',
    'She had been living there ___ 2015 until then.|since|for|during|==Since== untuk titik mulai.'
  ]);

  add('Future', 9, 'simplefuture', 'Simple Future', [
    S + '{{V|will}} + {{V|kata kerja dasar (V1)}}',
    S + "{{V|won't}} + {{V|kata kerja dasar (V1)}}",
    '{{V|Will}} + {{S|subjek}} + {{V|kata kerja dasar (V1)}}?'
  ], [
    'I ___ Grandma next Sunday.|will visit|visited|will visiting|==Will + V1== untuk hal yang akan dilakukan.',
    'She will ___ a gift next week.|buy|buys|bought|Setelah will pakai ==V1==.',
    'They ___ cookies tomorrow.|will bake|baked|will baked|==Tomorrow== memakai will + V1.',
    'He will ___ here soon.|be|is|been|Am, is, are menjadi ==be== setelah will.',
    'I promise I ___ you.|will help|helped|helping|Janji memakai ==will==.',
    'She ___ come tonight.|won\'t|isn\'t|doesn\'t|==Won\'t== = will not.',
    'We won\'t ___ late.|be|are|being|Setelah won\'t pakai ==be==.',
    'He won\'t ___ the secret.|tell|tells|told|Won\'t + ==V1==.',
    'I ___ forget your birthday.|won\'t|am not|wasn\'t|Janji tidak lupa: ==won\'t forget==.',
    'They won\'t ___ to school tomorrow.|go|goes|going|Won\'t + ==go==.',
    '___ you help me tomorrow?|Will|Are|Did|Pertanyaan diawali ==Will==.',
    'Will she ___ tonight?|come|comes|came|Will + subjek + ==V1==.',
    'When will you ___ home?|go|going|went|Kata tanya + will + subjek + ==V1==.',
    'I will call you ___.|tomorrow|yesterday|last night|Penanda waktu masa depan: ==tomorrow==.',
    'We will move ___ month.|next|last|ago|==Next month== berarti bulan depan.'
  ]);

  add('Future', 10, 'futurecontinuous', 'Future Continuous', [
    S + '{{V|will be}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|won't be}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Will}} + {{S|subjek}} + {{V|be}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'I ___ at 7 o\'clock tomorrow.|will be sleeping|will sleeping|was sleeping|Sedang berlangsung nanti: ==will be + ing==.',
    'We will be ___ a kite this time tomorrow.|flying|fly|flew|Setelah will be pakai ==ing==.',
    'She will ___ reading tomorrow afternoon.|be|is|been|Rumusnya ==will be==.',
    'They ___ be playing at 4 p.m. tomorrow.|will|are|were|Semua subjek memakai ==will be==.',
    'This time next week, he will be ___ in Bali.|swimming|swim|swam|==Will be swimming==.',
    'I ___ working at 9 tonight.|won\'t be|won\'t|am not be|Negatif: ==won\'t be + ing==.',
    'She won\'t be ___ when you arrive.|sleeping|sleep|slept|Won\'t be + ==ing==.',
    'They won\'t ___ waiting for us.|be|are|been|==Be== tetap ada.',
    'He ___ be driving at noon.|won\'t|isn\'t|doesn\'t|==Won\'t be==.',
    'We won\'t be ___ TV all day tomorrow.|watching|watch|watched|Tetap memakai ==ing==.',
    '___ you be using the laptop tonight?|Will|Are|Do|Pertanyaan diawali ==Will==.',
    'Will she ___ cooking at 6?|be|is|been|Will + subjek + ==be== + ing.',
    'What will you be ___ this time tomorrow?|doing|do|done|What + will + subjek + be + ==ing==.',
    'I will be studying ___ 8 o\'clock tomorrow.|at|since|ago|==At== untuk jam tertentu.',
    'This time ___ week, we will be traveling.|next|last|ago|Masa depan: ==next week==.'
  ]);

  add('Future', 11, 'futureperfect', 'Future Perfect', [
    S + '{{V|will have}} + {{V|kata kerja bentuk ketiga (V3)}}',
    S + "{{V|won't have}} + {{V|kata kerja bentuk ketiga (V3)}}",
    '{{V|Will}} + {{S|subjek}} + {{V|have}} + {{V|kata kerja bentuk ketiga (V3)}}?'
  ], [
    'I ___ my homework by 8 o\'clock.|will have finished|will finished|have will finished|Sudah selesai sebelum batas waktu: ==will have + V3==.',
    'She will have ___ dinner by then.|eaten|ate|eat|V3 dari eat: ==eaten==.',
    'They will have ___ the house by next month.|built|build|building|V3 dari build: ==built==.',
    'He will ___ left before you arrive.|have|has|had|Setelah will selalu ==have==.',
    'We will have ___ the letter by tomorrow.|written|wrote|write|V3 dari write: ==written==.',
    'I ___ finished by 5.|won\'t have|won\'t has|haven\'t will|Negatif: ==won\'t have + V3==.',
    'She won\'t have ___ by noon.|arrived|arrive|arriving|Won\'t have + ==V3==.',
    'They won\'t ___ done it by Friday.|have|has|had|==Have== setelah won\'t.',
    'He won\'t have ___ all the milk.|drunk|drank|drink|V3 dari drink: ==drunk==.',
    'We ___ have saved enough by June.|won\'t|aren\'t|haven\'t|==Won\'t have saved==.',
    '___ you have finished by tonight?|Will|Have|Do|Pertanyaan diawali ==Will==.',
    'Will she ___ gone by 7?|have|has|be|Will + subjek + ==have== + V3.',
    'Will they have ___ the work by then?|done|did|do|V3 dari do: ==done==.',
    'I will have read the book ___ next Sunday.|by|since|ago|==By== berarti sebelum atau pada batas waktu itu.',
    '___ the time you come, I will have cooked.|By|On|In|==By the time== = pada saat.'
  ]);

  add('Future', 12, 'futureperfectcontinuous', 'Future Perfect Continuous', [
    S + '{{V|will have been}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|won't have been}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Will}} + {{S|subjek}} + {{V|have been}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'By 8, I ___ for two hours.|will have been studying|will have studying|will been studying|==Will have been + ing== menghitung lamanya sampai titik di depan.',
    'She will have been ___ for a year by June.|working|work|worked|Pakai ==ing==.',
    'They will have ___ playing for an hour by then.|been|be|being|Rumusnya ==will have been==.',
    'He will ___ been driving all day by tonight.|have|has|had|Setelah will pakai ==have==.',
    'By next month, we will have been ___ here for five years.|living|live|lived|==Will have been living==.',
    'By noon, I ___ waiting long.|won\'t have been|won\'t has been|haven\'t will been|Negatif: ==won\'t have been==.',
    'She won\'t have been ___ for long by then.|sleeping|slept|sleep|Tetap ==ing==.',
    'They won\'t have ___ practicing for a week yet.|been|be|was|==Been== tetap ada.',
    'He won\'t ___ been teaching for a year by May.|have|has|be|Won\'t + ==have been==.',
    'We won\'t have been ___ for an hour when it ends.|walking|walk|walked|Won\'t have been + ==ing==.',
    '___ you have been waiting for two hours by 5?|Will|Have|Are|Pertanyaan diawali ==Will==.',
    'Will she have ___ cooking for long by then?|been|be|being|Will + subjek + ==have been==.',
    'How long will you have been ___ by December?|studying|study|studied|Setelah been pakai ==ing==.',
    'By 10, he will have been reading ___ three hours.|for|since|at|==For== untuk lamanya.',
    '___ next year, I will have been working here for ten years.|By|Since|Ago|==By next year== = pada tahun depan.'
  ]);

  add('Past Future', 13, 'simplepastfuture', 'Simple Past Future', [
    S + '{{V|would}} + {{V|kata kerja dasar (V1)}}',
    S + "{{V|wouldn't}} + {{V|kata kerja dasar (V1)}}",
    '{{V|Would}} + {{S|subjek}} + {{V|kata kerja dasar (V1)}}?'
  ], [
    'He said he ___ me the next day.|would call|will calls|would called|Rencana dilihat dari masa lalu: ==would + V1==.',
    'She promised she would ___ early.|come|came|comes|Setelah would pakai ==V1==.',
    'I thought they would ___ the game.|win|won|winning|Would + ==V1==.',
    'We knew it would ___ difficult.|be|is|been|Setelah would pakai ==be==.',
    'My mother said she ___ cook rice.|would|will be|did would|Semua subjek memakai ==would==.',
    'He said he ___ be late.|wouldn\'t|didn\'t|wasn\'t|==Wouldn\'t== = would not.',
    'She promised she wouldn\'t ___.|cry|cried|crying|Wouldn\'t + ==V1==.',
    'I knew they wouldn\'t ___ us.|help|helped|helps|Wouldn\'t + ==help==.',
    'We said we wouldn\'t ___ the secret.|tell|told|telling|Tetap ==V1==.',
    'He ___ go without his bag.|wouldn\'t|weren\'t|hasn\'t|==Wouldn\'t go==.',
    '___ you join us the next day?|Would|Were|Have|Pertanyaan diawali ==Would==.',
    'Would she ___ the invitation?|accept|accepted|accepts|Would + subjek + ==V1==.',
    'Did he say when he would ___?|arrive|arrived|arriving|Would + ==V1==.',
    'She told me she would call the ___ day.|next|last|ago|==The next day== = keesokan harinya, dilihat dari masa lalu.',
    'Yesterday he said he would visit us the ___ week.|following|previous|last|==The following week== = minggu berikutnya.'
  ]);

  add('Past Future', 14, 'pastfuturecontinuous', 'Past Future Continuous', [
    S + '{{V|would be}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|wouldn't be}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Would}} + {{S|subjek}} + {{V|be}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'He said he ___ at 7 the next day.|would be working|would working|will been working|==Would be + ing==.',
    'She said she would be ___ at that hour.|sleeping|sleep|slept|Setelah would be pakai ==ing==.',
    'I thought they would ___ waiting for us.|be|are|been|Rumusnya ==would be==.',
    'We ___ be traveling at that time the following week.|would|are|did|Semua subjek memakai ==would be==.',
    'My father said he would be ___ home that afternoon.|driving|drive|drove|==Would be driving==.',
    'She said she ___ using the laptop that night.|wouldn\'t be|wouldn\'t|didn\'t be|Negatif: ==wouldn\'t be + ing==.',
    'He wouldn\'t be ___ at that hour.|studying|study|studied|Tetap ==ing==.',
    'They said they wouldn\'t ___ playing the next morning.|be|were|been|==Be== tetap ada.',
    'I knew I ___ be sleeping at 9.|wouldn\'t|wasn\'t|hadn\'t|==Wouldn\'t be==.',
    'We wouldn\'t be ___ at the office that day.|working|work|worked|Wouldn\'t be + ==ing==.',
    '___ you be cooking at 6 the next day?|Would|Were|Did|Pertanyaan diawali ==Would==.',
    'Would she ___ waiting at the station?|be|is|been|Would + subjek + ==be== + ing.',
    'What did he say he would be ___?|doing|do|done|Would be + ==ing==.',
    'She said she would be flying at that time the ___ day.|next|last|ago|==The next day== dilihat dari masa lalu.',
    'He said that ___ 8 the next night he would be studying.|at|since|for|==At== untuk jam tertentu.'
  ]);

  add('Past Future', 15, 'pastfutureperfect', 'Past Future Perfect', [
    S + '{{V|would have}} + {{V|kata kerja bentuk ketiga (V3)}}',
    S + "{{V|wouldn't have}} + {{V|kata kerja bentuk ketiga (V3)}}",
    '{{V|Would}} + {{S|subjek}} + {{V|have}} + {{V|kata kerja bentuk ketiga (V3)}}?'
  ], [
    'I ___ you if I had known.|would have helped|would have help|will had helped|Hal yang seharusnya terjadi: ==would have + V3==.',
    'She would have ___ if you had invited her.|come|came|comes|V3 dari come: ==come==.',
    'They would have ___ the game if they had practiced.|won|win|winning|V3 dari win: ==won==.',
    'He would ___ passed if he had studied.|have|has|had|Setelah would selalu ==have==.',
    'We would have ___ the movie if we had had time.|seen|saw|see|V3 dari see: ==seen==.',
    'I ___ gone if I had known it would rain.|wouldn\'t have|wouldn\'t has|didn\'t have|Negatif: ==wouldn\'t have + V3==.',
    'She wouldn\'t have ___ if you had told the truth.|cried|cry|crying|Wouldn\'t have + ==V3==.',
    'They wouldn\'t ___ been late if they had left early.|have|has|had|==Have== setelah wouldn\'t.',
    'He wouldn\'t have ___ it without your help.|done|did|do|V3 dari do: ==done==.',
    'We ___ have missed the bus if we had run.|wouldn\'t|weren\'t|hadn\'t|==Wouldn\'t have missed==.',
    '___ you have joined if I had asked?|Would|Have|Did|Pertanyaan diawali ==Would==.',
    'Would she have ___ the job?|taken|took|take|V3 dari take: ==taken==.',
    'What would you have ___ in that situation?|done|did|doing|Would + subjek + have + ==V3==.',
    'I would have called you if I ___ had your number.|had|would|have|Bagian ==if== memakai had + V3.',
    'If he ___ woken up early, he would have caught the train.|had|has|would have|Syarat di masa lalu: ==if + had + V3==.'
  ]);

  add('Past Future', 16, 'pastfutureperfectcontinuous', 'Past Future Perfect Continuous', [
    S + '{{V|would have been}} + {{V|kata kerja}} + {{e|ing}}',
    S + "{{V|wouldn't have been}} + {{V|kata kerja}} + {{e|ing}}",
    '{{V|Would}} + {{S|subjek}} + {{V|have been}} + {{V|kata kerja}} + {{e|ing}}?'
  ], [
    'By last June, she ___ there for a year if she had stayed.|would have been working|would have working|would been working|==Would have been + ing==.',
    'I would have been ___ for two hours if you had not come.|waiting|wait|waited|Pakai ==ing==.',
    'They would have ___ playing all day if it had not rained.|been|be|being|Rumusnya ==would have been==.',
    'He would ___ been living in Jakarta for ten years by then.|have|has|had|Setelah would pakai ==have==.',
    'We would have been ___ together if the class had continued.|studying|study|studied|==Would have been studying==.',
    'She ___ waiting that long if you had called.|wouldn\'t have been|wouldn\'t has been|didn\'t have been|Negatif: ==wouldn\'t have been==.',
    'I wouldn\'t have been ___ if I had known.|sleeping|slept|sleep|Tetap ==ing==.',
    'They wouldn\'t have ___ walking if they had had a car.|been|be|were|==Been== tetap ada.',
    'He wouldn\'t ___ been working so late with your help.|have|has|be|Wouldn\'t + ==have been==.',
    'We wouldn\'t have been ___ for the bus if we had left early.|waiting|waited|wait|Wouldn\'t have been + ==ing==.',
    '___ you have been studying if there had been no holiday?|Would|Have|Were|Pertanyaan diawali ==Would==.',
    'Would she have ___ teaching there by now?|been|be|being|Would + subjek + ==have been==.',
    'How long would he have been ___ by last year?|playing|play|played|Setelah been pakai ==ing==.',
    'By then, I would have been reading ___ three hours.|for|since|at|==For== untuk lamanya.',
    'If they had not stopped, they would have been running ___ morning.|since|for|during|==Since== untuk titik mulai.'
  ]);
})();
