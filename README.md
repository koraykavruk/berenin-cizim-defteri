# Beren'in Çizim Defteri

Çocuklar için adım adım, sesli Türkçe anlatımlı çizim uygulaması (PWA).
Tablette açıp "Ana Ekrana Ekle" ile kurulabilir, internetsiz çalışır.

## Sesler
Anlatımlar `audio/` klasöründe, macOS'un "Yelda (Gelişmiş)" sesiyle kaydedilmiş dosyalardır.
Ders veya cümle değişince Mac'te şunu çalıştırın (değişmeyenler atlanır, kullanılmayanlar silinir):

    node tools/build-audio.mjs

Ses dosyası bulunamayan cümlelerde uygulama tarayıcının Türkçe sesini kullanır.
