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

