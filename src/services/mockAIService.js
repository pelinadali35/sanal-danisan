/**
 * Demo Yapay Zekâ Simülasyon Motoru (mockAIService.js)
 * Gerçek API anahtarı olmadan danışan profillerine ve öğrencinin yazdığı mesajlara göre
 * dinamik yanıtlar ve 6 başlıklı demo değerlendirme raporu üretir.
 */

const EMPATHY_KEYWORDS = [
  'anlıyorum',
  'hissed',
  'zor',
  'ağır',
  'yorucu',
  'yalnız',
  'kaygı',
  'endişe',
  'kork',
  'öfke',
  'sinir',
  'kızgın',
  'üzgün',
  'kırgın',
  'boşluk',
  'gibi geliyor',
  'gibi görünüyor',
  'duyuyorum',
  'anlaşılır',
  'doğal',
  'güvende',
  'acele',
  'dinliyorum',
  'saygı',
  'değerli',
];

const OPEN_QUESTION_KEYWORDS = [
  'nasıl',
  'neler',
  'hangi',
  'ne zaman',
  'anlatır mısın',
  'paylaşır mısın',
  'paylaşmak ister misin',
  'bahseder misin',
  'ne hissettir',
  'ne düşün',
  'neden böyle his',
  'ne oluyor',
];

const DIRECTIVE_OR_MINIMIZING_KEYWORDS = [
  'abartma',
  'takma',
  'boşver',
  'saçma',
  'yapmalısın',
  'etmelisin',
  'zorundasın',
  'sakin ol',
  'pozitif düşün',
  'herkes böyle',
  'büyütme',
  'unutursun',
  'yanlış düşünüyorsun',
  'geçer gider',
];

const TOPIC_KEYWORDS = {
  sleep: ['uyku', 'uyuyam', 'gece', 'sabah', 'yorgun'],
  examOrWork: ['sınav', 'ders', 'okul', 'mezun', 'iş', 'tez', 'gelecek', 'başar'],
  familyOrSocial: ['aile', 'arkadaş', 'yurt', 'insan', 'çevre', 'yalnız', 'ortam'],
  trustOrTherapy: ['güven', 'süreç', 'görüşme', 'danışman', 'klişe', 'işe yara', 'yardım'],
};

function analyzeCounselorText(rawText) {
  const text = (rawText || '').toLowerCase().trim();
  const wordCount = text ? text.split(/\s+/).length : 0;

  const hasEmpathy = EMPATHY_KEYWORDS.some((kw) => text.includes(kw));
  const hasOpenQuestion =
    text.includes('?') || OPEN_QUESTION_KEYWORDS.some((kw) => text.includes(kw));
  const hasDirective = DIRECTIVE_OR_MINIMIZING_KEYWORDS.some((kw) => text.includes(kw));
  const isTooShort = wordCount < 4;
  const isWellBalanced = wordCount >= 8 && (hasEmpathy || hasOpenQuestion) && !hasDirective;

  let detectedTopic = 'general';
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => text.includes(w))) {
      detectedTopic = topic;
      break;
    }
  }

  let trustDelta = 2;
  if (hasEmpathy) trustDelta += 8;
  if (hasOpenQuestion) trustDelta += 5;
  if (isWellBalanced) trustDelta += 3;
  if (hasDirective) trustDelta -= 13;
  if (isTooShort) trustDelta -= 4;

  return {
    hasEmpathy,
    hasOpenQuestion,
    hasDirective,
    isTooShort,
    isWellBalanced,
    detectedTopic,
    wordCount,
    trustDelta,
  };
}

function pickUnused(candidates, usedTexts) {
  const unused = candidates.find((item) => !usedTexts.has(item.text));
  return unused || candidates[usedTexts.size % candidates.length];
}

