// Asal Sayı Macerası — ayarlar. Kurulum adımları için KURULUM.md dosyasına bak.
window.OYUN_AYAR = {
  // 1) Google AI Studio'dan alınan ücretsiz Gemini API anahtarı (AIza... ile başlar)
  geminiKey: "AQ.Ab8RN6LwMwczQzaG2Q3nHHFC7IMZF7y3G9-XPMPG74t2Lr0VgQ",
  // Model adı; ileride kapanırsa AI Studio'daki güncel "flash" modelinin adını yaz
  geminiModel: "gemini-2.5-flash",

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
