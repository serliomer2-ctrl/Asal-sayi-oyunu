# Kurulum (tamamen ücretsiz, kredi kartı gerekmez)

Oyun GitHub Pages'te çalışır: https://matoyun.serli.net
İki ücretsiz hizmet kullanır:

- **Groq**: Çizim alanındaki el yazısını okuyup doğru ya da yanlış der.
- **Firebase**: Hesap açma (kullanıcı adı ve şifre) ve liderlik tablosu.

## 1. Yapay zekâ anahtarları (el yazısını okumak için)

Oyun üç ücretsiz servisi destekler. `config.js` içindeki `aiKey: [...]` listesine birden fazla anahtar yazabilirsin. Bir servisin ücretsiz sınırı dolunca oyun kendiliğinden sıradakine geçer; hepsi doluysa birkaç saniye bekleyip yeniden dener.

Örnek: `aiKey: ["AIza...", "gsk_...", "sk-or-..."],`

**Google Gemini (önerilen, ücretsiz sınırı en yüksek olan):**
1. https://aistudio.google.com/apikey adresine Google hesabınla gir, **Create API key** de.
2. Çıkan anahtarı kopyala. `AIza` ya da `AQ.` ile başlar; ikisi de olur.
3. Listeye tırnak içinde ekle.

**Groq:** https://console.groq.com/keys → **Create API Key** → `gsk_` ile başlayan anahtar.

**OpenRouter:** https://openrouter.ai/keys → **Create Key** → `sk-or-` ile başlayan anahtar. Kart eklenmemiş hesaplarda günde yaklaşık 50 kontrol.

Ücretsiz sınırlar servislerin kendi sayfalarında yazar ve zamanla değişebilir. Kart bilgisi girmediğin sürece para çekilmez.
Not: Anahtarlar sitede herkese görünür. Biri kötüye kullanırsa eski anahtarı silip yenisini oluştur.

## 1b. Gizli yapay zekâ aracısı (Gemini anahtarını gizlemek için, önerilen)

GitHub herkese açık olduğu için Gemini anahtarı repoya konamaz (GitHub engeller, Google da anahtarı kapatabilir).
Bunun yerine ücretsiz bir **Cloudflare Worker** anahtarı gizli tutar; oyun Gemini'ye onun üzerinden bağlanır.

1. https://dash.cloudflare.com/sign-up adresinden ücretsiz hesap aç (e-posta ile).
2. Soldaki menüden **Workers & Pages** (ya da **Compute → Workers**) bölümüne gir, **Create** → **Create Worker** de.
   Ad olarak `matoyun-ai` yaz ve **Deploy** de.
3. **Edit code** düğmesine bas. Soldaki kodun hepsini sil, bu repodaki `cloudflare/worker.js` dosyasının tamamını yapıştır ve **Deploy** de.
4. Worker'ın sayfasında **Settings → Variables and Secrets** bölümüne gir, **Add** de:
   - Type: **Secret**
   - Variable name: `GEMINI_KEY`
   - Value: Gemini anahtarın (birden fazla varsa virgülle ayır)
   
   Kaydet (**Deploy**).
5. Worker'ın adresini kopyala, `https://matoyun-ai.KULLANICI-ADIN.workers.dev` gibi görünür. Tarayıcıda aç: `{"durum":"çalışıyor","anahtar":true}` yazmalı.
6. Bu adresi `config.js` içindeki `aiProxy: ""` kısmına yaz.

Aracı sadece `https://matoyun.serli.net` sitesinden gelen istekleri kabul eder ve aynı kişiden dakikada en fazla 20 isteğe izin verir.
Başka bir site adresi eklemek için Worker'da düz değişken (Text) olarak `IZINLI_SITELER` ekle, örneğin `https://matoyun.serli.net,https://baska.site`.
Cloudflare'in ücretsiz planı günde 100.000 isteğe kadar yeter.

## 2. Firebase (hesaplar ve liderlik tablosu)

1. https://console.firebase.google.com adresinde **Proje oluştur** de. Google Analytics gerekmez.
2. **Authentication → Başlayın → Oturum açma yöntemi** bölümünde **E-posta/Şifre** yöntemini aç.
   Aynı yerde **Yeni sağlayıcı ekle → Google** seç, **Etkinleştir** düğmesini aç, proje destek e-postası olarak kendi adresini seç ve **Kaydet** de. Böylece öğrenciler "Google ile giriş yap" düğmesini kullanabilir.
   Öğrencilerin e-postası olmasa da olur: oyun kullanıcı adını içeride sahte bir adrese çevirir.
3. **Firestore Database → Veritabanı oluştur** de. Konum `eur3` ya da yakın bir yer olabilir, **üretim modu**nu seç.
4. Firestore'da **Kurallar** sekmesini aç, bu repodaki `firestore.rules` dosyasının içeriğini yapıştır ve **Yayınla**.
5. **Proje ayarları → Genel → Uygulamalarınız** bölümünde web simgesine (`</>`) bas, bir ad ver ve kaydet.
   Verilen `firebaseConfig` içindeki değerleri `config.js` içindeki `firebase: { ... }` kısmına kopyala.
