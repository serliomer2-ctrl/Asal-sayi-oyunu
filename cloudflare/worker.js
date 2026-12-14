// Matematik Macerası — yapay zekâ aracısı (Cloudflare Worker)
// Gemini anahtarı burada GİZLİ değişken olarak durur; sitede ve GitHub'da görünmez.
// Kurulum: KURULUM.md → "Gizli yapay zekâ aracısı".
//
// Cloudflare'de eklenecek gizli değişken (Settings → Variables and Secrets → Secret):
//   GEMINI_KEY   : Gemini anahtarı. Birden fazla için virgülle ayır: "AQ.xxx,AIza.yyy"
// İsteğe bağlı düz değişken:
//   IZINLI_SITELER : İzin verilen siteler, virgülle. Varsayılan: https://matoyun.serli.net

const MODELLER = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.5-flash'];
const VARSAYILAN_SITELER = 'https://matoyun.serli.net';

// Basit kötüye kullanım koruması: aynı IP'den dakikada en fazla 20 istek (bu sunucu örneği içinde)
const sayac = new Map();
function cokFazla(ip) {
  const simdi = Date.now(), d = sayac.get(ip) || { t: simdi, n: 0 };
  if (simdi - d.t > 60000) { d.t = simdi; d.n = 0; }
  d.n++; sayac.set(ip, d);
  if (sayac.size > 5000) sayac.clear();
  return d.n > 20;
}

export default {
  async fetch(req, env) {
    const izinli = String(env.IZINLI_SITELER || VARSAYILAN_SITELER).split(',').map(s => s.trim()).filter(Boolean);
    const origin = req.headers.get('Origin') || '';
    const ok = izinli.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : izinli[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Expose-Headers': 'Retry-After',
      'Vary': 'Origin',
    };
    const cevap = (veri, durum = 200, ek = {}) => new Response(JSON.stringify(veri), { status: durum, headers: { 'Content-Type': 'application/json', ...cors, ...ek } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET') return cevap({ durum: 'çalışıyor', anahtar: !!env.GEMINI_KEY });
    if (req.method !== 'POST') return cevap({ hata: 'yontem' }, 405);
    if (!ok) return cevap({ hata: 'site', mesaj: 'Bu siteye izin verilmemiş (IZINLI_SITELER).' }, 403);
    if (cokFazla(req.headers.get('CF-Connecting-IP') || 'x')) return cevap({ hata: 'limit' }, 429, { 'Retry-After': '20' });

    let girdi;
    try { girdi = await req.json(); } catch (e) { return cevap({ hata: 'istek' }, 400); }
    const prompt = String(girdi.prompt || '').slice(0, 4000);
    const image = typeof girdi.image === 'string' ? girdi.image : null;
    if (!prompt) return cevap({ hata: 'istek' }, 400);
    if (image && image.length > 1_500_000) return cevap({ hata: 'buyuk' }, 413);

    const anahtarlar = String(env.GEMINI_KEY || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!anahtarlar.length) return cevap({ hata: 'anahtar', mesaj: 'GEMINI_KEY gizli değişkeni eklenmemiş.' }, 500);

    const parts = [{ text: prompt }];
    if (image) parts.push({ inline_data: { mime_type: 'image/jpeg', data: image } });
    const govde = JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0, maxOutputTokens: 600, responseMimeType: 'application/json' } });

    let sonHata = { hata: 'model' }, limitte = 0;
    for (const key of anahtarlar) {
      for (const model of MODELLER) {
        let r;
        try {
          r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: govde });
        } catch (e) { sonHata = { hata: 'ag' }; continue; }
        if (r.status === 429) { limitte++; break; }            // bu anahtar dolu: sıradaki anahtara geç
        if (r.status === 401 || r.status === 403) { sonHata = { hata: 'anahtar' }; break; }
        if (!r.ok) {
          let m = ''; try { m = (await r.json()).error.message; } catch (e) {}
          if (/api key/i.test(m)) { sonHata = { hata: 'anahtar', mesaj: m }; break; }
          sonHata = { hata: 'model', mesaj: m }; continue;      // model yok/kapalı: sıradaki model
        }
        const j = await r.json();
        const txt = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
        const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
        if (a < 0 || b < a) { sonHata = { hata: 'bos' }; continue; }
        try { return cevap({ sonuc: JSON.parse(txt.slice(a, b + 1)), model }); } catch (e) { sonHata = { hata: 'bos' }; continue; }
      }
    }
    if (limitte && limitte === anahtarlar.length) return cevap({ hata: 'limit' }, 429, { 'Retry-After': '20' });
    return cevap(sonHata, sonHata.hata === 'anahtar' ? 401 : 502);
  },
};