function buildProfileResponse({ client, analysis, updatedTrust, history }) {
  const usedTexts = new Set(
    history.filter((m) => m.sender === 'client').map((m) => m.text),
  );

  // 1) Yönlendirici / küçültücü dil tepkisi (karaktere özgü)
  if (analysis.hasDirective) {
    const directiveMap = {
      kaygili: [
        {
          text: 'Keşke "takma kafana" demekle geçseydi... Öyle söylenince sanki yaşadıklarımı abartıyormuşum gibi hissediyorum ve kalbim daha hızlı atmaya başlıyor.',
          emotion: 'Kaygısı Artmış',
        },
        {
          text: 'Herkes bana sakin olmamı söylüyor ama bunun nasıl yapılacağını bilsem zaten burada olmazdım. Şu an anlaşılmadığımı hissettim.',
          emotion: 'Gergin',
        },
      ],
      ofkeli: [
        {
          text: 'Bakın tam da bundan bahsediyordum! Bana "sakin ol" deyip akıl vermeyin. Beni dinlemeyecekseniz burada boşuna oturmayalım.',
          emotion: 'Öfkeli & Tepkili',
        },
        {
          text: 'Herkes bana ne yapmam gerektiğini söylüyor zaten. Siz de aynı yerden konuşunca sinirim daha da tepeme çıkıyor.',
          emotion: 'Sert & Savunmacı',
        },
      ],
      uzgun: [
        {
          text: 'Herkes "pozitif ol, geçer" diyor... Ama bu cümleler içimdeki ağırlığı azaltmıyor, aksine kendimi daha yalnız hissediyorum.',
          emotion: 'Kırgın',
        },
        {
          text: 'İyi olmayı ben de istiyorum ama şu an elimden gelmiyor. Böyle söylenince daha da güçsüz hissediyorum.',
          emotion: 'Çökkün',
        },
      ],
      icekapanik: [
        {
          text: 'Tamam... Haklısınız galiba. Ben daha fazla anlatmasam daha iyi olur.',
          emotion: 'Geri Çekilmiş',
        },
        {
          text: 'Şey... Peki, dediğiniz gibi yapmaya çalışırım.',
          emotion: 'Kapanmış',
        },
      ],
      direncli: [
        {
          text: 'Gördünüz mü? Tahmin ettiğim gibi standart tavsiyeler başladı. Bu yaklaşım bende kesinlikle işe yaramıyor.',
          emotion: 'Yüksek Direnç',
        },
        {
          text: 'Bana ders verir gibi konuşulmasından hiç hoşlanmam. Somut bir şey konuşmayacaksak vakit kaybetmeyelim.',
          emotion: 'Kuşkucu',
        },
      ],
    };

    const picked = pickUnused(directiveMap[client.type] || directiveMap.kaygili, usedTexts);
    return {
      text: picked.text,
      emotionTag: picked.emotion,
      updatedTrustLevel: updatedTrust,
    };
  }

  // 2) Kısa / yüzeysel danışman mesajına tepki
  if (analysis.isTooShort && updatedTrust < 65) {
    const shortMap = {
      kaygili: [
        {
          text: 'Şey... Kısa cevap verince aklımdan "acaba anlattıklarım önemsiz mi" diye geçiyor. Biraz daha yönlendirmenize ihtiyacım var galiba.',
          emotion: 'Tereddütlü',
        },
      ],
      ofkeli: [
        {
          text: 'Bu kadar mı? Gerçekten dinliyor musunuz yoksa sıradan geçiştiriyor musunuz?',
          emotion: 'Sabırsız',
        },
      ],
      uzgun: [
        {
          text: 'Bilmem... Ben de ne diyeceğimi bilemiyorum zaten.',
          emotion: 'Düşük Enerjili',
        },
      ],
      icekapanik: [
        {
          text: 'Yani... öyle işte.',
          emotion: 'Çekingen',
        },
        {
          text: 'Bilmiyorum ki, pek bir şey yok.',
          emotion: 'Sessiz',
        },
      ],
      direncli: [
        {
          text: 'Çok kısa geçiyorsunuz. Bu görüşmeyi gerçekten ciddiye alıyor musunuz?',
          emotion: 'Sorgulayıcı',
        },
      ],
    };
    const picked = pickUnused(shortMap[client.type] || shortMap.kaygili, usedTexts);
    return {
      text: picked.text,
      emotionTag: picked.emotion,
      updatedTrustLevel: updatedTrust,
    };
  }

  // 3) Konu ve empati/güven düzeyine göre karaktere özel zengin yanıtlar
  const pools = {
    kaygili: {
      sleep: [
        {
          text: 'Gece başımı yastığa koyduğum an ertesi günün bütün olası felaketleri sıraya diziliyor. Kalbim hızlanıyor ve sabaha kadar dönüp duruyorum.',
          emotion: 'Endişeli',
        },
      ],
      examOrWork: [
        {
          text: 'Ders çalışmaya oturduğumda bile "yetişmeyecek" düşüncesi boğazımı düğümlüyor. Sanki tek bir düşük not bütün hayatımı mahvedecekmiş gibi geliyor.',
          emotion: 'Kaygılı',
        },
      ],
      familyOrSocial: [
        {
          text: 'Ailem bana çok güveniyor ve fedakârlık yapıyor. Onları hayal kırıklığına uğratma ihtimali beni en çok korkutan şey.',
          emotion: 'Baskı Altında',
        },
      ],
      generalHighTrust: [
        {
          text: 'Bunu sakin bir şekilde duymanız nefesimi biraz rahatlattı... Aslında sürekli her şeyi kontrol etmeye çalışırken çok tükendiğimi fark ediyorum.',
          emotion: 'Biraz Rahatlamış',
        },
        {
          text: 'İlk kez birine "ya başaramazsam" korkumu saklamadan söylüyorum. Bu düşüncenin sadece bir ihtimal olduğunu duymak bile iyi geldi.',
          emotion: 'Güvende Hisseden',
        },
      ],
      generalMid: [
        {
          text: 'Kafamın içinde sürekli "ya şöyle olursa" senaryoları dönüyor. Peki sizce bu kadar kaygılanmam normal mi, nasıl durduracağım bunu?',
          emotion: 'Huzursuz',
        },
        {
          text: 'Bazen ellerim titriyor ve odaklanamıyorum. Kontrolü kaybetmekten çok korkuyorum.',
          emotion: 'Tedirgin',
        },
      ],
    },
    ofkeli: {
      examOrWork: [
        {
          text: 'İşte gecemi gündüzüme katıp çalışıyorum ama en ufak aksilikte fatura bana kesiliyor. Üstüne bir de "üslubun sert" denince çileden çıkıyorum!',
          emotion: 'Öfkeli',
        },
      ],
      familyOrSocial: [
        {
          text: 'Evde de aynı şey... Kimse beni dinlemeden yargılıyor. Sadece haklı olduğumu değil, ne kadar yorulduğumu görsünler istiyorum.',
          emotion: 'Kırgın & Gergin',
        },
      ],
      trustOrTherapy: [
        {
          text: 'En azından hemen savunmaya geçip bana ders vermemeniz iyi. Genelde herkes ilk cümlemden sonra beni susturmaya çalışır.',
          emotion: 'Temkinli',
        },
      ],
      generalHighTrust: [
        {
          text: 'Aslında kimseye zarar vermek istemiyorum... Sadece sesimi yükseltmezsem kimsenin beni ciddiye almayacağını hissediyorum. Bu da beni çok yoruyor.',
          emotion: 'Açılmaya Başlayan',
        },
        {
          text: 'Belki de öfkemin altında kendimi çok yalnız ve değersiz hissetmem yatıyor. Bunu ilk kez böyle düşünüyorum.',
          emotion: 'Düşünceli',
        },
      ],
      generalMid: [
        {
          text: 'Bana haksızlık yapıldığında içimde bir şey patlıyor. Siz yerimde olsanız ne yapardınız gerçekten?',
          emotion: 'Savunmacı',
        },
        {
          text: 'İnsanların beni "sorunlu" diye etiketlemesinden bıktım artık.',
          emotion: 'Gergin',
        },
      ],
    },
    uzgun: {
      sleep: [
        {
          text: 'Gece uyuyabilsem bile sabah aynı ağırlıkla uyanıyorum. Hiçbir şey yapmak için içimde güç bulamıyorum.',
          emotion: 'Bitkin',
        },
      ],
      familyOrSocial: [
        {
          text: 'Çevremdeki insanlar "biraz dışarı çık" diyor ama kalabalığın içinde kendimi daha da kopuk ve yalnız hissediyorum.',
          emotion: 'Yalnız',
        },
      ],
      generalHighTrust: [
        {
          text: 'Beni düzeltmeye çalışmadan sadece dinlemeniz gözlerimi doldurdu... Uzun zamandır kendimi bu kadar anlaşılmış hissetmemiştim.',
          emotion: 'Duygusal & Açık',
        },
        {
          text: 'Belki de yas tutmaya kendime hiç izin vermedim. Hep "güçlü durmalıyım" diye kendimi zorladım.',
          emotion: 'Kırılgan ama Güvenli',
        },
      ],
      generalMid: [
        {
          text: 'Eskiden sevdiğim müzikler, buluşmalar... Hiçbiri artık eskisi gibi hissettirmiyor. İçimde tarifsiz bir boşluk var.',
          emotion: 'Hüzünlü',
        },
        {
          text: 'Anlatınca da bir şey değişecek mi bilmiyorum ama yine de deniyorum.',
          emotion: 'İsteksiz & Üzgün',
        },
      ],
    },
    icekapanik: {
      familyOrSocial: [
        {
          text: 'Şey... Yurtta herkes birbiriyle hemen kaynaştı. Ben ortak alana indiğimde bile "acaba yanlarına oturmamdan rahatsız olurlar mı" diye odama dönüyorum.',
          emotion: 'Çekingen ama Açılıyor',
        },
      ],
      examOrWork: [
        {
          text: 'Derste söz almak istediğimde kalbim küt küt atıyor, yanlış bir şey söylerim diye susuyorum. Sonra kendime kızıyorum.',
          emotion: 'Tereddütlü',
        },
      ],
      generalHighTrust: [
        {
          text: 'Bana baskı yapmadan zaman tanımanız biraz rahatlattı... Konuşmak benim için zor ama burada kendimi daha az yargılanmış hissediyorum.',
          emotion: 'Güven Kuran',
        },
        {
          text: 'Aslında yalnız kalmak istemiyorum sadece reddedilmekten çok çekiniyorum.',
          emotion: 'Samimi',
        },
      ],
      generalMid: [
        {
          text: 'Yani... pek arkadaşım yok burada. Genelde kulaklık takıp kendi halimde duruyorum.',
          emotion: 'Mesafeli',
        },
        {
          text: 'Bilmem, böyle konuşmaya pek alışık değilim.',
          emotion: 'Çekingen',
        },
      ],
    },
    direncli: {
      trustOrTherapy: [
        {
          text: 'Klişe sorularla gelmemeniz dikkatimi çekti. Genelde ilk dakikadan "duygularınıza odaklanalım" kalıbı duyulur. Tamam, dinliyorum; sizce neyi farklı yapabiliriz?',
          emotion: 'İş Birliğine Yakın',
        },
      ],
      examOrWork: [
        {
          text: 'Tez sürecinde aylardır tıkandım ama "yardım alıyor" durumuna düşmek bana zayıflık gibi geliyor. Kontrolü elimde tutmaya çalışıyorum.',
          emotion: 'Temkinli',
        },
      ],
      generalHighTrust: [
        {
          text: 'Dürüst olmak gerekirse en başından duvar örmemin sebebi, yine anlaşılmadan etiketlenmek istemememdi. Şu an kendimi biraz daha rahat hissediyorum.',
          emotion: 'Direnci Azalmış',
        },
        {
          text: 'Belki de mesele psikolojinin işe yaramaması değil, benim kimseye zayıf yanımı göstermek istememem.',
          emotion: 'Farkındalıklı',
        },
      ],
      generalMid: [
        {
          text: 'İyi hoş konuşuyorsunuz ama bunların gerçek hayatımdaki somut sorunumu nasıl çözeceğini hâlâ görmedim.',
          emotion: 'Kuşkucu',
        },
        {
          text: 'Ben kendi sorunlarımı kendim çözmeye alışığım, buraya da biraz mecburiyetten geldim.',
          emotion: 'Dirençli',
        },
      ],
    },
  };

  const clientPool = pools[client.type] || pools.kaygili;
  let candidateList = null;

  if (analysis.detectedTopic !== 'general' && clientPool[analysis.detectedTopic]) {
    candidateList = clientPool[analysis.detectedTopic];
  } else if (updatedTrust >= 65 && (analysis.hasEmpathy || analysis.isWellBalanced)) {
    candidateList = clientPool.generalHighTrust;
  } else {
    candidateList = clientPool.generalMid;
  }

  // Eğer seçilen havuzdaki tüm cevaplar kullanılmışsa genel havuza geç
  const allCandidates = [...candidateList, ...clientPool.generalHighTrust, ...clientPool.generalMid];
  const picked = pickUnused(allCandidates, usedTexts);

  return {
    text: picked.text,
    emotionTag: picked.emotion,
    updatedTrustLevel: updatedTrust,
  };
}

