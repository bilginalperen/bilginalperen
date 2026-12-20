# Ofiste Ergonomi: Eğitim Videosu (Motion Canvas)

Yetişkin öğrenenler için, eğitim teknolojileri bakış açısıyla tasarlanmış **4 dk 16 sn**'lik animasyonlu eğitim videosu.

- 🎬 **Video:** [`output/ofiste-ergonomi.mp4`](output/ofiste-ergonomi.mp4) (1920×1080, 30 fps, H.264 + AAC)
- 💬 **Altyazı:** [`output/ofiste-ergonomi.tr.srt`](output/ofiste-ergonomi.tr.srt)
- 📐 **Öğretim tasarımı belgesi:** [`docs/ogretim-tasarimi.md`](docs/ogretim-tasarimi.md)
- 🎙️ **Seslendirme metni:** [`src/data/narration.json`](src/data/narration.json)

## Yapı

```
src/
  project.ts            # Motion Canvas projesi (8 sahne + anlatım sesi)
  scenes/               # s1_giris … s8_kapanis
  lib/
    figure.tsx          # Parametrik oturan figür (pozlar arası geçiş)
    workstation.tsx     # Sandalye, masa, monitör, klavye (sinyallerle ayarlanır)
    ui.tsx, steps.tsx   # Bölüm göstergesi, kartlar, açı yayı, ölçü çizgisi…
    timing.ts           # Seslendirmeye senkron yardımcıları: at(t)
  data/
    narration.json      # Metin ('|' = animasyon ipucu sınırı)
    cues_raw.json       # ElevenLabs kelime zaman damgalarından çıkarılan ipuçları
    timeline.json       # Üretilen sahne süreleri ve ipucu zamanları
audio/raw/              # ElevenLabs sahne klipleri (mp3)
scripts/
  build_timeline.py     # Klipleri birleştirir, düşünme molaları ekler, SRT üretir
  render.mjs            # Headless Chromium ile Motion Canvas render'ı
```

## Çalıştırma

```bash
npm install
npm run timeline        # audio/narration.wav + src/data/timeline.json + SRT
npm start               # Motion Canvas editörü: http://localhost:9000
npm run render          # output/project.mp4 (final, sesli)
node scripts/render.mjs preview 2   # 2 fps kontrol kareleri (output/project/)
```

Gereksinimler: Node 18+, Python 3, FFmpeg, Playwright + Chromium (yalnızca `render` komutu için).

## Seslendirme

ElevenLabs `eleven_v4` modeli ve "Elara" (Türkçe, eğitim/belgesel tonu) sesi kullanıldı. Her sahne tek klip olarak üretildi. API'nin döndürdüğü kelime düzeyindeki zaman damgaları `cues_raw.json` dosyasına işlendi ve animasyonlar bu zamanlara bağlandı. Metin değişirse yapılacaklar şunlar:

1. İlgili sahneyi ElevenLabs'te yeniden üretin ve `audio/raw/<sahne>.mp3` dosyasına kaydedin.
2. `cues_raw.json` içindeki ipucu ve işaretçi zamanlarını güncelleyin.
3. `npm run timeline` ve `npm run render` komutlarını çalıştırın.
