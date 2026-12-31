const EPOSTA = 'info@bageducation.com.tr';
const $ = s => document.querySelector(s);

/* tablolar kaydırdıkça yavaşça yaklaşır */
const ust = $('#ust'), resimler = [...document.querySelectorAll('.tablo > .resim')], sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
let bekle = false;
function kay() {
  bekle = false; ust.classList.toggle('dolu', scrollY > innerHeight * .7);
  if (!sakin) resimler.forEach(r => { const k = r.parentElement.getBoundingClientRect(); if (k.top < innerHeight && k.bottom > 0) r.style.transform = `scale(${1.02 + .08 * Math.min(1, Math.max(0, (innerHeight - k.top) / (innerHeight + k.height)))})`; });
}
addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(kay); } }, { passive: true }); kay();

/* ---------- sınavlar ---------- */
const SINAV = [
  { ad: 'AP', baslik: 'Üniversite düzeyindeki dersi lisede al.', olcek: 'Advanced Placement. Puan 1 ile 5 arasında.', soru: '<i>f(x) = x² · ln x</i> ise <i>f′(1)</i> kaçtır?', sik: ['0', '1', '2', 'e'], d: 1, neden: 'Çarpım kuralı: f′(x) = 2x · ln x + x. ln 1 = 0 olduğu için geriye 1 kalır.' },
  { ad: 'SAT', baslik: 'Okuma, yazma ve matematik tek sınavda.', olcek: 'ABD başvurularında kullanılır. Puan 400 ile 1600 arasında.', soru: '<span lang="en">If 3x + 7 = 22, what is the value of 6x + 5?</span>', sik: ['15', '30', '35', '49'], d: 2, neden: '3x = 15 ise 6x = 30, 5 eklenince 35. x\'i ayrıca bulmaya gerek yok; SAT bu tür kısa yolları ödüllendirir.' },
  { ad: 'TOEFL', baslik: 'Kampüste kullanacağın akademik İngilizce.', olcek: 'Ocak 2026\'dan beri puan 1 ile 6 arasında. Geçiş döneminde 0-120 karşılığı da verilir.', soru: '<span lang="en">“The route of the storks is remarkably <b>consistent</b> from year to year.” The word “consistent” is closest in meaning to…</span>', sik: ['rapid', 'unchanging', 'dangerous', 'visible'], d: 1, neden: '“From year to year” ipucu verir: rota her yıl aynı kalıyor, yani “unchanging”.' },
  { ad: 'IELTS', baslik: 'Okuma, dinleme, yazma ve yüz yüze konuşma.', olcek: 'Puan 0 ile 9 arasında, yarım puan aralıklarla.', soru: '<span lang="en">“White storks gain height by circling in rising warm air, then glide for long distances with little effort.”<br><br><b>Statement:</b> White storks travel faster when gliding than when flapping.</span>', sik: ['True', 'False', 'Not Given'], d: 2, neden: 'Metin az çaba harcadıklarını söylüyor, hızlarını karşılaştırmıyor. Doğru cevap “Not Given”.' },
];
const adlar = $('.afis'), panel = $('#panel');
function sinavAc(k, odak) {
  const s = SINAV[k];
  [...adlar.children].forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; if (j === k && odak) b.focus(); });
  panel.setAttribute('aria-labelledby', 'sek' + k);
  panel.innerHTML = `<h3>${s.baslik}</h3><p class="olcek">${s.olcek}</p><p class="soru">${s.soru}</p><div class="sik">${s.sik.map(x => `<button type="button">${x}</button>`).join('')}</div><p class="aciklama" aria-live="polite"></p>`;
  const bs = [...panel.querySelectorAll('.sik button')];
  bs.forEach((b, j) => b.onclick = () => {
    bs.forEach(x => x.disabled = true); bs[s.d].classList.add('dogru'); if (j !== s.d) b.classList.add('yanlis');
    panel.querySelector('.aciklama').textContent = (j === s.d ? 'Doğru. ' : 'Bu sefer olmadı. ') + s.neden;
  });
}
SINAV.forEach((s, k) => {
  const b = document.createElement('button'); b.type = 'button'; b.id = 'sek' + k; b.innerHTML = `<img src="img/${s.ad.toLowerCase()}.webp" alt="" loading="lazy"><span>${s.ad}</span>`; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
  b.onclick = () => sinavAc(k);
  b.onkeydown = e => { const y = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (y) { e.preventDefault(); sinavAc((k + y + 4) % 4, true); } };
  adlar.append(b);
});
sinavAc(0);

