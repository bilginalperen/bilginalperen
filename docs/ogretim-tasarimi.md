# Ofiste Ergonomi: Öğretim Tasarımı Belgesi

**Hazırlayan bakış açısı:** Eğitim teknolojileri uzmanı
**Ürün:** 4 dk 16 sn'lik animasyonlu eğitim videosu (1920×1080, 30 fps, Türkçe seslendirme, SRT altyazı)
**Araçlar:** Motion Canvas 3.17 (animasyon), ElevenLabs `eleven_v4` (seslendirme), FFmpeg (ses birleştirme ve kodlama)

---

## 1. Analiz

| Başlık | Karar |
|---|---|
| **Hedef kitle** | Günün büyük bölümünü masa başında geçiren yetişkin çalışanlar: ofis, hibrit ve evden çalışanlar. Ön bilgi gerekmez. |
| **İhtiyaç** | Boyun, bel ve bilek rahatsızlıkları büyük ölçüde değiştirilebilir çalışma düzeninden kaynaklanır. Çalışanlar ilkeleri çoğunlukla "duymuştur" ama masasına uygulamaz. Asıl sorun bilgi eksikliğinden çok **aktarım** eksikliğidir. |
| **Ortam** | Kurum içi LMS, intranet veya e-posta bağlantısı. Kısa ve mobil uyumlu izleme. |
| **Kısıt** | Dikkat süresi ve iş yükü nedeniyle 5 dakikanın altında kalmak. |

## 2. Öğrenme hedefleri (gözlemlenebilir davranış olarak)

Video sonunda öğrenen:

1. Sandalyesini **yükseklik, derinlik ve sırt desteği** ölçütlerine göre ayarlar.
2. Ekranını **bir kol boyu mesafeye** ve **üst kenarı göz hizasında** olacak şekilde, **pencereye dik** konumlandırır.
3. Klavye ve fareyi **dirsek ≈ 90°, bilek düz, fare klavyenin yanında** olacak şekilde kullanır.
4. Gün içine **20-20-20 göz molası** ve **30–60 dakikada bir hareket molası** ekler.
5. Kendi çalışma ortamındaki bir sorunu tespit edip eldeki imkânlarla bir çözüm önerir. Bu hedef, senaryo bölümünde bir üst düzey olan uygulama ve analiz basamağına karşılık gelir.

## 3. Yetişkin öğrenmesi (andragoji) ilkeleri nasıl uygulandı?

Knowles'un andragoji varsayımları videonun her bölümüne bilinçli olarak yerleştirildi:

| Andragoji ilkesi | Videodaki karşılığı |
|---|---|
| **Bilme ihtiyacı (neden?)** | Açılışta "8 saat × 220 gün = 1.760 saat" hesabı ve öğrenenin kendi ağrılarını düşünmeye davet edilmesi. Konu öğrenenin kendi hayatına bağlanır. |
| **Öz-yönelim** | "Size kurallar ezberletmeyeceğiz", "İsterseniz durdurun ve deneyin". Öğrenen kontrolü elinde tutar. |
| **Deneyimin kaynak olması** | "Siz deneyimli bir çalışansınız" mesajı ve her adımda "kendi masanızı düşünün" çağrısı. |
| **Hazır bulunuşluk** | İçerik doğrudan günlük işe (masa, ekran, klavye) dönüktür, kuram anlatılmaz. |
| **Problem merkezlilik** | Hibrit çalışan "Elif" senaryosu: mutfak masası + dizüstü sorunu, önce soru ve düşünme molası, sonra çözüm. |
| **İçsel motivasyon** | Konfor, sağlık ve "pahalı ekipman gerekmez" mesajı. Ceza ya da zorunluluk dili kullanılmadı. |

Ek olarak, **Gagné'nin 9 öğretim olayı** iskelet olarak kullanıldı: dikkat çekme (hesap), hedefleri bildirme, ön bilgiyi hatırlatma (ağrı deneyimi), içeriği sunma (4 modül), rehberlik (açı ve ölçü göstergeleri), performans (senaryo + durdur/düşün), geri bildirim (çözümlerin gösterilmesi), değerlendirme (eylem görevi), kalıcılık ve aktarım ("bugün tek bir değişiklik + 1 hafta sonra değerlendir").

## 4. Çoklu ortam tasarımı (Mayer ilkeleri)

| İlke | Uygulama |
|---|---|
| **Bölümleme (segmenting)** | 4 modül (Sandalye → Ekran → Klavye ve fare → Hareket) + senaryo + özet. Sol üstte bölüm göstergesi (●●▬●) yer alır. |
| **İşaretleme (signaling)** | Etkin adım kartının vurgulanması, ✓ ile tamamlama, turuncu açı yayları, ölçü çizgileri, nabız gibi atan ağrı noktaları. |
| **Uyum ve gereksizlik (coherence ve redundancy)** | Ekranda anlatımın tamamı değil, yalnızca anahtar sözcükler yer alır. Arka plan müziği ve süs öğesi kullanılmadı. Altyazı, açılıp kapatılabilir SRT olarak ayrı verildi. |
| **Kipler (modality)** | Açıklamalar seslendirmeyle, kavramlar görselle verilir. |
| **Zamansal eşleşme (temporal contiguity)** | Her animasyon, ElevenLabs'in döndürdüğü **kelime düzeyindeki zaman damgalarıyla** senkronlanır. Örneğin "yastık" kelimesi söylendiği anda bel yastığı belirir. |
| **Kişiselleştirme** | "Siz" diliyle sıcak ve sohbet havasında anlatım. Kurumsal ve soğuk dil kullanılmadı. |
| **Ses ilkesi** | İnsan sesine yakın, sıcak ve anlaşılır bir Türkçe ses (ElevenLabs "Elara") seçildi. |

