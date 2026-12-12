// Asal Sayı Macerası — ayarlar. Kurulum adımları için KURULUM.md dosyasına bak.
window.OYUN_AYAR = {
  // 1) Ücretsiz yapay zekâ anahtarı. Groq (gsk_ ile başlar, önerilen) ya da OpenRouter (sk-or- ile başlar).
  //    Groq anahtarı: https://console.groq.com/keys
  aiKey: "",
  // İsteğe bağlı: model adı. Boş bırakırsan oyun uygun ücretsiz modeli kendisi dener.
  aiModel: "",

  // 2) Firebase konsolunda "Web uygulaması ekle" deyince verilen firebaseConfig nesnesi
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  }
};