/* ---------- rota bulucu ---------- */
const SORU = [
  ['Nerede okumak istiyorsun?', ['ABD', 'Birleşik Krallık', 'Avrupa ya da Kanada', 'Henüz karar vermedim']],
  ['Kaçıncı sınıftasın?', ['9. sınıf', '10. sınıf', '11. sınıf', '12. sınıf']],
  ['En çok nerede desteğe ihtiyacın var?', ['İngilizce', 'Matematik ve fen gibi dersler', 'Sınav tekniği ve süre', 'Nereden başlayacağımı bilmiyorum']],
];
const NEDEN = {
  SAT: 'ABD üniversitelerinin bir kısmı zorunlu tutar, bir kısmı isteğe bağlı bırakır.',
  AP: ['Seçtiğin bölüme yakın bir AP dersi başvurunu güçlendirir.', 'Birçok üniversite lise diplomasının yanında ek akademik sonuç ister; AP bunlardan biridir.'],
  IELTS: 'İngilizce yeterliğini gösterir, Birleşik Krallık\'ta çok yaygındır.',
  TOEFL: 'İngilizce yeterliğini gösterir, ABD\'de çok yaygındır.',
  'TOEFL ya da IELTS': 'İngilizce yeterliğini gösterir. Üniversitenin kabul ettiğini seç.',
};
const ZAMAN = ['Vaktin bol. Bu yıl temeli kur, sınav tarihini sonra seç.', 'Bu yıl ilk denemeni çöz ve hangi AP dersini alacağına karar ver.', 'Sınavlarını bu yıl bitirmeyi hedefle, başvuru dönemine rahat girersin.', 'Önce başvuru son tarihlerini yaz, sınavlarını onlara göre sırala.'];
const cevap = [], sohbet = $('#sohbet');
function rotaHesapla([ulke, , ihtiyac]) {
  let r = [['SAT', 'AP', 'TOEFL'], ['IELTS', 'AP'], ['TOEFL ya da IELTS', 'AP'], ['TOEFL ya da IELTS', 'SAT', 'AP']][ulke];
  const one = ihtiyac === 0 ? r.find(x => /TOEFL|IELTS/.test(x)) : ihtiyac === 1 ? 'AP' : null;
  return one ? [one, ...r.filter(x => x !== one)] : r;
}
function rotaCiz(odak) {
  const a = cevap.length;
  if (a < 3) {
    sohbet.innerHTML = `<h2 tabindex="-1">${SORU[a][0]}</h2>${a ? '' : '<p>Üç soruda hangi sınavlarla başlayacağını birlikte bulalım.</p>'}<div class="sec">${SORU[a][1].map((x, k) => `<button type="button">${a ? '' : `<img src="img/ulke${k}.webp" alt="">`}<span>${x}</span></button>`).join('')}</div><div class="adim"><span>Soru ${a + 1} / 3</span>${a ? '<button type="button" class="duz">Geri dön</button>' : ''}</div>`;
    sohbet.querySelectorAll('.sec button').forEach((b, k) => b.onclick = () => { cevap.push(k); rotaCiz(true); });
    const g = sohbet.querySelector('.duz'); if (g) g.onclick = () => { cevap.pop(); rotaCiz(true); };
  } else {
    const r = rotaHesapla(cevap), ap = cevap[0] === 0 ? 0 : 1;
    const mesaj = `Merhaba, Bagie sitesinde rotamı çıkardım. Hedef: ${SORU[0][1][cevap[0]]}. Sınıf: ${SORU[1][1][cevap[1]]}. Destek: ${SORU[2][1][cevap[2]]}. Önerilen sıra: ${r.join(', ')}.`;
    sohbet.innerHTML = `<h2 tabindex="-1">Rotan hazır.</h2><p>${ZAMAN[cevap[1]]}</p><ol class="durak">${r.map(x => `<li><b>${x}</b>${x === 'AP' ? NEDEN.AP[ap] : NEDEN[x]}</li>`).join('')}</ol><p>Bu bir ilk öneri. Kesin şartı her zaman üniversitenin kendi sayfası belirler.</p><div class="adim"><a class="dugme koyu" href="mailto:${EPOSTA}?subject=${encodeURIComponent('Bagie rotam')}&body=${encodeURIComponent(mesaj)}">Rotamı e-postayla gönder</a><button type="button" class="duz">Baştan başla</button></div>`;
    sohbet.querySelector('.duz').onclick = () => { cevap.length = 0; rotaCiz(true); };
  }
  if (odak) sohbet.querySelector('h2').focus({ preventScroll: true });
}
rotaCiz();
