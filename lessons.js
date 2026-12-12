/* Beren'in Çizim Defteri — dersler
   Tüm çizimler 400x400'lük bir alanda tanımlanır.
   Her adım: { say: "anlatım", p: [ "svg path" | {d, fill} ] }            */

// Daire: tepeden başlar, saat yönünün tersine döner ("o" harfi yazar gibi)
const C = (cx, cy, r) =>
  `M ${cx} ${cy - r} a ${r} ${r} 0 1 0 0 ${2 * r} a ${r} ${r} 0 1 0 0 ${-2 * r}`;
// Oval
const E = (cx, cy, rx, ry) =>
  `M ${cx} ${cy - ry} a ${rx} ${ry} 0 1 0 0 ${2 * ry} a ${rx} ${ry} 0 1 0 0 ${-2 * ry}`;
// Dolu nokta
const DOT = (cx, cy, r, fill = '#333') => ({ d: C(cx, cy, r), fill });
const DOTE = (cx, cy, rx, ry, fill = '#333') => ({ d: E(cx, cy, rx, ry), fill });

// Işınlar
function RAYS(cx, cy, r1, r2, n, offsetDeg = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n + offsetDeg - 90) * Math.PI / 180;
    const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1;
    const x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2;
    d += `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} `;
  }
  return d.trim();
}

// Damla şeklinde taç yaprak
function PETAL(cx, cy, angleDeg, r0, len, w) {
  const a = (angleDeg - 90) * Math.PI / 180;
  const dx = Math.cos(a), dy = Math.sin(a);
  const px = -dy, py = dx;
  const B = [cx + dx * r0, cy + dy * r0];
  const T = [cx + dx * (r0 + len), cy + dy * (r0 + len)];
  const f = (v) => v.toFixed(1);
  const c1 = [B[0] + px * w + dx * len * 0.15, B[1] + py * w + dy * len * 0.15];
  const c2 = [T[0] + px * w * 0.65, T[1] + py * w * 0.65];
  const c3 = [T[0] - px * w * 0.65, T[1] - py * w * 0.65];
  const c4 = [B[0] - px * w + dx * len * 0.15, B[1] - py * w + dy * len * 0.15];
  return `M ${f(B[0])} ${f(B[1])} C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(T[0])} ${f(T[1])} ` +
         `C ${f(c3[0])} ${f(c3[1])} ${f(c4[0])} ${f(c4[1])} ${f(B[0])} ${f(B[1])}`;
}
const PETALS = (cx, cy, n, r0, len, w) =>
  Array.from({ length: n }, (_, i) => PETAL(cx, cy, (i * 360) / n, r0, len, w)).join(' ');

