# Matematik Macerası

5-8. sınıf ders oyunu (Matematik, Türkçe, Fen Bilimleri, Sosyal Bilgiler, İnkılap Tarihi, İngilizce, Din Kültürü): https://matoyun.serli.net

- Öğrenci sınıfını (5, 6, 7, 8) ve konusunu seçer. Toplam 27 konu var; her konuda yüzlerce farklı soru rastgele sayılarla üretilir (`questions.js`).
- Her bölümde 2 açık uçlu soru gelir, bölüm ilerledikçe sorular zorlaşır. Her konunun bölüm ilerlemesi ayrı kaydedilir.
- Öğrenci çözümünü çizim alanına kalemle yazar. Yapay zekâ (Groq ya da OpenRouter, ücretsiz katman) el yazısını okuyup doğru ya da yanlış der ve ipucu verir.
- Google ile ya da kullanıcı adı ve şifreyle giriş yapılır (Firebase). Puanlar kaydedilir, liderlik tablosunda ilk 20 oyuncu gösterilir.
- Öğretmen ve öğrenci hesapları: öğretmenler sınıf kurar, öğrenciler 6 haneli sınıf koduyla katılır; sınıfa özel liderlik tablosu; rozetler, konfeti ve sesli geri bildirim.
- Ödevler: öğretmen sınıfına konu, soru sayısı ve son gün seçerek ödev verir; kimin bitirdiğini ve başarısını görür.
- Günün sorusu ve günlük seri; yanlış defteri (yanlış yapılan sorular tekrar çözülür); yapay zekâdan ipucu (−3 puan), her konu için kısa konu özeti ve YouTube'da konu anlatımı araması.
- Admin paneli (kullanıcı engelleme, rol değiştirme, silme), şifre değiştirme, telefona ve bilgisayara uygulama olarak yükleme (PWA).
- Süreli düello: iki öğrenci 4 haneli bir oda koduyla aynı soruları 2 dakikada çözer.
- Öğretmen paneli: her öğretmen kendi sınıflarını görür; öğrenci ve sınıf bazında doğru/yanlış, en çok zorlanılan konular, puan sıfırlama.
- Puan: ilk denemede doğru 10, ikinci denemede 6, sonrası 3. Bölüm sonunda +5 bonus. 3 yanlıştan sonra doğru cevap gösterilir.

Dosyalar: `cloudflare/worker.js` (Gemini anahtarını gizleyen aracı), `index.html` (sayfa), `style.css` (görünüm), `app.js` (oyun kodu), `questions.js` (soru bankası), `config.js` (anahtarlar).

Kurulum için `KURULUM.md` dosyasına bak. Anahtarlar `config.js` dosyasına yazılır.

## Konular

| Sınıf | Konular |
|---|---|
| 5 | Doğal sayılar · Doğal sayılarla işlemler · Kesirler · Ondalık gösterim ve yüzdeler · Uzunluk, çevre ve alan |
| 6 | Asal sayılar, çarpanlar ve katlar · Üslü ifadeler ve işlem önceliği · Tam sayılar · Kesirlerle işlemler · Ondalık gösterim · Oran · Cebirsel ifadeler · Alan ölçme |
| 7 | Tam sayılarla çarpma, bölme ve üsler · Rasyonel sayılar · Eşitlik ve denklem · Oran-orantı ve yüzdeler · Açılar ve çokgenler · Çember ve daire |
| 8 | Çarpanlar, katlar, EBOB ve EKOK · Üslü ifadeler · Kareköklü ifadeler · Cebirsel ifadeler ve özdeşlikler · Doğrusal denklemler · Olasılık · Üçgenler ve Pisagor · Geometrik cisimler |

Yeni soru eklemek için `questions.js` içinde ilgili konunun listesine bir üretici fonksiyon eklemek yeterli.