6. **Authentication → Ayarlar → Yetkili alan adları** listesine `matoyun.serli.net` ekle.

## 3. Yayınla

`config.js` dosyasını kaydedip GitHub'a gönder. Birkaç dakika sonra https://matoyun.serli.net adresinde oyun çalışır.

GitHub'da tarayıcıdan da düzenleyebilirsin: `config.js` dosyasını aç, kalem simgesine bas ve **Commit changes** de.

## 4. Öğretmenler ve sınıflar

Hesap açarken (ya da Google ile ilk girişte) herkes **Öğrenciyim** ya da **Öğretmenim** seçer.

- **Öğretmenler** üstteki **Öğretmen** düğmesiyle panellerini açar ve istedikleri kadar sınıf kurar (ör. `6-A`, `7-B`). Her sınıfa 6 haneli bir **sınıf kodu** verilir (ör. `FJGM5X`).
- **Öğrenciler** bu kodu hesap açarken ya da **Hesabım** penceresinde yazar. Yanlış kod kabul edilmez.
- Öğretmen sadece kendi sınıflarındaki öğrencileri görür: kim hangi konuda kaç doğru ve yanlış yaptı, en çok zorlanılan konular, son oyun zamanı. Kendi sınıfındaki öğrencilerin puanını sıfırlayabilir.
- Öğretmen panelindeki **Ödev ver** bölümünden sınıfa konu, soru sayısı ve son gün seçerek ödev verilir. Öğrenciler ana sayfadaki **Ödevlerim** kartında görür; aynı sınıftaki herkes aynı soruları çözer. Öğretmen kimin bitirdiğini ve kaç doğru yaptığını görür.
- Aynı sınıftaki öğrenciler liderlik tablosunun **Sınıfım** sekmesinde birbirini görür. Öğretmenler liderlik tablosunda görünmez.
- **Yönetici:** `config.js` içindeki `ogretmenler: [...]` listesinde ve `firestore.rules` içindeki `yonetici()` listesinde kimliği olan kişi bütün sınıfları ve öğrencileri görür. Kimlik numarası, Öğretmen paneli sayfasındaki hesap bilgisinden alınır.

**Firestore kuralları:** Bu repodaki `firestore.rules` dosyasının tamamını Firebase konsolunda **Firestore Database → Kurallar** sekmesine yapıştırıp **Yayınla** de. Sınıflar, düello ve öğretmen yetkileri bu kurallarla çalışır; dosya her değiştiğinde yeniden yapıştırılmalı.

## Ayarlar (isteğe bağlı)

`config.js` içine `duelSaniye: 180,` gibi bir satır eklersen düello süresi değişir (varsayılan 120 saniye).

## 6. Admin paneli

**admin** kullanıcı adıyla giriş yapan hesap (ve `config.js` içindeki `ogretmenler` listesindeki kimlikler) yöneticidir. Sayfanın en altındaki **Admin girişi** bağlantısından girilir.

Admin paneli şunları yapar:
- Bütün kullanıcıları ad ya da sınıf koduna göre arama; öğrenci, öğretmen ya da engelli olanlara göre süzme.
- **Engelleme / engeli kaldırma.** Engellenen kişi o an oyundan çıkarılır, tekrar girince "Hesabın engellendi" uyarısı görür, puan kaydedemez, sınıf, ödev ya da düello kuramaz.
- Rol değiştirme (öğrenci ↔ öğretmen), puan sıfırlama, kullanıcı kaydını silme, sınıf silme.

Not: Engellenen biri yeni bir hesap açabilir; Firebase'in ücretsiz planında hesabı tamamen kapatmak için Firebase konsolundaki **Authentication → Users** listesinden o hesabı **Disable** etmek gerekir.

**Şifre değiştirme:** Kullanıcı adıyla giriş yapan herkes (admin dahil) sağ üstteki hesap düğmesine basıp **Şifre değiştir** bölümünü kullanır. Google ile girenlerin şifresi Google hesabından değişir.

## 7. Uygulama olarak yükleme

Oyun telefona ve bilgisayara uygulama gibi kurulabilir (PWA):
- **Android / Chrome / Edge:** Üstteki **Uygulamayı yükle** düğmesi ya da tarayıcı menüsündeki **Uygulamayı yükle / Ana ekrana ekle**. Bilgisayarda masaüstü programı gibi açılır.
- **iPhone / iPad:** Safari'de **Paylaş → Ana Ekrana Ekle**.

## 8. Dersler

Matematik soruları `questions.js` içinde üretilir. Türkçe, Fen Bilimleri, Sosyal Bilgiler, T.C. İnkılap Tarihi, İngilizce ve Din Kültürü soruları oyun sırasında yapay zekâ ile üretilir; konu listesi `dersler.js` dosyasındadır. Günün sorusu ve düello şimdilik sadece matematikte; ödev her derste verilebilir (yapay zekâ derslerinde sorular ödev verilirken hazırlanır ve sınıftaki herkese aynısı gider).

