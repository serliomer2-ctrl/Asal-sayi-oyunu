// Asal Sayı Macerası — soru bankası (5-8. sınıf, MEB ortaokul matematik konuları)
// Her konu birkaç "soru üreticisi" içerir. Her üretici, bölüm (L) zorluğuna göre
// rastgele sayılarla yeni bir soru döndürür: { q: soru, ans: doğru cevap, check(okunan): doğru mu, how?: ölçüt }
(function () {
  /* ---------- yardımcılar ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = a => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const primesUpTo = n => { const a = []; for (let i = 2; i <= n; i++) if (isPrime(i)) a.push(i); return a; };
  const factor = n => { const f = []; let d = 2; while (n > 1) { while (n % d === 0) { f.push(d); n /= d; } d++; } return f; };
  const fStr = n => { const c = {}; factor(n).forEach(p => c[p] = (c[p] || 0) + 1); return Object.entries(c).map(([p, e]) => e > 1 ? p + '^' + e : p).join(' · '); };
  const tr = n => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 4 }); // 4.582.317 ve 3,25 biçimi
  const ng = n => n < 0 ? `(${tr(n)})` : tr(n); // negatifleri parantezle yaz
  const r4 = x => Math.round(x * 10000) / 10000;
  const frac = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : `${p}/${q}`; };
  const fq = (p, q) => (p < 0 ? `(${p}/${q})` : `${p}/${q}`);
  const lim = L => Math.min(Math.max(L, 1), 8); // zorluk 1..8

  /* ---------- okunan cevabı çözümleme ---------- */
  const norm = s => String(s == null ? '' : s).replace(/[−–—]/g, '-').replace(/÷/g, ':');
  const low = s => norm(s).toLocaleLowerCase('tr-TR');
  // Son tam sayı (binlik ayırıcılı yazımı da kabul eder: 4.582.317 / 4 582 317)
  const ints = s => (norm(s).match(/-?\d{1,3}(?:[.\s]\d{3})+(?![\d,])|-?\d+/g) || []).map(t => parseInt(t.replace(/[.\s]/g, ''), 10));
  const lastInt = s => { const a = ints(s); return a.length ? a[a.length - 1] : NaN; };
  // Son sayı değeri: tam sayılı kesir (2 1/3), kesir (5/8), ondalık (3,25) ya da tam sayı
  const lastVal = s => {
    const t = norm(s).replace(/(\d)\s*,\s*(\d)/g, '$1.$2');
    const m = t.match(/-?\d+\s+\d+\s*\/\s*\d+|-?\d+(?:\.\d+)?\s*\/\s*\d+|-?\d+(?:\.\d+)?/g);
    if (!m) return NaN;
    const x = m[m.length - 1];
    let mm = x.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mm) return (mm[1] ? -1 : 1) * (+mm[2] + mm[3] / mm[4]);
    mm = x.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+)$/);
    if (mm) return mm[1] / mm[2];
    return parseFloat(x);
  };
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const cInt = n => s => lastInt(s) === n;
  const cNum = x => s => near(lastVal(s), x);
  const cFrac = (p, q) => s => near(lastVal(s), p / q);
  const cFracOnly = (p, q) => s => /\//.test(s) && near(lastVal(s), p / q);
  const cPair = (a, b) => s => { const v = ints(s); return v.length >= 2 && v[v.length - 2] === a && v[v.length - 1] === b; };
  const cFirst2 = (a, b) => s => { const v = ints(s); return v.length >= 2 && v[0] === a && v[1] === b; };
  const cYes = yes => s => { const t = low(s); const no = /hay[ıi]r|de[gğ]il|yanl[ıi][sş]/.test(t); const y = !no && /evet|do[gğ]ru|asal|b[öo]l[üu]n[üu]r/.test(t); return yes ? y : no; };
  const cSet = arr => s => { const v = ints(s); const A = [...new Set(v)].sort((x, y) => x - y), B = [...arr].sort((x, y) => x - y); const ok = x => A.length === B.length && x.length === A.length && A.every((n, i) => n === B[i]); return ok(v) || (v[v.length - 1] === arr.length && ok(v.slice(0, -1))); };
  const sup = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
  const unsup = s => norm(s).replace(/([0-9)])([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, b, e) => b + '^' + [...e].map(c => sup[c]).join(''));
  const cFactor = n => s => {
    let t = unsup(low(s)).replace(/\s+/g, ''); if (t.includes('=')) t = t.split('=').pop();
    const parts = t.split(/[·.x×*⋅]/).filter(Boolean); if (!parts.length) return false;
    let prod = 1;
    for (const p of parts) { const m = p.match(/^(\d+)(?:\^(\d+))?$/); if (!m) return false; const b = +m[1], e = m[2] ? +m[2] : 1; if (!isPrime(b) || e < 1) return false; prod *= b ** e; }
    return prod === n;
  };
  const cSci = (a, n) => s => { const t = unsup(norm(s)).replace(/(\d),(\d)/g, '$1.$2'); const m = t.match(/(-?\d+(?:\.\d+)?)\s*[x×·*.]\s*10\s*\^?\s*\(?(-?\d+)/); return !!m && near(+m[1], a) && +m[2] === n; };
  const cRoot = (a, b) => s => { const t = low(s); const m = t.match(/(\d+)\s*(?:√|kök|kok|v)\s*\(?\s*(\d+)/); return !!m && +m[1] === a && +m[2] === b; };

  /* ---------- konular ---------- */
  const T = [];
  const add = (sinif, id, ad, gens) => T.push({ sinif, id, ad, gens });

  // ===================== 5. SINIF =====================
  const basamak = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler', 'milyonlar'];
  add(5, '5-dogal', 'Doğal sayılar', [
    L => { const n = R(10 ** (3 + Math.min(L, 3)), 10 ** (4 + Math.min(L, 3)) - 1); const ds = String(n).split('').reverse(); let k; do k = R(0, ds.length - 1); while (ds[k] === '0'); const v = +ds[k] * 10 ** k;
      return { q: `${tr(n)} sayısında ${basamak[k]} basamağındaki rakamın basamak değeri kaçtır?`, ans: tr(v), check: cInt(v) }; },
    L => { const n = R(1000, 10 ** (4 + Math.min(L, 3))); const [k, ad] = P([[1, 'onluğa'], [2, 'yüzlüğe'], [3, 'binliğe']]); const v = Math.round(n / 10 ** k) * 10 ** k;
      return { q: `${tr(n)} sayısını en yakın ${ad} yuvarla.`, ans: tr(v), check: cInt(v) }; },
    L => { const a = R(1, 20), d = R(2, 4 + lim(L)), k = R(8, 25); const v = a + (k - 1) * d;
      return { q: `${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … şeklinde devam eden sayı örüntüsünün ${k}. terimi kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const n = R(100, 999) * 10 ** R(1, 3) + R(0, 99); const s = String(n).split('').reduce((t, c) => t + +c, 0);
      return { q: `${tr(n)} sayısının rakamlarının toplamı kaçtır? Bu sayının bölüklerini çözüm alanında göster.`, ans: String(s), check: cInt(s) }; },
  ]);
  add(5, '5-islem', 'Doğal sayılarla işlemler', [
    L => { const a = R(100, 999), b = R(11, 20 + 10 * lim(L)); return { q: `${a} × ${b} çarpma işlemini alt alta yaparak sonucu bul.`, ans: tr(a * b), check: cInt(a * b) }; },
    L => { const b = R(6, 30 + 5 * lim(L)), q = R(12, 99 + 30 * lim(L)), r = R(1, b - 1), n = b * q + r;
      return { q: `${n} ÷ ${b} bölme işlemini yap. Bölüm ve kalan kaçtır?`, ans: `bölüm ${q}, kalan ${r}`, check: cPair(q, r), how: 'Hem bölüm hem kalan doğru olmalı.' }; },
    L => { const a = R(12, 45), b = R(3, 15), c = R(5, 20), d = R(2, 12); const v = a * b + c * d;
      return { q: `Bir kırtasiyeci tanesi ${a} TL olan defterden ${b} tane, tanesi ${c} TL olan kalemden ${d} tane sattı. Kırtasiyeci toplam kaç TL kazandı?`, ans: `${v} TL`, check: cInt(v) }; },
    L => { const b = R(2, 12), c = R(2, 12), a = R(5, 60), d = R(1, a + b * c - 1); const v = a + b * c - d;
      return { q: `${a} + ${b} × ${c} − ${d} işleminin sonucu kaçtır? İşlem önceliğine dikkat et.`, ans: String(v), check: cInt(v) }; },
    L => { const k = R(3, 9), t = R(2, 6), n = k * t * R(3, 12); return { q: `${n} öğrenci ${k} sınıfa eşit olarak dağıtılıyor. Her sınıftaki öğrenciler de ${t} eşit gruba ayrılıyor. Her grupta kaç öğrenci olur?`, ans: String(n / k / t), check: cInt(n / k / t) }; },
  ]);
  add(5, '5-kesir', 'Kesirler', [
    L => { const q = P([2, 3, 4, 5, 6, 8, 10]), p = R(1, q - 1), n = q * R(3, 20 + 5 * lim(L)); return { q: `${n} sayısının ${p}/${q}'ü kaçtır?`, ans: String(n * p / q), check: cInt(n * p / q) }; },
    L => { const q = P([3, 4, 5, 6, 8]), m = P([2, 3]), Q = q * m, a = R(1, q - 1), b = R(1, Q - 1); return { q: `${a}/${q} + ${b}/${Q} işlemini yap ve sonucu en sade biçimde yaz.`, ans: frac(a * m + b, Q), check: cFrac(a * m + b, Q) }; },
    L => { const b = P([2, 3, 4, 5, 6, 7, 8, 9]), w = R(1, 5 + lim(L)), c = R(1, b - 1), a = w * b + c; return { q: `${a}/${b} bileşik kesrini tam sayılı kesir olarak yaz.`, ans: `${w} ${c}/${b}`, check: s => /\d\s+\d+\s*\/\s*\d/.test(norm(s)) && cFrac(a, b)(s), how: 'Cevap tam sayılı kesir biçiminde olmalı.' }; },
    L => { let a, b, c, d; do { b = R(2, 12); d = R(2, 12); a = R(1, b - 1); c = R(1, d - 1); } while (a * d === c * b || b === d); const big = a * d > c * b ? [a, b] : [c, d];
      return { q: `${a}/${b} ile ${c}/${d} kesirlerinden hangisi daha büyüktür? Paydaları eşitleyerek göster.`, ans: `${big[0]}/${big[1]}`, check: cFrac(big[0], big[1]) }; },
    L => { const q = P([3, 4, 5, 6, 8]), p = R(1, q - 1), n = q * R(5, 30); return { q: `Bir kitap ${n} sayfadır. Ayşe kitabın ${p}/${q}'ünü okudu. Okuması gereken kaç sayfa kaldı?`, ans: String(n - n * p / q), check: cInt(n - n * p / q) }; },
  ]);
  add(5, '5-ondalik', 'Ondalık gösterim ve yüzdeler', [
    L => { const x = R(101, 9999) / 100, y = R(101, 9999) / 100; return { q: `${tr(x)} + ${tr(y)} işleminin sonucu kaçtır?`, ans: tr(r4(x + y)), check: cNum(r4(x + y)) }; },
    L => { let x = R(501, 9999) / 100, y = R(101, 4999) / 100; if (y > x) [x, y] = [y, x]; return { q: `${tr(x)} − ${tr(y)} işleminin sonucu kaçtır?`, ans: tr(r4(x - y)), check: cNum(r4(x - y)) }; },
    L => { const p = P([5, 10, 20, 25, 30, 40, 50, 60, 75]), n = 20 * R(2, 50); return { q: `${n} sayısının %${p}'i kaçtır?`, ans: String(n * p / 100), check: cInt(n * p / 100) }; },
    L => { const q = P([2, 4, 5, 8, 10, 20, 25, 50]), p = R(1, 3 * q); return { q: `${p}/${q} kesrini ondalık gösterimle yaz.`, ans: tr(p / q), check: cNum(p / q) }; },
    L => { const n = 20 * R(3, 30), p = P([10, 20, 25, 30, 40, 50, 75]); return { q: `Bir sınıftaki ${n} öğrencinin %${p}'i gözlüklüdür. Gözlüklü olmayan kaç öğrenci vardır?`, ans: String(n - n * p / 100), check: cInt(n - n * p / 100) }; },
  ]);
  add(5, '5-geo', 'Uzunluk, çevre ve alan', [
    L => { const a = R(3, 40), b = R(3, 40); return { q: `Kenar uzunlukları ${a} cm ve ${b} cm olan dikdörtgenin çevresi kaç cm'dir?`, ans: `${2 * (a + b)} cm`, check: cInt(2 * (a + b)) }; },
    L => { const a = R(3, 40), b = R(3, 40); return { q: `Kenar uzunlukları ${a} m ve ${b} m olan dikdörtgen şeklindeki bir bahçenin alanı kaç m²'dir?`, ans: `${a * b} m²`, check: cInt(a * b) }; },
    L => { const a = R(2, 30); return { q: `Çevresi ${4 * a} cm olan karenin alanı kaç cm²'dir?`, ans: `${a * a} cm²`, check: cInt(a * a) }; },
    L => { const [u, v, k] = P([['m', 'cm', 100], ['km', 'm', 1000], ['cm', 'mm', 10], ['m', 'dm', 10]]), x = R(2, 99); return { q: `${x} ${u} kaç ${v}'dir?`, ans: `${x * k} ${v}`, check: cInt(x * k) }; },
    L => { const a = R(4, 25), b = R(4, 25), w = R(1, Math.min(a, b) - 1); return { q: `Kenarları ${a} m ve ${b} m olan dikdörtgen bir tarlanın etrafı ${w} sıra telle çevrilecek. Kaç metre tel gerekir?`, ans: `${2 * (a + b) * w} m`, check: cInt(2 * (a + b) * w) }; },
  ]);

  // ===================== 6. SINIF =====================
  const compOdd = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99, 111, 117, 119, 121, 133, 143, 161, 169, 187];
  add(6, '6-asal', 'Asal sayılar, çarpanlar ve katlar', [
    L => { const big = L > 4; const n = Math.random() < .5 ? P(primesUpTo(big ? 199 : 60).filter(p => p > 7)) : P(compOdd.filter(x => big ? x > 40 : x < 70)); const pr = isPrime(n);
      return { q: `${n} sayısı asal mıdır? Bölünebilme kurallarını kullanarak gerekçesiyle göster.`, ans: pr ? `Evet, ${n} asaldır.` : `Hayır, ${n} asal değildir (${n} = ${factor(n)[0]} · ${n / factor(n)[0]}).`, check: cYes(pr), how: 'Asal mı değil mi sonucu doğru olmalı; asal değilse bir bölen göstermesi yeterli.' }; },
    L => { const a = R(1, L > 3 ? 40 : 15), b = a + R(12, 20); const ps = primesUpTo(b).filter(p => p >= a);
      return { q: `${a} ile ${b} arasındaki (${a} ve ${b} dahil) asal sayıları yaz.`, ans: ps.join(', '), check: cSet(ps), how: 'Listenin tamamı doğru olmalı (eksik ya da fazla sayı olmamalı).' }; },
    L => { const pool = L < 3 ? [12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48] : L < 6 ? [60, 72, 84, 90, 96, 100, 108, 120, 126, 150] : [180, 210, 225, 252, 270, 300, 330, 360, 392, 420, 504]; const n = P(pool);
      return { q: `${n} sayısını çarpan ağacı ya da bölen merdiveni ile asal çarpanlarına ayır. Sonucu üslü biçimde yaz.`, ans: `${n} = ${fStr(n)}`, check: cFactor(n), how: 'Asal çarpanların ve üslerin doğru olması gerekir; üslü yazılmamış ama çarpımı doğru ise de kabul et.' }; },
    L => { const n = P(L < 4 ? [30, 42, 44, 50, 66, 70, 78] : [84, 105, 110, 130, 154, 165, 182, 210, 231, 330]); const u = [...new Set(factor(n))]; const s = u.reduce((t, x) => t + x, 0);
      return { q: `${n} sayısının birbirinden farklı asal çarpanlarını bul. Bu asal çarpanların toplamı kaçtır?`, ans: `${u.join(' + ')} = ${s}`, check: cInt(s) }; },
    L => { const g = P(L < 5 ? [2, 3, 4, 5, 6] : [6, 8, 9, 12, 14, 15]); let a, b; do { a = g * R(2, 9); b = g * R(2, 9); } while (a === b || gcd(a, b) !== g);
      return { q: `${a} ve ${b} sayılarını asal çarpanlarına ayırarak EBOB'larını bul.`, ans: `EBOB(${a}, ${b}) = ${g}`, check: cInt(g) }; },
    L => { const a = P(L < 5 ? [4, 6, 8, 9, 10, 12] : [12, 14, 15, 16, 18, 20]), b = P(L < 5 ? [6, 10, 12, 15, 14] : [21, 24, 25, 27, 30]); const x = a === b ? a + 2 : a; const k = lcm(x, b);
      return { q: `${x} ve ${b} sayılarını asal çarpanlarına ayırarak EKOK'larını bul.`, ans: `EKOK(${x}, ${b}) = ${k}`, check: cInt(k) }; },
    L => { const g = P([4, 6, 8, 9, 12]); const a = g * R(3, 7), b = g * R(3, 7) + g; const G = gcd(a, b), c = a / G + b / G;
      return { q: `${a} cm ve ${b} cm uzunluğundaki iki ip, hiç artmayacak şekilde eşit ve en uzun parçalara kesilecek. Bir parça kaç cm olur? Toplam kaç parça elde edilir?`, ans: `Bir parça ${G} cm, toplam ${c} parça`, check: cFirst2(G, c), how: 'Hem parça uzunluğu (EBOB) hem toplam parça sayısı doğru olmalı.' }; },
    L => { const a = P([6, 8, 9, 10, 12]), b = P([12, 15, 16, 18, 20]); const x = a === b ? a + 3 : a; const k = lcm(x, b), h = 9 + Math.floor(k / 60), m = k % 60;
      return { q: `Bir otobüs ${x} dakikada, diğeri ${b} dakikada bir duraktan kalkıyor. İkisi birlikte saat 09.00'da kalktıysa en erken saat kaçta yeniden birlikte kalkarlar?`, ans: `${k} dakika sonra, saat ${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`, check: s => { const v = ints(s); return (v.length >= 2 && v[v.length - 2] === h && v[v.length - 1] === m) || lastInt(s) === k; }, how: 'Saat ya da kaç dakika sonra olduğu doğru olmalı.' }; },
    L => { const a = R(20, L > 5 ? 150 : 80); const ps = primesUpTo(a - 1); const big = ps[ps.length - 1]; let sm = a + 1; while (!isPrime(sm)) sm++;
      return { q: `${a} sayısından küçük en büyük asal sayı ile ${a} sayısından büyük en küçük asal sayının toplamı kaçtır?`, ans: `${big} + ${sm} = ${big + sm}`, check: cInt(big + sm) }; },
    L => { const d = P([2, 3, 4, 5, 6, 9, 10]); const n = R(100, 9999); const ok = n % d === 0;
      return { q: `${n} sayısı ${d} ile tam bölünebilir mi? Bölünebilme kuralını kullanarak açıkla.`, ans: ok ? 'Evet, bölünür.' : `Hayır, bölünmez (kalan ${n % d}).`, check: cYes(ok) }; },
  ]);
  add(6, '6-us', 'Üslü ifadeler ve işlem önceliği', [
    L => { const a = R(2, 12), n = a > 6 ? R(2, 3) : R(2, 5); return { q: `${a}^${n} ifadesinin değeri kaçtır?`, ans: tr(a ** n), check: cInt(a ** n) }; },
    L => { const b = R(2, 9), c = R(2, 9), e = R(2, 9), d = e * R(2, 9), a = R(2, 9); const v = a * a + b * c - d / e;
      return { q: `${a}² + ${b} × ${c} − ${d} : ${e} işleminin sonucu kaçtır? İşlem önceliğine dikkat et.`, ans: String(v), check: cInt(v) }; },
    L => { const a = R(2, 15), b = R(2, 15), c = R(2, 9), d = R(2, 6); const v = (a + b) * c - d ** 2;
      return { q: `(${a} + ${b}) × ${c} − ${d}² işleminin sonucu kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const a = R(2, 5), m = R(2, 4), n = R(1, 3); const v = a ** m * a ** n; return { q: `${a}^${m} × ${a}^${n} işleminin sonucu kaçtır?`, ans: tr(v), check: cInt(v) }; },
    L => { const k = R(2, 6), x = R(1, 9); const v = 10 ** k * x; return { q: `${x} × 10^${k} ifadesinin değerini bul.`, ans: tr(v), check: cInt(v) }; },
  ]);
  add(6, '6-tam', 'Tam sayılar', [
    L => { const a = R(-60, 60), b = R(-60, 60); return { q: `${ng(a)} + ${ng(b)} işleminin sonucu kaçtır?`, ans: String(a + b), check: cInt(a + b) }; },
    L => { const a = R(-60, 60), b = R(-60, 60); return { q: `${ng(a)} − ${ng(b)} işleminin sonucu kaçtır?`, ans: String(a - b), check: cInt(a - b) }; },
    L => { const s = -R(1, 15), u = R(3, 20), d = R(2, 25); const v = s + u - d; return { q: `Sabah hava sıcaklığı ${s} °C idi. Öğlene kadar ${u} °C arttı, akşama kadar ${d} °C düştü. Akşam hava sıcaklığı kaç °C oldu?`, ans: `${v} °C`, check: cInt(v) }; },
    L => { const a = []; while (a.length < 5) { const x = R(-40, 40); if (!a.includes(x)) a.push(x); } const m = Math.min(...a); return { q: `${a.map(ng).join(', ')} tam sayılarından en küçüğü hangisidir?`, ans: String(m), check: cInt(m) }; },
    L => { const a = R(-30, 30); return { q: `Sayı doğrusunda ${ng(a)} sayısının sıfıra olan uzaklığı (mutlak değeri) ile ${ng(a)} sayısının ters işaretlisinin toplamı kaçtır?`, ans: String(Math.abs(a) - a), check: cInt(Math.abs(a) - a) }; },
  ]);
  add(6, '6-kesir', 'Kesirlerle işlemler', [
    L => { const b = R(2, 9), d = R(2, 9), a = R(1, b - 1), c = R(1, d - 1); return { q: `${a}/${b} + ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * d + c * b, b * d), check: cFrac(a * d + c * b, b * d) }; },
    L => { const b = R(2, 9), d = R(2, 9), a = R(1, 2 * b), c = R(1, 2 * d); return { q: `${a}/${b} × ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * c, b * d), check: cFrac(a * c, b * d) }; },
    L => { const b = R(2, 9), d = R(2, 9), a = R(1, 2 * b), c = R(1, 2 * d); return { q: `${a}/${b} ÷ ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * d, b * c), check: cFrac(a * d, b * c) }; },
    L => { const q = P([3, 4, 5, 6, 8, 10]), p = R(1, q - 1), N = q * R(10, 60); return { q: `${N} litre alan bir su deposunun ${p}/${q}'ü doludur. Depoda kaç litre su vardır?`, ans: `${N * p / q} litre`, check: cInt(N * p / q) }; },
    L => { const b = R(3, 9), d = R(2, 9), a = R(b + 1, 3 * b), c = R(1, d - 1); return { q: `${a}/${b} − ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * d - c * b, b * d), check: cFrac(a * d - c * b, b * d) }; },
  ]);
  add(6, '6-ondalik', 'Ondalık gösterim: çarpma ve bölme', [
    L => { const x = R(11, 99) / 10, y = R(2, 29) / 10; return { q: `${tr(x)} × ${tr(y)} işleminin sonucu kaçtır?`, ans: tr(r4(x * y)), check: cNum(r4(x * y)) }; },
    L => { const n = R(2, 9), k = R(11, 99); return { q: `${tr(k * n / 10)} ÷ ${n} işleminin sonucu kaçtır?`, ans: tr(k / 10), check: cNum(k / 10) }; },
    L => { const b = R(2, 9) / 10, q = R(2, 15); return { q: `${tr(r4(b * q))} ÷ ${tr(b)} işleminin sonucu kaçtır?`, ans: String(q), check: cNum(q) }; },
    L => { const x = R(1001, 99999) / 1000; const v = Math.round(x * 10) / 10; return { q: `${tr(x)} sayısını onda birler basamağına yuvarla.`, ans: tr(v), check: cNum(v) }; },
    L => { const p = R(15, 95) / 10 + R(0, 9) / 100, n = R(2, 12); return { q: `Kilogramı ${tr(p)} TL olan elmadan ${n} kg alan kişi kaç TL öder?`, ans: `${tr(r4(p * n))} TL`, check: cNum(r4(p * n)) }; },
  ]);
  add(6, '6-oran', 'Oran', [
    L => { const k = R(8, 25), e = R(8, 25); return { q: `Bir sınıfta ${k} kız ve ${e} erkek öğrenci vardır. Kız öğrencilerin sayısının erkek öğrencilerin sayısına oranı kaçtır? En sade biçimde yaz.`, ans: frac(k, e), check: cFrac(k, e) }; },
    L => { const a = R(1, 7), b = R(1, 7), N = (a + b) * R(10, 80); if (a === b) return null; const big = Math.max(a, b) * N / (a + b); return { q: `${N} TL, iki kardeş arasında ${a}:${b} oranında paylaştırılıyor. Payı büyük olan kardeş kaç TL alır?`, ans: `${big} TL`, check: cInt(big) }; },
    L => { const x = R(2, 5), y = R(2, 6), z = x * R(2, 6); return { q: `Bir kek tarifinde ${x} su bardağı una ${y} yumurta konuyor. ${z} su bardağı un kullanılırsa kaç yumurta gerekir?`, ans: String(y * z / x), check: cInt(y * z / x) }; },
    L => { const a = R(2, 9), b = R(2, 9), k = R(2, 12); return { q: `${a}/${b} = x/${b * k} ise x kaçtır?`, ans: String(a * k), check: cInt(a * k) }; },
  ]);
  add(6, '6-cebir', 'Cebirsel ifadeler', [
    L => { const a = R(2, 9), b = R(1, 20), x = R(1, 12); return { q: `x = ${x} için ${a}x + ${b} ifadesinin değeri kaçtır?`, ans: String(a * x + b), check: cInt(a * x + b) }; },
    L => { const a = R(2, 9), b = R(1, 15), c = R(1, 10), x = R(1, 10); const v = a * (x + b) - c; return { q: `x = ${x} için ${a}(x + ${b}) − ${c} ifadesinin değeri kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const k = R(2, 9), m = R(1, 20), x = R(2, 15); return { q: `"Bir sayının ${k} katının ${m} fazlası" ifadesini cebirsel olarak yaz. Sayı ${x} ise ifadenin değeri kaçtır?`, ans: `${k}x + ${m} → ${k * x + m}`, check: cInt(k * x + m), how: 'İfadenin değeri doğru olmalı.' }; },
    L => { const a = R(2, 9), b = R(1, 9), c = R(1, 9), d = R(1, 9), x = R(1, 9); const v = (a + c) * x + b - d; return { q: `${a}x + ${b} + ${c}x − ${d} ifadesini sadeleştir. Sonra x = ${x} için değerini bul.`, ans: `${a + c}x + ${b - d} → ${v}`, check: cInt(v), how: 'İfadenin değeri doğru olmalı.' }; },
  ]);
  add(6, '6-alan', 'Alan ölçme', [
    L => { const a = R(3, 30), h = R(2, 30); if ((a * h) % 2) return null; return { q: `Taban uzunluğu ${a} cm, bu tabana ait yüksekliği ${h} cm olan üçgenin alanı kaç cm²'dir?`, ans: `${a * h / 2} cm²`, check: cInt(a * h / 2) }; },
    L => { const a = R(3, 30), h = R(2, 25); return { q: `Taban uzunluğu ${a} cm, yüksekliği ${h} cm olan paralelkenarın alanı kaç cm²'dir?`, ans: `${a * h} cm²`, check: cInt(a * h) }; },
    L => { const [u, v, k] = P([['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['km²', 'hm²', 100], ['m²', 'cm²', 10000]]), x = R(2, 60); return { q: `${x} ${u} kaç ${v}'dir?`, ans: `${tr(x * k)} ${v}`, check: cInt(x * k) }; },
    L => { const a = R(3, 20), b = R(3, 25); return { q: `Alanı ${a * b} cm² olan dikdörtgenin bir kenarı ${a} cm ise diğer kenarı kaç cm'dir?`, ans: `${b} cm`, check: cInt(b) }; },
  ]);

  // ===================== 7. SINIF =====================
  add(7, '7-tam', 'Tam sayılarla çarpma, bölme ve üsler', [
    L => { const a = R(-15, 15) || 3, b = R(-15, 15) || -4; return { q: `${ng(a)} × ${ng(b)} işleminin sonucu kaçtır?`, ans: String(a * b), check: cInt(a * b) }; },
    L => { const b = P([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), q = R(-15, 15) || 6; return { q: `${ng(b * q)} ÷ ${ng(b)} işleminin sonucu kaçtır?`, ans: String(q), check: cInt(q) }; },
    L => { const a = R(2, 6), n = R(2, 5); const v = (-a) ** n; return { q: `(−${a})^${n} ifadesinin değeri kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const a = R(-9, 9) || 2, b = R(2, 9), d = P([2, 3, 4, 5]), c = -d * R(1, 9); const v = a * b + c / d; return { q: `${ng(a)} × ${b} + ${ng(c)} ÷ ${d} işleminin sonucu kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const a = R(2, 5), n = R(2, 4); const v = -(a ** n); return { q: `−${a}^${n} ifadesinin değeri kaçtır? (Dikkat: parantez yok!)`, ans: String(v), check: cInt(v) }; },
  ]);
  add(7, '7-rasyonel', 'Rasyonel sayılar', [
    L => { const b = R(2, 9), d = R(2, 9), a = -R(1, 2 * b), c = R(1, 2 * d); return { q: `${fq(a, b)} + ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * d + c * b, b * d), check: cFrac(a * d + c * b, b * d) }; },
    L => { const b = R(2, 9), d = R(2, 9), a = -R(1, 2 * b), c = R(1, 2 * d); return { q: `${fq(a, b)} × ${c}/${d} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * c, b * d), check: cFrac(a * c, b * d) }; },
    L => { const q = P([4, 5, 8, 20, 25, 40, 50]), p = R(1, q - 1); if (gcd(p, q) !== 1) return null; return { q: `${tr(p / q)} ondalık gösterimini kesir olarak yaz ve en sade biçime getir.`, ans: `${p}/${q}`, check: cFracOnly(p, q), how: 'Cevap kesir biçiminde olmalı.' }; },
    L => { const b = R(2, 9), d = R(2, 9), a = R(1, 2 * b), c = -R(1, 2 * d); return { q: `${a}/${b} ÷ ${fq(c, d)} işlemini yap, sonucu en sade biçimde yaz.`, ans: frac(a * d, b * c), check: cFrac(a * d, b * c) }; },
    L => { const p = R(1, 9), q = P([3, 9, 11]); if (gcd(p, q) !== 1 || p >= q) return null; const s = (p / q).toFixed(6).replace('.', ','); return { q: `${s.slice(0, 5)}… şeklinde devam eden devirli ondalık gösterimi kesir olarak yaz.`, ans: `${p}/${q}`, check: cFracOnly(p, q), how: 'Cevap kesir biçiminde olmalı.' }; },
  ]);
  add(7, '7-denklem', 'Eşitlik ve denklem', [
    L => { const a = R(2, 9), x = R(-10, 15), b = R(-20, 20); return { q: `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x + b} denklemini çöz. x kaçtır?`, ans: `x = ${x}`, check: cInt(x) }; },
    L => { const a = R(2, 8), b = R(1, 10), x = R(-5, 15); return { q: `${a}(x − ${b}) = ${a * (x - b)} denklemini çöz. x kaçtır?`, ans: `x = ${x}`, check: cInt(x) }; },
    L => { const k = R(2, 7), m = R(1, 15), x = R(2, 20); return { q: `Bir sayının ${k} katının ${m} eksiği ${k * x - m} ise bu sayı kaçtır? Denklem kurarak çöz.`, ans: String(x), check: cInt(x) }; },
    L => { const a = R(3, 9), c = R(1, a - 1), x = R(-8, 12), b = R(-15, 15), d = (a - c) * x + b; return { q: `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)} denklemini çöz. x kaçtır?`, ans: `x = ${x}`, check: cInt(x) }; },
    L => { const x = R(5, 40), y = R(2, 12); return { q: `Ali'nin yaşı kardeşinin yaşından ${y} fazladır. İkisinin yaşları toplamı ${2 * x + y} ise kardeşi kaç yaşındadır?`, ans: String(x), check: cInt(x) }; },
  ]);
  add(7, '7-oran', 'Oran-orantı ve yüzdeler', [
    L => { const a = R(2, 6), u = R(8, 45), c = R(3, 15); return { q: `${a} kg elma ${a * u} TL ise ${c} kg elma kaç TL'dir?`, ans: `${c * u} TL`, check: cInt(c * u) }; },
    L => { const a = R(2, 12), b = R(3, 20), c = P([2, 3, 4, 5, 6, 8, 10, 12].filter(x => (a * b) % x === 0 && x !== a)); if (!c) return null; return { q: `${a} işçi bir işi ${b} günde bitiriyor. Aynı hızda çalışan ${c} işçi bu işi kaç günde bitirir?`, ans: `${a * b / c} gün`, check: cInt(a * b / c) }; },
    L => { const N = 20 * R(5, 100), p = P([10, 15, 20, 25, 30, 40, 50]); const v = N * (100 - p) / 100; return { q: `Etiket fiyatı ${tr(N)} TL olan bir ürüne %${p} indirim yapılıyor. Ürünün yeni fiyatı kaç TL olur?`, ans: `${tr(v)} TL`, check: cInt(v) }; },
    L => { const N = 20 * R(5, 100), p = P([5, 10, 15, 20, 25, 30, 40]); const v = N * (100 + p) / 100; return { q: `Fiyatı ${tr(N)} TL olan bir ürüne %${p} zam yapılıyor. Ürünün yeni fiyatı kaç TL olur?`, ans: `${tr(v)} TL`, check: cInt(v) }; },
    L => { const S = P([100000, 200000, 250000, 500000, 1000000]), x = R(2, 20); const km = x * S / 100000; return { q: `1:${tr(S)} ölçekli bir haritada iki şehir arası ${x} cm'dir. Gerçek uzaklık kaç km'dir?`, ans: `${tr(km)} km`, check: cNum(km) }; },
  ]);
  const regN = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60];
  add(7, '7-cokgen', 'Açılar ve çokgenler', [
    L => { const n = R(3, 25); return { q: `${n} kenarlı bir çokgenin iç açılarının ölçüleri toplamı kaç derecedir?`, ans: `${(n - 2) * 180}°`, check: cInt((n - 2) * 180) }; },
    L => { const n = P(regN); return { q: `Düzgün ${n} kenarlı bir çokgenin bir iç açısının ölçüsü kaç derecedir?`, ans: `${180 - 360 / n}°`, check: cInt(180 - 360 / n) }; },
    L => { const n = P(regN); return { q: `Bir dış açısının ölçüsü ${360 / n}° olan düzgün çokgen kaç kenarlıdır?`, ans: `${n}`, check: cInt(n) }; },
    L => { const t = Math.random() < .5; const a = t ? R(1, 89) : R(1, 179); return { q: `${a}° lik açının ${t ? 'tümleri' : 'bütünleri'} kaç derecedir?`, ans: `${(t ? 90 : 180) - a}°`, check: cInt((t ? 90 : 180) - a) }; },
    L => { const a = R(30, 120), b = R(30, 120), c = R(30, Math.min(150, 330 - a - b)); const d = 360 - a - b - c; if (d <= 0 || d >= 180) return null; return { q: `Bir dörtgenin üç iç açısının ölçüleri ${a}°, ${b}° ve ${c}° dir. Dördüncü açının ölçüsü kaç derecedir?`, ans: `${d}°`, check: cInt(d) }; },
  ]);
  add(7, '7-daire', 'Çember ve daire (π = 3 al)', [
    L => { const r = R(2, 40); return { q: `Yarıçapı ${r} cm olan çemberin çevresi kaç cm'dir? (π = 3 alınız)`, ans: `${6 * r} cm`, check: cInt(6 * r) }; },
    L => { const r = R(2, 30); return { q: `Yarıçapı ${r} cm olan dairenin alanı kaç cm²'dir? (π = 3 alınız)`, ans: `${3 * r * r} cm²`, check: cInt(3 * r * r) }; },
    L => { const r = R(2, 20), a = P([30, 40, 45, 60, 72, 90, 120, 150, 180, 240, 270]); const v = 3 * r * r * a / 360; if (v !== Math.floor(v)) return null; return { q: `Yarıçapı ${r} cm, merkez açısı ${a}° olan daire diliminin alanı kaç cm²'dir? (π = 3 alınız)`, ans: `${v} cm²`, check: cInt(v) }; },
    L => { const r = R(2, 30), a = P([30, 45, 60, 90, 120, 180, 240, 300]); const v = 6 * r * a / 360; if (v !== Math.floor(v)) return null; return { q: `Yarıçapı ${r} cm olan bir çemberde ${a}° lik merkez açının gördüğü yayın uzunluğu kaç cm'dir? (π = 3 alınız)`, ans: `${v} cm`, check: cInt(v) }; },
    L => { const r = R(2, 40); return { q: `Çevresi ${6 * r} cm olan çemberin çapı kaç cm'dir? (π = 3 alınız)`, ans: `${2 * r} cm`, check: cInt(2 * r) }; },
  ]);

  // ===================== 8. SINIF =====================
  add(8, '8-asal', 'Çarpanlar, katlar, EBOB ve EKOK problemleri', [
    L => { const g = P([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]); let a, b; do { a = g * R(2, 12); b = g * R(2, 12); } while (gcd(a, b) !== g || a === b); return { q: `Kenar uzunlukları ${a} cm ve ${b} cm olan dikdörtgen bir karton, hiç artmayacak şekilde en büyük eş karelere bölünecek. Kaç kare elde edilir?`, ans: String((a / g) * (b / g)), check: cInt((a / g) * (b / g)) }; },
    L => { const a = R(4, 15), b = R(4, 15); if (a === b) return null; const k = lcm(a, b); return { q: `Boyutları ${a} cm ve ${b} cm olan dikdörtgen fayanslar aynı yönde yan yana dizilerek en küçük kare oluşturulacak. Bu karenin bir kenarı kaç cm olur?`, ans: `${k} cm`, check: cInt(k) }; },
    L => { const n = R(12, 120); const c = []; for (let i = 1; i <= n; i++) if (n % i === 0) c.push(i); return { q: `${n} sayısının kaç tane pozitif tam sayı böleni vardır? Bölenlerini çözüm alanına yaz.`, ans: `${c.join(', ')} → ${c.length} tane`, check: s => lastInt(s) === c.length || cSet(c)(s), how: 'Bölen sayısı doğru olmalı.' }; },
    L => { const a = R(3, 9), b = R(3, 12), r = R(1, Math.min(a, b) - 1); if (a === b) return null; const k = lcm(a, b); return { q: `Bir sepetteki yumurtalar ${a}'şerli ve ${b}'şerli sayıldığında her seferinde ${r} yumurta artıyor. Sepette en az kaç yumurta vardır?`, ans: String(k + r), check: cInt(k + r) }; },
    L => { let a, b; do { a = R(4, 30); b = R(4, 30); } while (gcd(a, b) !== 1 || a === b); return { q: `${a} ve ${b} sayıları aralarında asal mıdır? EBOB'larını bularak açıkla.`, ans: 'Evet, EBOB = 1 olduğu için aralarında asaldır.', check: cYes(true) }; },
  ]);
  add(8, '8-us', 'Üslü ifadeler', [
    L => { const a = R(2, 10), n = a > 5 ? R(1, 2) : R(1, 4); return { q: `${a}^(−${n}) ifadesinin değerini kesir olarak yaz.`, ans: `1/${a ** n}`, check: cFrac(1, a ** n) }; },
    L => { const a = P([2, 3, 5, 7]), m = R(-5, 9), n = R(-5, 9), k = R(1, 6); return { q: `${a}^${m} × ${a}^${n} ÷ ${a}^${k} işleminin sonucu ${a}'nin kaçıncı kuvvetidir?`, ans: String(m + n - k), check: cInt(m + n - k) }; },
    L => { const m = R(11, 99) / 10, n = R(3, 12); const N = Math.round(m * 10) * 10 ** (n - 1); return { q: `${tr(N)} sayısını bilimsel gösterimle yaz.`, ans: `${tr(m)} × 10^${n}`, check: cSci(m, n), how: 'a × 10^n biçiminde, 1 ≤ a < 10 olmalı.' }; },
    L => { const a = P([2, 3, 5, 10]), m = R(2, 5), n = R(2, 4); return { q: `(${a}^${m})^${n} ifadesi ${a}'nin kaçıncı kuvvetine eşittir?`, ans: String(m * n), check: cInt(m * n) }; },
    L => { const m = R(11, 99) / 10, n = R(2, 7); return { q: `${tr(m / 10 ** n).replace(/,?$/, '')} sayısını bilimsel gösterimle yaz.`, ans: `${tr(m)} × 10^−${n}`, check: cSci(m, -n), how: 'a × 10^n biçiminde, 1 ≤ a < 10 olmalı.' }; },
  ]);
  add(8, '8-karekok', 'Kareköklü ifadeler', [
    L => { const k = R(2, 30); return { q: `√${k * k} ifadesinin değeri kaçtır?`, ans: String(k), check: cInt(k) }; },
    L => { let n; do n = R(5, 400); while (Number.isInteger(Math.sqrt(n))); const a = Math.floor(Math.sqrt(n)); return { q: `√${n} hangi iki ardışık doğal sayı arasındadır?`, ans: `${a} ile ${a + 1} arasında`, check: cFirst2(a, a + 1) }; },
    L => { const a = R(2, 9), b = P([2, 3, 5, 6, 7, 10, 11]); return { q: `√${a * a * b} ifadesini a√b şeklinde yaz.`, ans: `${a}√${b}`, check: cRoot(a, b), how: 'Kök dışına çıkan sayı ve kök içindeki sayı doğru olmalı.' }; },
    L => { const b = P([2, 3, 5, 6, 7]), x = R(1, 6), y = R(1, 6); const v = x * y * b; return { q: `√${x * x * b} × √${y * y * b} işleminin sonucu kaçtır?`, ans: String(v), check: cInt(v) }; },
    L => { const b = P([2, 3, 5, 7]), x = R(1, 6), y = R(1, 6); return { q: `√${x * x * b} + √${y * y * b} işleminin sonucunu a√b şeklinde yaz.`, ans: `${x + y}√${b}`, check: cRoot(x + y, b), how: 'Sonuç a√b biçiminde ve doğru olmalı.' }; },
  ]);
  add(8, '8-ozdeslik', 'Cebirsel ifadeler ve özdeşlikler', [
    L => { const a = R(1, 12), b = R(1, 12); return { q: `a + b = ${a + b} ve a · b = ${a * b} ise a² + b² kaçtır?`, ans: String(a * a + b * b), check: cInt(a * a + b * b) }; },
    L => { const x = R(-6, 9), b = R(1, 9); return { q: `x = ${x} için (x + ${b})² ifadesinin değeri kaçtır?`, ans: String((x + b) ** 2), check: cInt((x + b) ** 2) }; },
    L => { const m = R(20, 80), d = R(1, 9); const a = m + d, b = m - d; return { q: `İki kare farkı özdeşliğini kullanarak ${a}² − ${b}² işlemini yap.`, ans: tr(a * a - b * b), check: cInt(a * a - b * b) }; },
    L => { const x = R(2, 12), y = R(1, x - 1); return { q: `x − y = ${x - y} ve x · y = ${x * y} ise x² + y² kaçtır?`, ans: String(x * x + y * y), check: cInt(x * x + y * y) }; },
    L => { const n = R(11, 99); return { q: `Tam kare özdeşliğini kullanarak ${n}² işlemini zihinden kolayca hesapla: (${n - (n % 10)} + ${n % 10})².`, ans: tr(n * n), check: cInt(n * n) }; },
  ]);
  add(8, '8-dogrusal', 'Doğrusal denklemler', [
    L => { const a = R(-5, 6) || 2, b = R(-10, 10), x = R(-5, 8); return { q: `y = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} doğrusu üzerindeki bir noktanın apsisi (x) ${x} ise ordinatı (y) kaçtır?`, ans: String(a * x + b), check: cInt(a * x + b) }; },
    L => { const x1 = R(-5, 5), y1 = R(-5, 5), dx = R(1, 6), dy = R(-8, 8); return { q: `A(${x1}, ${y1}) ve B(${x1 + dx}, ${y1 + dy}) noktalarından geçen doğrunun eğimi kaçtır?`, ans: frac(dy, dx), check: cFrac(dy, dx) }; },
    L => { const a = R(1, 6), x = R(-6, 6) || 3, b = -a * x; return { q: `y = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} doğrusunun x eksenini kestiği noktanın apsisi kaçtır?`, ans: String(x), check: cInt(x) }; },
    L => { const b = R(2, 6), c = R(-5, 9), a = R(1, 10); return { q: `(x + ${a}) / ${b} = ${c} denklemini çöz. x kaçtır?`, ans: `x = ${b * c - a}`, check: cInt(b * c - a) }; },
    L => { const s = R(10, 40), k = R(2, 8), t = R(2, 15); return { q: `Bir taksi açılışta ${s} TL, her kilometre için ${k} TL ücret alıyor. ${t} km yol giden bir yolcu kaç TL öder? (y = ${k}x + ${s})`, ans: `${s + k * t} TL`, check: cInt(s + k * t) }; },
  ]);
  add(8, '8-olasilik', 'Basit olayların olasılığı', [
    L => { const r = R(1, 12), m = R(1, 12), y = R(1, 12); const [ad, n] = P([['kırmızı', r], ['mavi', m], ['yeşil', y]]); return { q: `Bir torbada ${r} kırmızı, ${m} mavi ve ${y} yeşil bilye var. Rastgele çekilen bir bilyenin ${ad} olma olasılığı kaçtır?`, ans: frac(n, r + m + y), check: cFrac(n, r + m + y) }; },
    L => { const N = R(10, 40), k = R(2, 7); const c = Math.floor(N / k); return { q: `1'den ${N}'e kadar numaralandırılmış kartlardan rastgele biri çekiliyor. Çekilen kartın ${k}'nin katı olma olasılığı kaçtır?`, ans: frac(c, N), check: cFrac(c, N) }; },
    L => { const N = R(10, 40); const c = primesUpTo(N).length; return { q: `1'den ${N}'e kadar numaralandırılmış kartlardan rastgele biri çekiliyor. Çekilen kartın asal sayı olma olasılığı kaçtır?`, ans: frac(c, N), check: cFrac(c, N) }; },
    L => { const k = R(1, 5), d = P(['büyük', 'küçük']); const c = d === 'büyük' ? 6 - k : k - 1; if (!c) return null; return { q: `Bir zar atılıyor. Üst yüze ${k}'ten ${d} bir sayı gelme olasılığı kaçtır?`, ans: frac(c, 6), check: cFrac(c, 6) }; },
    L => { const a = R(2, 10), b = R(2, 10); return { q: `Bir sınıfta ${a} kız ve ${b} erkek öğrenci var. Rastgele seçilen bir öğrencinin erkek OLMAMA olasılığı kaçtır?`, ans: frac(a, a + b), check: cFrac(a, a + b) }; },
  ]);
  const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  add(8, '8-ucgen', 'Üçgenler ve Pisagor bağıntısı', [
    L => { const [a, b, c] = P(triples), k = R(1, 6); return { q: `Dik kenarları ${a * k} cm ve ${b * k} cm olan dik üçgenin hipotenüsü kaç cm'dir?`, ans: `${c * k} cm`, check: cInt(c * k) }; },
    L => { const [a, b, c] = P(triples), k = R(1, 6); return { q: `Hipotenüsü ${c * k} cm, bir dik kenarı ${a * k} cm olan dik üçgenin diğer dik kenarı kaç cm'dir?`, ans: `${b * k} cm`, check: cInt(b * k) }; },
    L => { const a = R(20, 100), b = R(20, 159 - a); return { q: `Bir üçgenin iki iç açısı ${a}° ve ${b}° dir. Üçüncü açısı kaç derecedir?`, ans: `${180 - a - b}°`, check: cInt(180 - a - b) }; },
    L => { const a = R(3, 20), b = R(3, 20); const n = 2 * Math.min(a, b) - 1; return { q: `İki kenarının uzunluğu ${a} cm ve ${b} cm olan bir üçgenin üçüncü kenarı tam sayı ise kaç farklı değer alabilir?`, ans: String(n), check: cInt(n) }; },
    L => { const [a, b, c] = P(triples), k = R(1, 5); return { q: `Boyu ${c * k} m olan bir merdiven, duvardan ${a * k} m uzağa yerleştiriliyor. Merdivenin üst ucu yerden kaç m yükseklikte duvara dayanır?`, ans: `${b * k} m`, check: cInt(b * k) }; },
  ]);
  add(8, '8-cisim', 'Geometrik cisimler (π = 3 al)', [
    L => { const a = R(2, 20), b = R(2, 20), c = R(2, 20); return { q: `Boyutları ${a} cm, ${b} cm ve ${c} cm olan dikdörtgenler prizmasının hacmi kaç cm³'tür?`, ans: `${a * b * c} cm³`, check: cInt(a * b * c) }; },
    L => { const a = R(2, 25); return { q: `Bir ayrıtı ${a} cm olan küpün yüzey alanı kaç cm²'dir?`, ans: `${6 * a * a} cm²`, check: cInt(6 * a * a) }; },
    L => { const r = R(1, 15), h = R(2, 30); return { q: `Taban yarıçapı ${r} cm, yüksekliği ${h} cm olan silindirin hacmi kaç cm³'tür? (π = 3 alınız)`, ans: `${3 * r * r * h} cm³`, check: cInt(3 * r * r * h) }; },
    L => { const a = R(2, 15), h = R(2, 25); return { q: `Taban ayrıtı ${a} cm, yüksekliği ${h} cm olan kare prizmanın yüzey alanı kaç cm²'dir?`, ans: `${2 * a * a + 4 * a * h} cm²`, check: cInt(2 * a * a + 4 * a * h) }; },
    L => { const r = R(1, 12), h = R(2, 25); return { q: `Taban yarıçapı ${r} cm, yüksekliği ${h} cm olan silindirin yanal alanı kaç cm²'dir? (π = 3 alınız)`, ans: `${6 * r * h} cm²`, check: cInt(6 * r * h) }; },
  ]);


  /* ---------- konu özetleri (ipucu penceresinde gösterilir) ---------- */
  const OZET = {
    '5-dogal': ['Bir rakamın basamak değeri = rakam × bulunduğu basamağın değeri. Ör: 4.582 sayısında 5 → 500.', 'Yuvarlama: Yuvarlanacak basamağın sağındaki rakam 5 ya da büyükse bir artır, küçükse aynı bırak; sağdaki basamaklar 0 olur.', 'Sayı örüntüsünde ardışık terimler arasındaki farkı bul: n. terim = ilk terim + (n − 1) × fark.'],
    '5-islem': ['Çarpmada çarpanların yeri değişse sonuç değişmez; alt alta çarparken basamakları kaydırmayı unutma.', 'Bölme: Bölünen = Bölen × Bölüm + Kalan; kalan her zaman bölenden küçüktür.', 'İşlem önceliği: önce parantez, sonra çarpma-bölme (soldan sağa), en son toplama-çıkarma.'],
    '5-kesir': ['Bir çokluğun a/b’si: önce b’ye böl, sonra a ile çarp. Ör: 24’ün 3/4’ü = 24 ÷ 4 × 3 = 18.', 'Kesirleri toplarken paydaları eşitle, sadece payları topla.', 'Bileşik kesri tam sayılı kesre çevir: payı paydaya böl; bölüm tam kısım, kalan yeni pay olur.', 'Karşılaştırma: paydaları eşitle; payı büyük olan kesir büyüktür.'],
    '5-ondalik': ['Ondalık sayıları toplarken/çıkarırken virgülleri alt alta hizala.', 'Bir sayının %p’si = sayı × p ÷ 100. Ör: 80’in %25’i = 20.', 'Kesri ondalığa çevirmek için paydayı 10, 100 ya da 1000 yap.'],
    '5-geo': ['Dikdörtgenin çevresi = 2 × (kısa kenar + uzun kenar); karenin çevresi = 4 × kenar.', 'Dikdörtgenin alanı = kısa kenar × uzun kenar; karenin alanı = kenar × kenar.', '1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm.'],
    '6-asal': ['Asal sayı: sadece 1’e ve kendisine bölünen, 1’den büyük doğal sayı (2, 3, 5, 7, 11, …). 1 asal değildir.', 'Bölünebilme: 2 → son rakam çift; 3 → rakamlar toplamı 3’ün katı; 5 → son rakam 0 ya da 5; 9 → rakamlar toplamı 9’un katı.', 'Asal çarpanlara ayırmak için sayıyı en küçük asal sayıdan başlayarak böl (bölen merdiveni).', 'EBOB: ortak asal çarpanların en küçük üslüleri çarpımı. EKOK: bütün asal çarpanların en büyük üslüleri çarpımı.', 'Eşit ve en büyük parçalara bölme → EBOB; birlikte tekrar etme → EKOK.'],
    '6-us': ['aⁿ: a sayısının n kez kendisiyle çarpımı. Ör: 2⁴ = 2·2·2·2 = 16.', 'İşlem önceliği: parantez → üs → çarpma-bölme → toplama-çıkarma.', 'Tabanları aynı üslü sayılar çarpılırken üsler toplanır: aᵐ · aⁿ = aᵐ⁺ⁿ.'],
    '6-tam': ['Aynı işaretli tam sayılar toplanırken mutlak değerler toplanır, işaret korunur.', 'Farklı işaretlilerde büyük mutlak değerden küçüğü çıkar, büyüğün işaretini koy.', 'Çıkarma = çıkanın ters işaretlisini ekleme: a − (−b) = a + b.', 'Sayı doğrusunda solda olan sayı daha küçüktür.'],
    '6-kesir': ['Toplama/çıkarma: paydaları EKOK ile eşitle, payları topla/çıkar.', 'Çarpma: pay × pay, payda × payda. Önce sadeleştirmek işi kolaylaştırır.', 'Bölme: birinci kesir aynen, ikinci kesir ters çevrilip çarpılır.', 'Sonucu her zaman en sade biçimde yaz.'],
    '6-ondalik': ['Ondalık çarpmada virgülleri yok sayıp çarp; sonuçta virgülden sonraki basamak sayısı çarpanlardakilerin toplamı kadar olur.', 'Ondalık bölmede bölen tam sayı olacak şekilde iki sayıyı da 10, 100 ile çarp.', 'Onda birlere yuvarlarken yüzde birler basamağına bak.'],
    '6-oran': ['Oran a/b şeklinde yazılır ve sadeleştirilir.', 'a:b oranında paylaştırmada toplam a + b parçaya bölünür; her parça = toplam ÷ (a + b).', 'Doğru orantıda biri kaç katına çıkarsa diğeri de o kadar katına çıkar.'],
    '6-cebir': ['Cebirsel ifadenin değeri: değişkenin yerine sayıyı koy, işlem önceliğiyle hesapla.', 'Benzer terimler (aynı değişkenli) toplanır: 3x + 2x = 5x.', 'Dağılma özelliği: a(x + b) = ax + ab.'],
    '6-alan': ['Üçgenin alanı = taban × yükseklik ÷ 2.', 'Paralelkenarın alanı = taban × yükseklik.', 'Alan birimleri 100’er 100’er büyür: 1 m² = 100 dm² = 10.000 cm².'],
    '7-tam': ['Çarpma/bölmede işaret kuralı: aynı işaretler → +, farklı işaretler → −.', 'Negatif sayının çift kuvveti pozitif, tek kuvveti negatiftir: (−2)⁴ = 16, (−2)³ = −8.', 'Dikkat: −2⁴ = −(2⁴) = −16; parantez yoksa üs sadece sayıya aittir.'],
    '7-rasyonel': ['Rasyonel sayılarla toplama/çıkarmada paydalar eşitlenir; işaret kuralları tam sayılardaki gibidir.', 'Ondalık gösterimi kesre çevir: virgülden sonraki basamak sayısı kadar 0’lı payda yaz, sonra sadeleştir. Ör: 0,25 = 25/100 = 1/4.', 'Devirli ondalık: 0,333… = 3/9 = 1/3.'],
    '7-denklem': ['Denklemi çözerken eşitliğin iki tarafına aynı işlemi uygula.', 'Bilinmeyenleri bir tarafta, sayıları diğer tarafta topla. Ör: 3x + 5 = 20 → 3x = 15 → x = 5.', 'Problemde bilinmeyene x de, cümleyi denkleme çevir.'],
    '7-oran': ['Doğru orantı: birim fiyatı bul, istenen miktarla çarp.', 'Ters orantı: işçi sayısı × gün sayısı sabittir.', '%p indirim → fiyat × (100 − p) ÷ 100; %p zam → fiyat × (100 + p) ÷ 100.', 'Ölçek 1:S ise haritadaki 1 cm gerçekte S cm’dir; 100.000 cm = 1 km.'],
    '7-cokgen': ['n kenarlı çokgenin iç açıları toplamı = (n − 2) × 180°.', 'Düzgün çokgenin bir dış açısı = 360° ÷ n; bir iç açısı = 180° − dış açı.', 'Tümler açılar toplamı 90°, bütünler açılar toplamı 180°.', 'Dörtgenin iç açıları toplamı 360°.'],
    '7-daire': ['Çemberin çevresi = 2 × π × r (π = 3 al).', 'Dairenin alanı = π × r².', 'Daire diliminin alanı = π × r² × (merkez açı ÷ 360).', 'Yay uzunluğu = 2 × π × r × (merkez açı ÷ 360).'],
    '8-asal': ['Eş karelere bölme, eşit parçalar → EBOB; bir araya gelince kare oluşturma, birlikte kalkma → EKOK.', 'Sayılar a ve b ile bölündüğünde hep r artıyorsa sayı = EKOK(a, b) + r.', 'EBOB’u 1 olan sayılara aralarında asal denir.', 'Bölen sayısını bulmak için 1’den başlayarak bölenleri çift çift yaz.'],
    '8-us': ['a⁻ⁿ = 1 / aⁿ. Ör: 2⁻³ = 1/8.', 'aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐ·ⁿ.', 'Bilimsel gösterim: a × 10ⁿ, 1 ≤ a < 10. Virgülü kaydırdığın basamak sayısı n olur.'],
    '8-karekok': ['√(a²) = a. Ör: √49 = 7.', 'Tam kare olmayan sayının karekökü iki ardışık doğal sayı arasındadır: 25 < 30 < 36 → 5 < √30 < 6.', 'a√b yazımı: kök içindeki en büyük tam kare çarpanı dışarı çıkar. Ör: √72 = √(36·2) = 6√2.', 'Toplamada kök içleri aynıysa katsayılar toplanır: 2√3 + 5√3 = 7√3.'],
    '8-ozdeslik': ['(a + b)² = a² + 2ab + b²; (a − b)² = a² − 2ab + b².', 'İki kare farkı: a² − b² = (a − b)(a + b).', 'a² + b² = (a + b)² − 2ab = (a − b)² + 2ab.'],
    '8-dogrusal': ['y = mx + n doğrusunda x yerine sayı koyarak y bulunur.', 'Eğim = (y₂ − y₁) ÷ (x₂ − x₁).', 'x eksenini kestiği nokta için y = 0 al.', 'Denklemi çözerken paydadan kurtulmak için iki tarafı paydayla çarp.'],
    '8-olasilik': ['Olasılık = istenen durum sayısı ÷ tüm durumların sayısı.', 'Olasılık 0 ile 1 arasındadır; kesin olay 1, imkânsız olay 0.', 'Bir olayın olmama olasılığı = 1 − olma olasılığı.'],
    '8-ucgen': ['Pisagor: dik üçgende hipotenüs² = dik kenar² + dik kenar².', 'Sık kullanılan üçlüler: 3-4-5, 5-12-13, 8-15-17, 7-24-25.', 'Üçgenin iç açıları toplamı 180°.', 'Üçgen eşitsizliği: |a − b| < c < a + b.'],
    '8-cisim': ['Dikdörtgenler prizmasının hacmi = a × b × c.', 'Küpün yüzey alanı = 6 × a².', 'Silindirin hacmi = π × r² × h; yanal alanı = 2 × π × r × h (π = 3 al).', 'Kare prizmanın yüzey alanı = 2a² + 4ah.'],
  };
  T.forEach(t => t.ozet = OZET[t.id] || []);
  // Yanlış defterindeki sorular için genel kontrol (cevaptaki son sayı ile karşılaştırır)
  function genericCheck(ans) {
    const a = String(ans);
    if (/^(evet|hayır)/i.test(a)) return cYes(/^evet/i.test(a));
    if (/√|10\^|,.*,|·/.test(a)) return () => false; // kök, bilimsel gösterim, liste, çarpanlar: kararı yapay zekâ verir
    const v = lastVal(a);
    return isNaN(v) ? () => false : s => near(lastVal(s), v);
  }

  /* ---------- dışa aç ---------- */
  // Bir bölüm için iki farklı soru üretir
  function makeLevel(topic, L) {
    const gens = topic.gens, out = [];
    const make = g => { for (let i = 0; i < 50; i++) { const q = g(L); if (q && q.check) return q; } return null; };
    const order = gens.map((g, i) => i).sort(() => Math.random() - .5);
    for (const i of order) { const q = make(gens[i]); if (q && !out.some(o => o.q === q.q)) out.push(q); if (out.length === 2) break; }
    while (out.length < 2) { const q = make(P(gens)); if (q && !out.some(o => o.q === q.q)) out.push(q); }
    return out;
  }
  // Aynı tohum (seed) ile her cihazda aynı soruları üretir (düello için)
  function withSeed(seed, fn) {
    const orig = Math.random; let a = seed >>> 0;
    Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = orig; }
  }
  function makeSet(topic, seed, n) {
    return withSeed(seed, () => { const out = []; let L = 1; while (out.length < n && L < 60) { for (const q of makeLevel(topic, L)) if (!out.some(o => o.q === q.q)) out.push(q); L++; } return out.slice(0, n); });
  }
  window.SORU_BANKASI = { konular: T, makeLevel, makeSet, genericCheck, siniflar: [5, 6, 7, 8] };
})();
