// Asal Sayı Macerası — ayarlar. Kurulum adımları için KURULUM.md dosyasına bak.
window.OYUN_AYAR = {
  // 1) Ücretsiz yapay zekâ anahtarları. Birden fazla yazabilirsin; biri sınırına ulaşınca oyun sıradakine geçer.
  //    Gemini (AIza... ya da AQ. ile başlar, en yüksek ücretsiz sınır): https://aistudio.google.com/apikey
  //    Groq (gsk_ ile başlar): https://console.groq.com/keys
  //    OpenRouter (sk-or- ile başlar): https://openrouter.ai/keys
  //    Örnek: aiKey: ["AIza...", "gsk_...", "sk-or-..."],
  aiKey: ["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"],
  // Gizli yapay zekâ aracısı (Cloudflare Worker) adresi, ör. "https://matoyun-ai.KULLANICI.workers.dev"
  // Gemini anahtarı orada gizli durur. Kurulum: KURULUM.md → "Gizli yapay zekâ aracısı"
  aiProxy: "",
  // İsteğe bağlı: model adı. Boş bırakırsan oyun uygun ücretsiz modeli kendisi dener.
  aiModel: "",

  // Öğretmen paneline girebilecek kişilerin kimlik numaraları (Öğretmen paneli sayfasında yazar)
  ogretmenler: ["IHxZMQ0whCZWcUBsrzi7FI3nKRc2"],

  // 2) Firebase konsolunda "Web uygulaması ekle" deyince verilen firebaseConfig nesnesi
  firebase: {
  apiKey: "AIzaSyCOtckpPkypb3OZ_y_6ka5-jFWS7z7HC-I",
  authDomain: "matoyunu-1ab96.firebaseapp.com",
  projectId: "matoyunu-1ab96",
  storageBucket: "matoyunu-1ab96.firebasestorage.app",
  messagingSenderId: "865116911600",
  appId: "1:865116911600:web:621ea003e89b6ae1418f35"
  }
};
