# Kurulum (tamamen ücretsiz, kredi kartı gerekmez)

Oyun GitHub Pages'te çalışır: https://matoyun.serli.net
İki ücretsiz hizmet kullanır:

- **Groq**: Çizim alanındaki el yazısını okuyup doğru ya da yanlış der.
- **Firebase**: Hesap açma (kullanıcı adı ve şifre) ve liderlik tablosu.

## 1. Groq yapay zekâ anahtarı

1. https://console.groq.com/keys adresini aç ve Google hesabınla giriş yap (**Continue with Google**).
2. **Create API Key** düğmesine bas, bir ad ver (ör. `asal-oyunu`) ve **Submit** de.
3. **`gsk_`** ile başlayan anahtar bir kez gösterilir. Hemen **kopyala**.
4. Anahtarı `config.js` içindeki `aiKey: ""` kısmına, tırnakların arasına yapıştır.

Ücretsiz katmanın dakikalık ve günlük bir istek sınırı var. Sınır dolunca oyun "Biraz bekle" der. Kart bilgisi girmediğin için para çekilmez.

Not: Anahtar sitede herkese görünür. Biri kötüye kullanırsa Groq'ta eski anahtarı silip yenisini oluştur.

**Yedek: OpenRouter.** Groq çalışmazsa https://openrouter.ai/keys adresinde Google ile giriş yap, **Create Key** de. `sk-or-` ile başlayan anahtarı aynı `aiKey` yerine yapıştır; oyun ücretsiz modelleri kendisi kullanır. Kart eklenmemiş hesaplarda günde yaklaşık 50 kontrol hakkı vardır.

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