export const mockAIService = {
  async generateClientReply({ client, history, counselorMessage, currentTrustLevel }) {
    // Gerçekçi yazma gecikmesi
    await new Promise((resolve) => setTimeout(resolve, 650));

    const analysis = analyzeCounselorText(counselorMessage);
    const updatedTrust = Math.min(100, Math.max(10, currentTrustLevel + analysis.trustDelta));

    return buildProfileResponse({
      client,
      analysis,
      updatedTrust,
      history,
    });
  },

  async evaluateSession({ client, history, student, durationSeconds, finalTrustLevel }) {
    await new Promise((resolve) => setTimeout(resolve, 450));

    const counselorMessages = history.filter((m) => m.sender === 'counselor');
    const turnCount = counselorMessages.length;
    const safeTurns = turnCount || 1;

    let empathyCount = 0;
    let openQuestionCount = 0;
    let directiveCount = 0;
    let shortCount = 0;
    let totalWords = 0;

    for (const msg of counselorMessages) {
      const a = analyzeCounselorText(msg.text);
      if (a.hasEmpathy) empathyCount++;
      if (a.hasOpenQuestion) openQuestionCount++;
      if (a.hasDirective) directiveCount++;
      if (a.isTooShort) shortCount++;
      totalWords += a.wordCount;
    }

    const avgWords = totalWords / safeTurns;
    const clamp = (val) => Math.min(98, Math.max(32, Math.round(val)));

    const empathyScore = clamp(
      52 + (empathyCount / safeTurns) * 38 - (directiveCount / safeTurns) * 18 + (turnCount >= 3 ? 6 : 0),
    );
    const activeListeningScore = clamp(
      54 + (empathyCount / safeTurns) * 28 + (finalTrustLevel - 45) * 0.35 - shortCount * 4,
    );
    const openQuestionScore = clamp(
      48 + (openQuestionCount / safeTurns) * 42 - shortCount * 3,
    );
    const emotionUnderstandingScore = clamp(
      52 + (empathyCount / safeTurns) * 32 + (avgWords >= 8 ? 8 : 0) - directiveCount * 8,
    );
    const communicationScore = clamp(
      68 - (directiveCount / safeTurns) * 32 + (avgWords >= 7 ? 10 : -5) + (turnCount >= 4 ? 6 : 0),
    );
    const sessionManagementScore = clamp(
      50 + finalTrustLevel * 0.42 + (turnCount >= 4 ? 8 : 0) - directiveCount * 6,
    );

    const competencies = [
      {
        key: 'empathy',
        title: 'Empati becerisi',
        score: empathyScore,
        comment:
          empathyCount >= 2
            ? `${client.roleTitle} profilinin yaşadığı duyguyu yargılamadan fark eden ifadeler kullandınız.`
            : 'Danışanın duygusal yükünü kendi cümlelerinizle daha sık yansıtmanız empatik bağı güçlendirecektir.',
      },
      {
        key: 'listening',
        title: 'Aktif dinleme',
        score: activeListeningScore,
        comment:
          finalTrustLevel >= 62
            ? 'Takip cümleleriniz danışanın söylediklerini dikkatle izlediğinizi hissettirdi.'
            : 'Danışanın verdiği ipuçlarını yakalayıp kısa özetlemelerle geri yansıtabilirsiniz.',
      },
      {
        key: 'openQuestions',
        title: 'Açık uçlu soru kullanımı',
        score: openQuestionScore,
        comment:
          openQuestionCount >= 2
            ? '"Nasıl / neler" odaklı sorularla danışanın kendini keşfetmesine alan açtınız.'
            : 'Evet-hayır yanıtlı sorular yerine deneyimi genişleten açık uçlu sorulara ağırlık verin.',
      },
      {
        key: 'emotions',
        title: 'Duyguları anlama',
        score: emotionUnderstandingScore,
        comment:
          empathyCount >= 1
            ? 'Yüzeydeki olayların arkasındaki temel duyguya temas etme çabası gözlendi.'
            : 'Olay anlatımından ziyade danışanın o anda hissettiği duyguyu isimlendirmeye odaklanın.',
      },
      {
        key: 'communication',
        title: 'İletişim becerisi',
        score: communicationScore,
        comment:
          directiveCount === 0
            ? 'Sakin, saygılı ve erken tavsiye vermekten kaçınan bir iletişim dili kullandınız.'
            : 'Bazı mesajlarda yönlendirici veya duyguyu küçültücü kalıplar tespit edildi; daha nötr ve kabul edici bir dil tercih edin.',
      },
      {
        key: 'management',
        title: 'Görüşme yönetimi',
        score: sessionManagementScore,
        comment:
          turnCount >= 4
            ? 'Görüşmenin temposunu koruyarak terapötik güveni sürdürülebilir biçimde yönettiniz.'
            : 'Daha derinleşen bir görüşme akışı için oturumu en az 4-6 karşılıklı tur üzerinden sürdürmeniz önerilir.',
      },
    ];

    const overallScore = Math.round(
      competencies.reduce((acc, item) => acc + item.score, 0) / competencies.length,
    );

    const strengths = [];
    if (empathyCount > 0) {
      strengths.push(
        `Danışanın duygusal deneyimini doğrulayan empatik ifadeler kullandınız (${empathyCount} mesaj).`,
      );
    }
    if (openQuestionCount > 0) {
      strengths.push(
        'Açık uçlu sorularla danışanın düşünce ve duygularını detaylandırmasını desteklediniz.',
      );
    }
    if (directiveCount === 0) {
      strengths.push(
        'Erken akıl verme veya danışanın duygusunu geçiştirme hatasına düşmediniz.',
      );
    }
    if (strengths.length === 0) {
      strengths.push(
        'Görüşmeyi başlatıp danışanla temel iletişim kanalını sürdürme çabası gösterdiniz.',
      );
    }

    const improvements = [];
    if (empathyCount < 2) {
      improvements.push(
        'Görüşme boyunca daha sık duygu yansıtması ("... hissetmen çok anlaşılır") ekleyin.',
      );
    }
    if (openQuestionCount < 2) {
      improvements.push(
        '"O anda aklından neler geçiyordu?" gibi açık uçlu keşif sorularını artırın.',
      );
    }
    if (directiveCount > 0) {
      improvements.push(
        '"Yapmalısın / takma / sakin ol" gibi yönlendirici ifadeler yerine danışanın kendi içgörüsüne alan açın.',
      );
    }
    if (turnCount < 4) {
      improvements.push(
        'Pratik derinliğini artırmak için görüşmeleri en az 5-6 tur sürdürmeyi hedefleyin.',
      );
    }
    if (improvements.length === 0) {
      improvements.push(
        'Görüşmenin sonunda konuşulan ana temaları 1-2 cümlelik özetle toparlayarak oturumu güçlendirebilirsiniz.',
      );
    }

    const suggestions = [
      `${client.roleTitle} (${client.name}) profiliyle bir sonraki denemede önce duyguyu yansıtıp ardından tek bir açık uçlu soru sorma tekniğini uygulayın.`,
      'Danışanın savunmaya geçtiği anlarda içerik tartışmasına girmek yerine o anki ilişkiyi ("Şu an anlaşılmadığını hissettiğini fark ediyorum") konuşmayı deneyin.',
      'Farklı zorluk seviyelerindeki diğer danışan profilleriyle pratik yaparak puanlarınızı karşılaştırın.',
    ];

    const summary = `${student?.fullName || 'Öğrenci'} tarafından ${client.name} (${client.roleTitle}) ile ${turnCount} turluk demo görüşme gerçekleştirildi. Görüşme sonunda tahmini terapötik güven göstergesi %${finalTrustLevel} seviyesine ulaştı. Bu sonuçlar otomatik demo algoritmasıyla üretilmiş olup eğitim amaçlı ön geri bildirim sunar.`;

    return {
      id: `rapor_${Date.now()}`,
      createdAt: new Date().toISOString(),
      durationSeconds,
      clientId: client.id,
      clientName: client.name,
      clientRoleTitle: client.roleTitle,
      clientDifficulty: client.difficulty,
      counselorTurnCount: turnCount,
      finalTrustLevel,
      overallScore,
      competencies,
      strengths,
      improvements,
      suggestions,
      summary,
      transcript: history,
      isDemoAlgorithm: true,
    };
  },
};
