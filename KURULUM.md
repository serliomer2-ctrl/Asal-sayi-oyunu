# Kurulum (tamamen ücretsiz, kredi kartı gerekmez)

Oyun GitHub Pages'te çalışır: https://matoyun.serli.net
İki ücretsiz Google hizmeti kullanır:

- **Gemini API**: çizim alanındaki el yazısını okuyup doğru/yanlış der.
- **Firebase**: hesap açma (kullanıcı adı + şifre) ve liderlik tablosu.

Her ikisi için de bir Google hesabı yeterli.

## 1. Gemini API anahtarı

1. https://aistudio.google.com/apikey adresine Google hesabınla gir.
2. **Create API key** (API anahtarı oluştur) düğmesine bas.
3. `AIza...` ile başlayan anahtarı kopyala ve `config.js` içindeki `geminiKey: ""` kısmına yapıştır.

**Önemli (güvenlik):** Anahtar sitede herkese görünür. Başkası kullanmasın diye kısıtla:

1. https://console.cloud.google.com/apis/credentials adresini aç.
2. Anahtara tıkla, **Uygulama kısıtlamaları** bölümünden **Web siteleri**ni seç.
3. `https://matoyun.serli.net/*` ekleyip kaydet.

Ücretsiz katmanın dakikalık ve günlük bir istek sınırı var. Sınır dolunca oyun "Biraz bekle" der. Faturalandırma açmadığın sürece para çekilmez.

## 2. Firebase (hesaplar ve liderlik tablosu)

1. https://console.firebase.google.com adresinde **Proje oluştur** de. Google Analytics gerekmez.
2. **Authentication → Başlayın → Oturum açma yöntemi** bölümünde **E-posta/Şifre** yöntemini aç.
   Öğrencilerin e-postası olmasa da olur: oyun kullanıcı adını içeride sahte bir adrese çevirir.
3. **Firestore Database → Veritabanı oluştur** de. Konum `eur3` ya da yakın bir yer olabilir, **üretim modu**nu seç.
4. Firestore'da **Kurallar** sekmesini aç, bu repodaki `firestore.rules` dosyasının içeriğini yapıştır ve **Yayınla**.
5. **Proje ayarları → Genel → Uygulamalarınız** bölümünde web simgesine (`</>`) bas, bir ad ver ve kaydet.
   Verilen `firebaseConfig` içindeki değerleri `config.js` içindeki `firebase: { ... }` kısmına kopyala.
6. **Authentication → Ayarlar → Yetkili alan adları** listesine `matoyun.serli.net` ekle.

## 3. Yayınla

`config.js` dosyasını kaydedip GitHub'a gönder. Birkaç dakika sonra https://matoyun.serli.net adresinde oyun çalışır.

GitHub'da tarayıcıdan da düzenleyebilirsin: `config.js` dosyasını aç, kalem simgesine bas ve **Commit changes** de.