const LESSONS = [
  {
    id: 'gunes', name: 'Güneş', level: 1, bg: '#FFE58A',
    intro: 'Merhaba! Bugün birlikte gülümseyen bir güneş çizeceğiz. Kalemini hazırla, başlıyoruz!',
    steps: [
      { t: 'Sayfanın ortasına büyük bir yuvarlak çiz.', say: 'Önce kağıdın ortasına kocaman bir daire çiz. Yukarıdan başla, kalemini kaldırmadan döndür ve başladığın yere geri gel. Bu, güneşimizin yüzü!',
        p: [C(200, 165, 72)] },
      { t: 'Yuvarlağın etrafına kısa düz çizgiler çiz.', say: 'Şimdi güneşin ışınları! Dairenin etrafına, biraz boşluk bırakarak kısa düz çizgiler çiz. Bir saatin rakamları gibi, her yöne bir tane.',
        p: [RAYS(200, 165, 90, 122, 12)] },
      { t: 'Yuvarlağın içine iki ters U göz çiz.', say: 'Güneşimiz çok mutlu, gözleri gülüyor! İki tane küçük tepe çiz, ters dönmüş birer U harfi gibi.',
        p: ['M 168 152 q 10 -13 20 0', 'M 212 152 q 10 -13 20 0'] },
      { t: 'Gözlerin altına büyük bir gülümseme çiz.', say: 'Gözlerin altına kocaman bir gülümseme çiz. Soldan başla, aşağı doğru kavis yapıp sağa çık. Tıpkı bir muz gibi!',
        p: ['M 168 185 Q 200 218 232 185'] },
      { t: 'Gülümsemenin iki yanına küçük yuvarlaklar çiz.', say: 'Yanaklarına iki küçük daire koyalım. Güneş biraz utandı galiba!',
        p: [C(158, 182, 9), C(242, 182, 9)] },
      { t: 'Sol alta tombul bir bulut çiz.', say: 'Sol alta pofuduk bir bulut çiz. Tombul tepecikler yaparak bir yay çiz, sonra altını düz bir çizgiyle kapat.',
        p: ['M 90 365 C 55 365 50 320 85 318 C 85 285 135 280 145 305 C 160 280 205 290 200 320 C 235 318 235 365 200 365 Z'] },
      { t: 'Sağ alta küçük bir bulut çiz.', say: 'Sağ tarafa da daha küçük bir bulut arkadaşı çizelim. Böylece güneş yalnız kalmaz.',
        p: ['M 268 350 C 243 350 243 320 268 319 C 273 297 313 297 318 317 C 348 315 350 350 323 350 Z'] },
    ],
  },
  {
    id: 'balik', name: 'Balık', level: 1, bg: '#9FE3FF',
    intro: 'Bugün denizin altına dalıyoruz ve sevimli bir balık çiziyoruz. Hazır mısın? Haydi başlayalım!',
    steps: [
      { t: 'Ortaya yan yatmış bir yaprak şekli çiz.', say: 'Önce balığımızın gövdesini çizelim. Soldan başla, yukarı doğru kocaman bir tepe yap ve sağda bir noktada buluş. Sonra aşağıdan aynı şekilde geri dön. Yan yatmış bir yaprak gibi oldu!',
        p: ['M 80 200 C 110 130 230 120 290 200 C 230 280 110 270 80 200 Z'] },
      { t: 'Sağ uca üçgen bir kuyruk çiz.', say: 'Şimdi kuyruk zamanı! Gövdenin sağ ucundan yukarı doğru çapraz bir çizgi çiz. Sonra hafifçe içeri kıvrılarak aşağı in ve tekrar gövdeye dön. Kuyruk bir üçgene benziyor.',
        p: ['M 288 196 L 345 150 Q 328 200 345 250 L 288 204'] },
      { t: 'Sol tarafa yuvarlak bir göz çiz.', say: 'Balığın gözünü çizelim. Başına yakın küçük bir daire çiz, içine de minik bir nokta koy. Balığımız artık görebiliyor!',
        p: [C(125, 188, 13), DOT(128, 189, 5)] },
      { t: 'Sol uca küçük bir gülümseme çiz.', say: 'Ağzına küçük bir gülümseme çiz. Balığın burnunun hemen altına, minicik bir kavis.',
        p: ['M 84 207 Q 95 214 106 206'] },
      { t: 'Gözün arkasına ay gibi kıvrık bir çizgi çiz.', say: 'Başının arkasına, yukarıdan aşağıya ay gibi kıvrık bir çizgi çiz. Bu, balığın solungacı. Balıklar suyun içinde onunla nefes alır!',
        p: ['M 160 158 Q 182 200 160 242'] },
      { t: 'Sırtının üstüne tepe gibi bir yüzgeç çiz.', say: 'Sırtına bir yüzgeç ekleyelim. Gövdenin üstüne, küçük bir tepe gibi kavisli bir çizgi çiz.',
        p: ['M 170 146 Q 205 95 245 160'] },
      { t: 'Karnının altına küçük bir yüzgeç çiz.', say: 'Karnının altına da küçük bir yüzgeç çiz. Bu yüzgeçler balığın yüzmesine yardım eder.',
        p: ['M 195 255 Q 212 292 240 248'] },
      { t: 'Gövdenin ortasına üç küçük yay çiz.', say: 'Şimdi pullar! Balığın gövdesine küçük yaylar çiz, sanki minik gökkuşakları. Üç tane yan yana.',
        p: ['M 200 182 q 14 16 0 32', 'M 225 178 q 14 18 0 36', 'M 250 184 q 11 14 0 28'] },
      { t: 'Ağzının yukarısına küçük yuvarlaklar çiz.', say: 'Son olarak balığımız baloncuk üflüyor! Ağzının yukarısına farklı boyda küçük daireler çiz. Blup blup!',
        p: [C(58, 152, 7), C(44, 118, 10), C(64, 84, 6)] },
    ],
  },
  {
    id: 'cicek', name: 'Çiçek', level: 1, bg: '#FFC4DD',
    intro: 'Bugün rengârenk, gülümseyen bir çiçek çiziyoruz. Hazırsan başlayalım!',
    steps: [
      { t: 'Sayfanın üst ortasına küçük bir yuvarlak çiz.', say: 'Kağıdın üst kısmına orta boy bir daire çiz. Bu, çiçeğimizin ortası olacak.',
        p: [C(200, 130, 28)] },
      { t: 'Yuvarlağın etrafına damla yapraklar çiz.', say: 'Şimdi taç yapraklar! Dairenin etrafına damla şeklinde, yuvarlak yapraklar çiz. Yukarıdan başla ve dairenin etrafında dön. Altı tane yaprak sığdırabilir misin?',
        p: [PETALS(200, 130, 6, 28, 55, 18)] },
      { t: 'Yuvarlağın içine iki nokta ve gülümseme çiz.', say: 'Çiçeğimizin ortasına mutlu bir yüz yapalım: iki nokta göz ve küçük bir gülümseme.',
        p: [DOT(190, 124, 3.5), DOT(210, 124, 3.5), 'M 189 137 Q 200 147 211 137'] },
      { t: 'En alttaki yapraktan aşağı uzun bir sap çiz.', say: 'En alttaki yaprağın ucundan aşağıya doğru uzun bir sap çiz. Hafifçe kıvrılsın, sanki rüzgârda sallanıyor.',
        p: ['M 200 213 C 195 260 210 300 200 360'] },
      { t: 'Sapın iki yanına birer yaprak çiz.', say: 'Sapın iki yanına birer yaprak çiz. Saptan başla, dışarı doğru kavis yap, sivri ucundan dönüp sapa geri gel. Göz şekline benziyor!',
        p: ['M 202 272 Q 240 225 285 248 Q 250 292 202 272', 'M 198 312 Q 155 275 115 298 Q 150 335 198 312'] },
      { t: 'Yaprakların ortasına birer çizgi çiz.', say: 'Yaprakların ortasına birer çizgi çiz. Bunlar yaprağın damarları.',
        p: ['M 206 270 Q 245 256 280 249', 'M 194 310 Q 155 300 122 299'] },
      { t: 'En alta düz bir çizgi ve çimen çiz.', say: 'Son olarak yere çimen çizelim: altta düz bir çizgi, üstüne de küçük sivri çimenler.',
        p: ['M 60 360 L 340 360', 'M 140 360 l 6 -18 l 6 18 l 6 -18 l 6 18', 'M 236 360 l 6 -18 l 6 18 l 6 -18 l 6 18'] },
    ],
  },
  {
    id: 'ev', name: 'Ev', level: 1, bg: '#FFD3A8',
    intro: 'Bugün içinde yaşamak isteyeceğin şirin bir ev çiziyoruz. Haydi başlayalım!',
    steps: [
      { t: 'Sayfanın alt ortasına büyük bir kare çiz.', say: 'Evimizin duvarlarıyla başlayalım. Kağıdın alt tarafına büyük bir kare çiz: aşağı in, sağa git, yukarı çık ve başladığın yere dön.',
        p: ['M 110 205 L 110 350 L 290 350 L 290 205 Z'] },
      { t: 'Karenin üstüne üçgen bir çatı çiz.', say: 'Şimdi çatı! Karenin üstüne kocaman bir üçgen çiz. Sol köşeden yukarı tırman, tepeden sağa in ve alttan geri dön. Çatı duvarlardan biraz taşsın.',
        p: ['M 90 205 L 200 100 L 310 205 Z'] },
      { t: 'Karenin alt ortasına kemerli bir kapı çiz.', say: 'Ortaya bir kapı çiz: yukarı çık, tepesini kemer gibi yuvarlat ve aşağı in. Bir de küçük kapı tokmağı koy.',
        p: ['M 175 350 L 175 280 Q 200 252 225 280 L 225 350', DOT(214, 318, 4)] },
      { t: 'Kapının iki yanına artılı kare pencereler çiz.', say: 'Kapının iki yanına birer pencere çiz. Önce bir kare, sonra ortasına bir artı işareti. Pencereler hazır!',
        p: ['M 125 225 L 162 225 L 162 262 L 125 262 Z M 143.5 225 L 143.5 262 M 125 243.5 L 162 243.5',
            'M 238 225 L 275 225 L 275 262 L 238 262 Z M 256.5 225 L 256.5 262 M 238 243.5 L 275 243.5'] },
      { t: 'Çatının sağ tarafına bir baca çiz.', say: 'Çatının sağ tarafına bir baca çiz. Çatıdan yukarı çık, sağa git, sonra tekrar çatıya kadar in.',
        p: ['M 250 148 L 250 112 L 275 112 L 275 172'] },
      { t: 'Bacanın üstüne kıvrık bir duman çiz.', say: 'Bacadan dumanlar çıkıyor! Bacanın üstünden yukarı doğru kıvrım kıvrım bir çizgi çiz, yılan gibi.',
        p: ['M 262 102 c -14 -8 -14 -20 0 -26 c 14 -6 14 -18 0 -26'] },
      { t: 'Sol üst köşeye küçük bir güneş çiz.', say: 'Gökyüzüne küçük bir güneş çiz, etrafına da ışınlarını ekle.',
        p: [C(70, 70, 24), RAYS(70, 70, 32, 46, 8)] },
      { t: 'Evin altına düz bir çizgi ve çimen çiz.', say: 'Evin altına bir çizgi çekip yeri yapalım. İki yanına da küçük çimenler ekleyelim.',
        p: ['M 30 350 L 370 350', 'M 48 350 l 5 -14 l 5 14 l 5 -14 l 5 14', 'M 312 350 l 5 -14 l 5 14 l 5 -14 l 5 14'] },
    ],
  },
  {
    id: 'dondurma', name: 'Dondurma', level: 1, bg: '#D9C8FF',
    intro: 'Bugün kocaman, mutlu bir dondurma çiziyoruz. Mmm, çok lezzetli olacak!',
    steps: [
      { t: 'Sayfanın ortasına ters bir üçgen külah çiz.', say: 'Önce külahı çizelim. Soldan başla, aşağıda bir noktaya in, sonra sağa doğru yukarı çık. Ters bir üçgen gibi, ama üstü açık.',
        p: ['M 140 205 L 200 360 L 260 205'] },
      { t: 'Külahın içine çapraz çizgiler çiz.', say: 'Külahın üstüne çapraz çizgiler çiz. Önce bir yöne, sonra öbür yöne. Bak, minik kareler oluştu!',
        p: ['M 170 205 L 155 244 M 200 205 L 170 283 M 230 205 L 185 321',
            'M 230 205 L 245 244 M 200 205 L 230 283 M 170 205 L 215 321'] },
      { t: 'Külahın üstüne tombul bir top çiz.', say: 'Şimdi dondurma topu! Külahın sol ucundan başla, yukarı doğru kocaman tombul bir bulut gibi kavis yap ve sağ uca in.',
        p: ['M 138 200 C 105 195 110 150 145 148 C 150 95 250 95 255 148 C 290 150 295 195 262 200'] },
      { t: 'Topun altına dalgalı bir çizgi çiz.', say: 'Dondurma eriyor! Topun altına, soldan sağa doğru dalga dalga bir çizgi çiz.',
        p: ['M 138 200 Q 150 222 165 205 Q 180 232 196 205 Q 210 222 226 205 Q 246 228 262 200'] },
      { t: 'Topun tepesine bir kiraz çiz.', say: 'Tepesine bir kiraz koyalım: küçük bir daire ve üstünde kıvrık bir sap.',
        p: [C(200, 92, 14), 'M 200 78 Q 204 60 220 56'] },
      { t: 'Topun ortasına gülen bir yüz çiz.', say: 'Dondurmamız gülümsüyor! İki nokta göz ve tatlı bir gülümseme çiz.',
        p: [DOT(180, 150, 5), DOT(220, 150, 5), 'M 185 168 Q 200 181 215 168'] },
      { t: 'Topun üstüne kısa çizgiler serp.', say: 'Son olarak üstüne renkli şekerlemeler serpiştir: küçük küçük, kısa çizgiler.',
        p: ['M 150 132 l 9 -5 M 248 128 l 5 9 M 158 180 l 10 2 M 236 182 l -9 5 M 226 116 l 8 3 M 168 114 l -6 7'] },
    ],
  },
  {
    id: 'kelebek', name: 'Kelebek', level: 2, bg: '#C6F2B5',
    intro: 'Bugün kanatları rengârenk bir kelebek çiziyoruz. Kelebeklerin iki tarafı birbirinin aynısıdır, unutma!',
    steps: [
      { t: 'Sayfanın ortasına ince uzun bir oval çiz.', say: 'Kelebeğin gövdesiyle başlayalım. Kağıdın ortasına ince uzun bir oval çiz, yukarıdan aşağıya. Tıpkı bir fasulye gibi.',
        p: [E(200, 210, 12, 70)] },
      { t: 'Ovalin tepesine yuvarlak bir kafa çiz.', say: 'Gövdenin tepesine yuvarlak bir kafa çiz.',
        p: [C(200, 128, 16)] },
      { t: 'Kafanın üstüne iki kıvrık anten çiz.', say: 'Kafasından iki tane kıvrık anten çıkıyor. Uçlarına da minik toplar koy.',
        p: ['M 194 114 Q 180 82 165 74', DOT(165, 71, 6), 'M 206 114 Q 220 82 235 74', DOT(235, 71, 6)] },
      { t: 'Gövdenin iki yanına büyük kanatlar çiz.', say: 'Şimdi büyük üst kanatlar! Gövdenin yanından başla, yukarı ve dışarı doğru kocaman bir yuvarlak çiz, sonra gövdeye geri dön. Diğer tarafa da aynısını yap.',
        p: ['M 190 175 C 140 90 60 100 75 165 C 85 210 150 215 190 205',
            'M 210 175 C 260 90 340 100 325 165 C 315 210 250 215 210 205'] },
      { t: 'Büyük kanatların altına küçük kanatlar çiz.', say: 'Altına daha küçük kanatlar çiz. Bunlar damla şeklinde, aşağı doğru sarkıyor.',
        p: ['M 190 215 C 130 220 90 260 120 295 C 150 320 185 280 192 245',
            'M 210 215 C 270 220 310 260 280 295 C 250 320 215 280 208 245'] },
      { t: 'Her kanadın içine bir yuvarlak çiz.', say: 'Kanatlara süs yapalım. Her kanadın içine birer daire çiz. Sol tarafa ne yaparsan, sağ tarafa da aynısını yap!',
        p: [C(125, 160, 18), C(275, 160, 18), C(140, 265, 12), C(260, 265, 12)] },
      { t: 'Kafanın içine iki nokta ve gülümseme çiz.', say: 'Kelebeğimize tatlı bir yüz yapalım: iki minik göz ve küçük bir gülümseme.',
        p: [DOT(194, 125, 2.5), DOT(206, 125, 2.5), 'M 194 134 Q 200 139 206 134'] },
    ],
  },
  {
    id: 'kedi', name: 'Kedi', level: 2, bg: '#FFE0B8',
    intro: 'Miyav! Bugün oturan, sevimli bir kedi çiziyoruz. Haydi başlayalım!',
    steps: [
      { t: 'Sayfanın üst kısmına geniş bir yuvarlak çiz.', say: 'Kedimizin kafasıyla başlıyoruz. Kağıdın üst tarafına geniş bir daire çiz; biraz yassı bir top gibi.',
        p: [E(200, 190, 100, 85)] },
      { t: 'Kafanın üstüne iki üçgen kulak çiz.', say: 'Kafanın üstüne iki sivri kulak çiz. Her biri bir üçgen: yukarı çık, sivri ucu yap ve aşağı in.',
        p: ['M 118 141 L 125 70 L 175 109', 'M 225 109 L 275 70 L 282 141'] },
      { t: 'Kulakların içine küçük üçgenler çiz.', say: 'Kulakların içine daha küçük üçgenler çiz.',
        p: ['M 133 130 L 136 93 L 160 113', 'M 240 113 L 264 93 L 267 130'] },
      { t: 'Kafanın ortasına iki oval göz çiz.', say: 'Kocaman kedi gözleri! İki oval çiz, içlerine de dik duran göz bebekleri koy.',
        p: [E(165, 180, 15, 19), E(235, 180, 15, 19), DOTE(165, 183, 5, 11), DOTE(235, 183, 5, 11)] },
      { t: 'Gözlerin arasına küçük bir üçgen burun çiz.', say: 'Gözlerin arasına, biraz aşağıya, küçük ters bir üçgen burun çiz.',
        p: [{ d: 'M 189 208 L 211 208 L 200 221 Z', fill: '#333' }] },
      { t: 'Burnun altına iki küçük kavis çiz.', say: 'Burnun altından iki küçük kavis çiz. Yan yatmış bir 3 rakamı gibi! Kedi ağzı böyle olur.',
        p: ['M 200 221 Q 200 240 182 237', 'M 200 221 Q 200 240 218 237'] },
      { t: 'Yanakların iki yanına bıyık çizgileri çiz.', say: 'Bıyıklar! Yanakların iki yanından dışarıya doğru ikişer uzun çizgi çiz.',
        p: ['M 150 214 L 92 204 M 150 226 L 92 232', 'M 250 214 L 308 204 M 250 226 L 308 232'] },
      { t: 'Kafanın altına geniş bir gövde çiz.', say: 'Şimdi gövde: kafanın altından iki yana doğru açılan kavisler çiz ve altını düz bir çizgiyle birleştir. Kedimiz oturuyor.',
        p: ['M 150 263 C 110 300 105 360 140 372 L 260 372 C 295 360 290 300 250 263'] },
      { t: 'Gövdenin altına iki kemer pati çiz.', say: 'Ön patileri çiz: altta yan yana iki küçük kemer.',
        p: ['M 165 372 Q 165 345 183 345 Q 200 345 200 372', 'M 200 372 Q 200 345 217 345 Q 235 345 235 372'] },
      { t: 'Gövdenin sağına kıvrık bir kuyruk çiz.', say: 'Ve tabii ki kuyruk! Gövdenin sağından yukarı doğru kıvrılan kalın bir kuyruk çiz, ucunu yuvarlat ve geri gel.',
        p: ['M 284 352 C 340 352 360 290 322 266 C 316 261 309 267 314 273 C 338 302 325 335 287 337'] },
    ],
  },
  {
    id: 'tavsan', name: 'Tavşan', level: 2, bg: '#FFD6E8',
    intro: 'Hop hop! Bugün uzun kulaklı, sevimli bir tavşan çiziyoruz.',
    steps: [
      { t: 'Sayfanın ortasına büyük bir yuvarlak çiz.', say: 'Tavşanın kafası için kağıdın ortasına büyük, hafif yassı bir daire çiz.',
        p: [E(200, 215, 78, 68)] },
      { t: 'Kafanın üstüne iki uzun kulak çiz.', say: 'Tavşanların uzun kulakları vardır! Kafanın üstünden yukarı doğru iki uzun, ince oval çiz. Tıpkı iki yaprak gibi.',
        p: ['M 166 156 C 140 90 145 40 170 40 C 195 40 195 100 189 149',
            'M 211 149 C 205 100 205 40 230 40 C 255 40 260 90 234 156'] },
      { t: 'Kulakların içine ince ovaller çiz.', say: 'Kulakların içine daha ince birer oval çiz.',
        p: ['M 175 148 C 160 100 160 60 171 58 C 182 58 182 100 181 146',
            'M 219 146 C 218 100 218 58 229 58 C 240 60 240 100 225 148'] },
      { t: 'Kafanın ortasına iki dolu göz çiz.', say: 'İki yuvarlak göz çiz ve içlerini doldur.',
        p: [DOT(172, 205, 9), DOT(228, 205, 9)] },
      { t: 'Gözlerin altına kalp şeklinde burun çiz.', say: 'Ortaya küçük bir kalp şeklinde burun çiz.',
        p: [{ d: 'M 192 232 Q 200 225 208 232 Q 200 244 192 232', fill: '#333' }] },
      { t: 'Burnun altına küçük bir ağız çiz.', say: 'Burnun altından kısa bir çizgi indir. Ucundan iki yana doğru küçük kavisler yap. İşte tavşan ağzı!',
        p: ['M 200 240 L 200 252 Q 190 262 180 255 M 200 252 Q 210 262 220 255'] },
      { t: 'Burnun iki yanına uzun bıyıklar çiz.', say: 'Burnun iki yanına uzun bıyıklar çiz.',
        p: ['M 165 238 L 102 228 M 165 248 L 102 254', 'M 235 238 L 298 228 M 235 248 L 298 254'] },
      { t: 'Kafanın altına bir papyon çiz.', say: 'Son olarak boynuna şık bir papyon takalım: ortaya küçük bir daire, iki yanına birer üçgen.',
        p: [C(200, 295, 8), 'M 192 292 L 160 274 L 160 316 L 192 298', 'M 208 292 L 240 274 L 240 316 L 208 298'] },
    ],
  },
  {
    id: 'kaplumbaga', name: 'Kaplumbağa', level: 2, bg: '#BFEBC9',
    intro: 'Yavaş yavaş ama çok tatlı! Bugün bir kaplumbağa çiziyoruz.',
    steps: [
      { t: 'Sayfanın ortasına yarım daire bir kabuk çiz.', say: 'Kaplumbağanın kabuğuyla başlayalım. Kocaman bir kubbe çiz: soldan yukarı kavis yap, sağa in ve altını düz bir çizgiyle kapat. Yarım daire gibi!',
        p: ['M 100 260 C 100 150 300 150 300 260 Z'] },
      { t: 'Kabuğun sağına yuvarlak bir kafa çiz.', say: 'Kabuğun sağ tarafından yuvarlak bir kafa çıkıyor. Kafayı çiz ve kabuğa geri bağla.',
        p: ['M 297 238 C 315 200 372 205 368 240 C 365 268 320 270 300 258'] },
      { t: 'Kafanın içine göz ve gülümseme çiz.', say: 'Kafasına bir göz ve küçük bir gülümseme koy.',
        p: [DOT(345, 232, 5), 'M 340 250 Q 352 258 362 248'] },
      { t: 'Kabuğun altına iki kısa bacak çiz.', say: 'Kabuğun altına iki tombul bacak çiz: aşağı in, yana git, yukarı çık.',
        p: ['M 125 262 L 122 295 Q 122 300 128 300 L 150 300 Q 155 300 155 295 L 152 262',
            'M 245 262 L 242 295 Q 242 300 248 300 L 270 300 Q 275 300 275 295 L 272 262'] },
      { t: 'Kabuğun soluna minik bir kuyruk çiz.', say: 'Arkasına minicik, sivri bir kuyruk ekle.',
        p: ['M 100 250 L 72 262 L 100 259'] },
      { t: 'Kabuğun içine desen çizgileri çiz.', say: 'Kabuğun üstüne desen çizelim. Ortaya bir şekil yap, kenarlarından da dışarı doğru çizgiler çiz. Kaplumbağa kabuğu böyle bölmelidir.',
        p: ['M 175 250 L 185 205 L 215 205 L 225 250', 'M 185 205 L 170 182 M 215 205 L 230 182',
            'M 175 250 L 125 225 M 225 250 L 275 225'] },
    ],
  },
  {
    id: 'salyangoz', name: 'Salyangoz', level: 2, bg: '#F5E1A4',
    intro: 'Bugün evini sırtında taşıyan bir salyangoz çiziyoruz!',
    steps: [
      { t: 'Ortadan başlayıp dışa dönen bir sarmal çiz.', say: 'Salyangozun kabuğu bir sarmal! Ortadan başla ve dönerek dışarı doğru büyüyen bir helezon çiz. Tıpkı bir lolipop gibi.',
        p: ['M 200 200 A 10 10 0 0 1 220 200 A 20 20 0 0 1 180 200 A 30 30 0 0 1 240 200 A 40 40 0 0 1 160 200 A 50 50 0 0 1 260 200 A 60 60 0 0 1 140 200 A 70 70 0 0 1 280 200'] },
      { t: 'Sarmalın soluna uzun bir kafa çiz.', say: 'Kabuğun solunda salyangozun kafası var. Aşağıdan başla, yukarı doğru uzun bir tümsek çiz ve geri in.',
        p: ['M 140 245 C 138 258 125 262 110 262 C 90 262 85 245 88 230 L 95 192 C 98 172 130 172 132 195 L 138 240'] },
      { t: 'Kafanın altından sağa düz bir gövde çiz.', say: 'Şimdi gövde: kafanın altından sağa doğru düz bir çizgi çek, uçta kıvrılıp kabuğa doğru yukarı dön.',
        p: ['M 110 262 L 330 262 Q 300 245 245 240'] },
      { t: 'Kafanın üstüne iki anten çiz.', say: 'Kafasının üstüne iki anten çiz ve uçlarına küçük toplar koy.',
        p: ['M 102 178 L 90 138', DOT(90, 133, 6), 'M 124 178 L 130 138', DOT(130, 133, 6)] },
      { t: 'Kafanın içine göz ve gülümseme çiz.', say: 'Bir göz ve kocaman bir gülümseme ekleyelim.',
        p: [DOT(112, 200, 5), 'M 100 222 Q 110 231 122 222'] },
      { t: 'En alta uzun düz bir çizgi çiz.', say: 'Salyangozumuz yürürken arkasında parlak bir iz bırakıyor. Altına uzun bir çizgi ve yanına birkaç küçük çiçek gibi nokta çiz.',
        p: ['M 40 290 L 360 290', DOT(330, 310, 4), DOT(300, 320, 3), DOT(350, 330, 3)] },
    ],
  },
  {
    id: 'araba', name: 'Araba', level: 3, bg: '#FFB4A8',
    intro: 'Vınnn! Bugün hızlı bir araba çiziyoruz. Kemerlerini bağla!',
    steps: [
      { t: 'Soldan sağa arabanın üst çizgisini çiz.', say: 'Arabanın gövdesini çizelim. Soldan başla, yukarı çık, sonra eğik bir çizgiyle tavana tırman, düz git ve öne doğru inip sağ tarafa kadar devam et. Tıpkı bir tepeye benziyor.',
        p: ['M 60 260 L 60 222 Q 60 206 80 204 L 125 198 L 162 152 Q 166 148 172 148 L 255 148 Q 262 148 266 153 L 302 198 L 330 204 Q 345 208 345 225 L 345 260'] },
      { t: 'Altına iki kemerli düz bir çizgi çiz.', say: 'Şimdi altını çizelim. Tekerleklerin yerine iki kemer bırak: düz git, kemer yap, düz git, yine kemer yap.',
        p: ['M 60 260 L 95 260 A 35 35 0 0 1 165 260 L 245 260 A 35 35 0 0 1 315 260 L 345 260'] },
      { t: 'Kemerlerin içine iki yuvarlak teker çiz.', say: 'Kemerlerin içine iki büyük teker çiz, ortalarına da küçük daireler.',
        p: [C(130, 262, 27), C(280, 262, 27), C(130, 262, 9), C(280, 262, 9)] },
      { t: 'Tavanın altına iki eğik pencere çiz.', say: 'İki pencere çiz. Biri solda, biri sağda; kenarları tavan gibi eğik olsun.',
        p: ['M 170 158 L 137 198 L 207 198 L 207 158 Z', 'M 217 158 L 217 198 L 290 198 L 258 158 Z'] },
      { t: 'Pencerelerin arasına dik bir kapı çizgisi çiz.', say: 'Kapı için ortaya dik bir çizgi çiz, yanına da küçük bir kapı kolu.',
        p: ['M 212 198 L 212 260', 'M 224 214 L 240 214'] },
      { t: 'Sağ uca yuvarlak bir far çiz.', say: 'Öne yuvarlak bir far çiz. Gece yolu aydınlatsın!',
        p: [DOT(332, 222, 7, '#333')] },
      { t: 'Tekerlerin altına uzun düz bir yol çiz.', say: 'Arabanın altına yolu çiz: uzun bir çizgi.',
        p: ['M 20 300 L 380 300'] },
      { t: 'Arabanın soluna küçük duman yuvarlakları çiz.', say: 'Arabamız yola çıktı! Arkasından çıkan küçük duman bulutlarını çiz. Vınnn!',
        p: [C(42, 245, 8), C(26, 222, 11), C(44, 196, 6)] },
    ],
  },
  {
    id: 'roket', name: 'Roket', level: 3, bg: '#B8C6FF',
    intro: 'Üç, iki, bir... ateş! Bugün uzaya giden bir roket çiziyoruz.',
    steps: [
      { t: 'Sayfanın ortasına uzun bir damla çiz.', say: 'Roketin gövdesi: tepeden sivri bir uçla başla, iki yana tombul kavislerle aşağı in ve altını düz kapat. Uzun bir damla gibi!',
        p: ['M 200 70 C 250 110 250 220 240 290 L 160 290 C 150 220 150 110 200 70 Z'] },
      { t: 'Gövdenin ortasına yuvarlak bir pencere çiz.', say: 'Ortaya yuvarlak bir pencere çiz, içine de küçük kavisli bir parıltı.',
        p: [C(200, 165, 24), 'M 186 160 Q 189 150 199 147'] },
      { t: 'Gövdenin iki yanına eğik kanatlar çiz.', say: 'İki yanına kanatlar: gövdeden dışarı ve aşağı doğru eğik çizgiler çiz, sonra gövdeye geri dön.',
        p: ['M 158 235 L 118 300 L 162 288', 'M 242 235 L 282 300 L 238 288'] },
      { t: 'Gövdenin altına kavisli bir şerit çiz.', say: 'Gövdenin alt tarafına kavisli bir şerit çiz.',
        p: ['M 157 250 Q 200 262 243 250'] },
      { t: 'Gövdenin en altına küçük bir motor çiz.', say: 'Altına motoru çiz: aşağıda biraz genişleyen küçük bir kutu.',
        p: ['M 172 290 L 166 310 L 234 310 L 228 290'] },
      { t: 'Motorun altına damla gibi alevler çiz.', say: 'Ateşleme! Motordan çıkan alevleri çiz: büyük bir damla, içine de küçük bir damla.',
        p: ['M 176 312 Q 178 345 200 378 Q 222 345 224 312', 'M 188 312 Q 190 335 200 352 Q 210 335 212 312'] },
      { t: 'Roketin etrafına yıldızlar çiz.', say: 'Uzaydayız! Etrafa yıldızlar ve noktalar serpiştir. Artı işareti çizerek de yıldız yapabilirsin.',
        p: ['M 80 100 L 80 130 M 65 115 L 95 115', 'M 322 80 L 322 106 M 309 93 L 335 93',
            DOT(90, 250, 4), DOT(320, 220, 5), DOT(305, 335, 3), DOT(70, 335, 4)] },
    ],
  },
  {
    id: 'dinozor', name: 'Dinozor', level: 3, bg: '#C9F0A6',
    intro: 'Rooaar! Bugün uzun boyunlu, sevimli bir dinozor çiziyoruz. Merak etme, çok uysal bir dinozor!',
    steps: [
      { t: 'Sayfanın ortasına yan yatmış büyük bir oval çiz.', say: 'Önce dinozorun gövdesini çizelim. Kağıdın ortasına, biraz aşağıya, kocaman yan yatmış bir oval çiz. Tıpkı büyük bir patates gibi!',
        p: [E(180, 250, 90, 50)] },
      { t: 'Ovalin sağ üstünden uzun bir boyun ve kafa çiz.', say: 'Şimdi uzun boyun ve kafa! Gövdenin sağ üstünden başla, yukarı doğru uzun bir çizgi çiz. Tepede küçük yuvarlak bir kafa yap, sonra boynun önünden aşağı inip gövdeye geri dön. Zürafa boynu gibi uzun olsun.',
        p: ['M 240 214 C 258 160 268 110 288 92 C 300 70 345 70 350 95 C 352 112 330 120 312 120 C 296 145 285 185 266 236'] },
      { t: 'Kafanın içine göz ve gülümseme çiz.', say: 'Dinozorumuzun yüzü: kafasına bir nokta göz ve küçük bir gülümseme çiz.',
        p: [DOT(325, 92, 5), 'M 330 108 Q 340 111 347 102'] },
      { t: 'Ovalin soluna sivri bir kuyruk çiz.', say: 'Arkasına uzun bir kuyruk çiz. Gövdenin solundan başla, sivri bir uçla bitir ve alttan gövdeye geri dön. Kuyruk ince ince uzuyor.',
        p: ['M 92 240 C 60 232 40 220 20 192 C 45 236 70 260 95 264'] },
      { t: 'Ovalin altına iki kalın bacak çiz.', say: 'Dinozorların kalın bacakları vardır. Gövdenin altına iki tombul bacak çiz: aşağı in, yana git, yukarı çık.',
        p: ['M 120 287 L 120 340 L 147 340 L 147 296', 'M 213 296 L 213 340 L 240 340 L 240 287'] },
      { t: 'Ovalin üstüne zikzak dikenler çiz.', say: 'Sırtına sivri dikenler ekleyelim! Gövdenin üstüne, yukarı aşağı, yukarı aşağı giden zikzak bir çizgi çiz. Testere dişleri gibi!',
        p: ['M 130 210 L 140 190 L 152 204 L 165 184 L 178 201 L 192 182 L 205 201 L 218 186 L 228 208'] },
      { t: 'Ovalin içine üç benek çiz.', say: 'Gövdesine benekler çizelim: farklı boyda üç tane daire.',
        p: [C(150, 250, 10), C(190, 262, 13), C(228, 245, 8)] },
      { t: 'Ayakların altına düz bir çizgi çiz.', say: 'Son olarak yeri çiz: dinozorun ayaklarının altına uzun bir çizgi, yanına da küçük bir bitki.',
        p: ['M 20 340 L 380 340', 'M 330 340 Q 325 310 305 300 M 330 340 Q 335 305 355 295 M 330 340 L 330 300'] },
    ],
  },
  {
    id: 'unicorn', name: 'Unicorn', level: 3, bg: '#F6D1FF',
    intro: 'Bugün sihirli bir unicorn çiziyoruz! Alnında parlak bir boynuzu ve dalgalı yelesi var.',
    steps: [
      { t: 'Sayfanın ortasına altı açık bir kemer çiz.', say: 'Unicornun kafasıyla başlayalım. Kağıdın ortasına büyük bir kemer çiz: soldan yukarı çık, tepede yuvarlan ve sağdan aşağı in. Altı açık kalsın, oraya burnunu çizeceğiz.',
        p: ['M 143 265 C 105 205 125 120 200 120 C 275 120 295 205 257 265'] },
      { t: 'Kemerin altına yan yatmış bir oval çiz.', say: 'Kafanın alt kısmına burnunu çiz: yan yatmış daha küçük bir oval. Atların burnu böyle geniştir.',
        p: [E(200, 268, 55, 38)] },
      { t: 'Ovalin içine iki nokta ve gülümseme çiz.', say: 'Burnun üstüne iki minicik burun deliği çiz, altına da tatlı bir gülümseme.',
        p: [DOTE(180, 258, 3.5, 5), DOTE(220, 258, 3.5, 5), 'M 180 282 Q 200 294 220 282'] },
      { t: 'Kafanın ortasına iki gülen göz çiz.', say: 'Unicornumuz mutlu, gözlerini kapatmış gülümsüyor! Aşağı doğru kavisli iki çizgi çiz, gülen bir ağız gibi. Altlarına da kısa kirpikler ekle.',
        p: ['M 152 198 q 13 13 26 0', 'M 157 204 l -5 7 M 165 207 l -1 8 M 174 204 l 4 7',
            'M 222 198 q 13 13 26 0', 'M 226 204 l -4 7 M 235 207 l 1 8 M 243 204 l 5 7'] },
      { t: 'Kafanın üstüne iki üçgen kulak çiz.', say: 'Kafanın üstüne iki sivri kulak çiz. Her biri küçük bir üçgen.',
        p: ['M 135 155 L 125 95 L 165 128', 'M 235 128 L 275 95 L 265 155'] },
      { t: 'Kulakların arasına uzun sivri bir boynuz çiz.', say: 'Ve sihirli boynuz! Kulakların arasından yukarı doğru uzun, sivri bir üçgen çiz. İçine de çapraz çizgiler koy, boynuz burgulu görünsün.',
        p: ['M 182 122 L 200 40 L 218 122', 'M 186 104 L 212 96 M 190 84 L 208 78 M 195 63 L 204 59'] },
      { t: 'Kafanın soluna dalgalı bir yele çiz.', say: 'Şimdi dalgalı yele! Kafanın sol tarafına, yukarıdan aşağı doğru tombul kıvrımlar çiz. Pamuk şeker gibi kabarık olsun.',
        p: ['M 165 128 C 120 118 92 150 110 176 C 78 188 80 228 110 236 C 82 256 95 292 128 284'] },
      { t: 'Gözlerin altına iki küçük yanak çiz.', say: 'Yanaklarına iki küçük daire çiz. Unicorn biraz utangaç!',
        p: [C(142, 232, 9), C(258, 232, 9)] },
      { t: 'Etrafına artı yıldızlar ve kalp çiz.', say: 'Son olarak etrafına sihirli parıltılar ve bir kalp çiz. Artı işaretleri yıldız gibi parlıyor!',
        p: ['M 300 60 L 300 88 M 286 74 L 314 74', 'M 78 82 L 78 104 M 67 93 L 89 93',
            'M 322 214 C 300 198 305 180 322 191 C 339 180 344 198 322 214'] },
    ],
  },
  {
    id: 'prenses', name: 'Prenses', level: 3, bg: '#FFD0E0',
    intro: 'Bugün başında taç olan güzel bir prenses çiziyoruz. Belki de bu prenses sensin!',
    steps: [
      { t: 'Sayfanın üst ortasına oval bir yüz çiz.', say: 'Prensesin yüzüyle başlayalım. Kağıdın üst ortasına bir oval çiz. Yukarıdan başla ve yuvarlayarak geri gel.',
        p: [E(200, 190, 62, 70)] },
      { t: 'Yüzün iki yanına uzun saçlar çiz.', say: 'Şimdi uzun saçlar! Yüzün tepesinden başla, sol tarafa doğru yüzün etrafından dolaşarak omuzlara kadar in. Sonra aynısını sağ tarafa da yap.',
        p: ['M 200 105 C 125 105 108 170 115 240 C 120 290 105 320 92 340',
            'M 200 105 C 275 105 292 170 285 240 C 280 290 295 320 308 340'] },
      { t: 'Yüzün üstüne iki tepeli kâkül çiz.', say: 'Alnına kâkül çizelim: soldan başla, ortaya doğru bir kavis yap, sonra sağa doğru bir kavis daha. İki tepe gibi.',
        p: ['M 144 158 Q 168 112 200 132 Q 232 112 256 158'] },
      { t: 'Saçların üstüne üç sivri uçlu taç çiz.', say: 'Başına parlak bir taç takalım! Saçın üstünde, yukarı aşağı giden üç sivri ucu olan bir taç çiz. Uçlarına da küçük toplar koy.',
        p: ['M 155 114 L 150 66 L 177 90 L 200 56 L 223 90 L 250 66 L 245 114', DOT(150, 60, 5), DOT(200, 50, 5), DOT(250, 60, 5)] },
      { t: 'Tacın içine üç nokta taş çiz.', say: 'Taca mücevherler ekle: ortaya büyük, yanlara küçük taşlar.',
        p: [DOT(200, 100, 6, '#333'), DOT(172, 104, 4), DOT(228, 104, 4)] },
      { t: 'Yüzün ortasına iki göz ve kaş çiz.', say: 'Prensesin gözleri: iki dolu daire çiz, üstlerine de kavisli iki kaş.',
        p: [DOT(178, 192, 7), DOT(222, 192, 7), 'M 166 177 Q 177 170 188 176', 'M 212 176 Q 223 170 234 177'] },
      { t: 'Gözlerin altına burun, ağız ve yanak çiz.', say: 'Küçük bir burun, kocaman bir gülümseme ve pembe yanaklar çiz.',
        p: ['M 200 204 Q 195 214 202 217', 'M 182 232 Q 200 248 218 232', C(163, 220, 8), C(237, 220, 8)] },
      { t: 'Yüzün altına boyun ve elbise çiz.', say: 'Şimdi boyun ve elbise. Yüzün altından iki kısa çizgi indir. Sonra omuzlardan aşağı doğru genişleyen kavisler çiz ve altını düz bir çizgiyle kapat.',
        p: ['M 185 258 L 185 280 M 215 258 L 215 280', 'M 185 280 C 150 282 125 300 120 340 L 280 340 C 275 300 250 282 215 280'] },
      { t: 'Boynuna kavisli bir kolye çiz.', say: 'Boynuna bir kolye tak: kavisli bir çizgi ve ortasında bir mücevher.',
        p: ['M 176 284 Q 200 304 224 284', DOT(200, 300, 5)] },
      { t: 'Prensesin etrafına parıltılar çiz.', say: 'Son olarak etrafına sihirli parıltılar çiz. Prensesimiz hazır!',
        p: ['M 62 120 L 62 146 M 49 133 L 75 133', 'M 340 110 L 340 132 M 329 121 L 351 121',
            DOT(340, 200, 4), DOT(58, 210, 4), DOT(160, 320, 4), DOT(240, 320, 4)] },
    ],
  },
];