## 5. Görsel kararlar

- **Tamamen kodla çizilmiş, düz (flat) vektör illüstrasyon.** Telif riski yoktur, her öğe parametriktir. Figürün eklemleri bir "poz" sinyalinden okunur. Böylece kambur oturuştan doğru oturuşa geçiş akıcı bir animasyonla gösterilir ve diz/dirsek açıları **canlı olarak hesaplanıp** ekrana yazılır.
- **Yan görünüş + gerektiğinde üstten görünüş.** Mesafe ve yükseklik yan görünüşte, pencere ve fare konumu üstten görünüşte anlaşılır.
- **Renk dili:** petrol mavisi (ana), turuncu (dikkat ve ölçü), yeşil (doğru), kırmızı (risk). Kırmızı/yeşil ayrımı tek başına kullanılmadı, her zaman ✓/✕ simgesiyle birlikte verildi (renk körlüğü erişilebilirliği).
- **Tipografi:** Inter / Inter Display. Ekran okunabilirliği yüksek, Türkçe karakter desteği tam.
- Simgeler için sistemdeki Noto Color Emoji kullanıldı (💺 🖥️ ⌨️ 🚶).

## 6. Akış (storyboard)

| # | Sahne | Süre | İçerik |
|---|---|---|---|
| 1 | Giriş | 33 sn | Başlık → 8 × 220 = 1.760 saat → ağrı noktaları (boyun, bel, bilek) → "küçük ayarlar, büyük fark" |
| 2 | Hedefler | 28 sn | 4 öğrenme hedefi, deneyim vurgusu, "durdurun ve deneyin" |
| 3 | Sandalye | 37 sn | Yükseklik (diz açısı, ayak desteği) → derinlik (2–3 parmak) → sırt (bel yastığı) |
| 4 | Ekran | 31 sn | Kol uzatma testi (50–70 cm) → üst kenar göz hizası, bakış hafif aşağı → üstten görünüş: pencereye dik |
| 5 | Klavye ve fare | 23 sn | Omuz gevşek, dirsek ≈ 90° → bilek: yukarı ✕, aşağı ✕, düz ✓ → fare klavyenin yanında |
| 6 | Hareket | 29 sn | "En iyi duruş, bir sonraki duruşunuzdur" → 20-20-20 → kalk, esne, yürü, su |
| 7 | Senaryo | 42 sn | Elif + dizüstü → soru + **6 sn düşünme molası** → kitaplarla yükseltme, ayrı klavye, bel desteği |
| 8 | Özet ve eylem | 33 sn | 4 ilke kartı → "Bugünün görevi" (seç, uygula, 1 hafta sonra değerlendir) → sağlık notu → kapanış |

## 7. Değerlendirme önerisi (Kirkpatrick)

Video tek başına kullanılabilir. LMS'e konulacaksa şu ölçümler önerilir:

- **Düzey 1 (tepki):** 3 soruluk memnuniyet anketi.
- **Düzey 2 (öğrenme):** 5 soruluk senaryo temelli sınav. Örnek: "Ekranınızın üst kenarı göz hizanızın 10 cm üstünde. Ne yaparsınız?"
- **Düzey 3 (davranış):** 1 hafta sonra otomatik e-posta ile öz değerlendirme kontrol listesi. Bu adım videodaki "1 hafta sonra değerlendirin" göreviyle eşleşir.

## 8. Açık kalan noktalar ve verdiğim kararlar

| Belirsizlik | Kararım | Gerekçe |
|---|---|---|
| Video süresi | ~4 dk | Mikro öğrenme; yetişkinlerin iş akışını bölmeden izleyebileceği uzunluk |
| Dil ve hitap | Türkçe, "siz" | Kurumsal ama sıcak; yetişkine saygılı |
| Ses | ElevenLabs "Elara" (kadın, eğitim/belgesel tonu), `eleven_v4` | Doğal Türkçe vurgu; kelime zaman damgası sağlıyor |
| Müzik | Yok | Mayer uyum ilkesi; dikkat dağıtmaması için |
| Altyazı | Ayrı `.srt` | Erişilebilirlik (işitme engelli, sessiz ortamda izleme); görsel içeriği kapatmaması için gömülü değil |
| Sayısal değerler | 50–70 cm, ~90°, 2–3 parmak, 20-20-20, 30–60 dk | Yaygın kabul gören genel ergonomi önerileri; kesin tıbbi reçete olarak sunulmadı |
| Tıbbi sorumluluk | Kapanışta "ağrı sürüyorsa sağlık profesyoneline danışın" notu | Eğitim, tanı ya da tedavi yerine geçmez |
| Ekipman | "Pahalı ekipman gerekmez" vurgusu | Hibrit çalışanlar ve bütçe kısıtı için kapsayıcılık |
| Karakter adı | "Elif" | Kurgusaldır; gerçek bir kişiyi temsil etmez |

## 9. Geliştirme önerileri (sonraki sürüm)

- Senaryodan sonra LMS'te etkileşimli bir "masamı kontrol et" listesi (H5P ya da SCORM).
- Ayakta çalışma masası ve çift monitör için ek mikro modüller.
- İngilizce seslendirme: aynı metin ElevenLabs ile üretilip `npm run timeline` ile yeniden senkronlanabilir.
