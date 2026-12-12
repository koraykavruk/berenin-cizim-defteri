/* Beren'in Çizim Defteri — sabit cümleler ve ses dosyası anahtarları
   Bu dosya hem uygulama hem de tools/build-audio.mjs tarafından kullanılır. */
const PHRASES = {
  introEnd: 'İşte bugün çizeceğimiz resim. Seninki biraz farklı olabilir, işte bu onu senin resmin yapar! Ekranda mı çizmek istersin, defterine mi? Aşağıdan birini seç!',
  finalScreen: 'Harika! Resmin bitti! Şimdi istediğin renkleri seç. Kova ile bir yere dokunursan orayı boyar, kalemle de istediğin gibi boyayabilirsin.',
  finalPaper: 'Harika! Defterindeki resmin bitti! İstersen boya kalemlerinle boyayabilirsin. Bitince Bitir düğmesine bas, resminin fotoğrafını çekelim.',
  hintScreen: 'Yeşil noktadan başla, okların yönünde çiz.',
  hintPaper: 'Kalemini yeşil noktaya koy ve okları takip ederek deftere çiz.',
  paperStart: 'Kurşun kalemle hafif bastırarak çiz, yanlış olursa silebilirsin.',
  paperSize: 'Bu ilk şekli kocaman çiz, avucun kadar büyük olsun ki her şey sığsın.',
  celeScreen: 'Aferin sana! Sonuna kadar dikkatle çizdin. Resmin tam senin gibi, çok özel! İstersen galerine kaydedebilirsin.',
  celePaper: 'Aferin sana! Sonuna kadar dikkatle çizdin. Resmin tam senin gibi, çok özel! Defterindeki resminin fotoğrafını çekip galerine ekleyebilirsin.',
  // Birkaç adımda bir: sonucu değil çabayı öven cümleler
  praise: ['Çok dikkatli çiziyorsun!', 'Hiç acele etmeden çiziyorsun, süper!', 'Harika gidiyorsun, devam!', 'Çizgilerin gittikçe güzelleşiyor!'],
};

// Metni cümlelere böler (konuşma ve vurgulama cümle cümle yapılır)
function splitSentences(t) {
  return (t || '').split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
}

// Cümle -> ses dosyası adı (UTF-8 üzerinde FNV-1a 32 bit)
function audioKey(text) {
  const bytes = new TextEncoder().encode(text.trim());
  let h = 0x811c9dc5;
  for (const b of bytes) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// Uygulamanın seslendirebileceği bütün cümleler
function allSentences(lessons) {
  const set = new Set();
  const add = (t) => splitSentences(t).forEach((s) => set.add(s));
  lessons.forEach((L) => { add(L.intro + ' ' + PHRASES.introEnd); L.steps.forEach((st) => { add(st.say); if (st.dots) add(st.dots.say); }); if (L.extra) add(L.extra); });
  Object.keys(PHRASES).filter((k) => k !== 'introEnd').forEach((k) => [].concat(PHRASES[k]).forEach(add));
  return [...set];
}
