# Damla'nın Yolculuğu: Su Döngüsü

6-9 yaş için sözsüz ve yazısız çizgi film. 4 dk 45 sn, 1920×1080, 30 fps.

- **Video:** [`output/damla-su-dongusu.mp4`](output/damla-su-dongusu.mp4)

## Sahneler

| Süre | Olay | Öğretilen |
|---|---|---|
| 0:00 | Gün doğumu, Damla ile tanışma | |
| 0:24 | Deniz altında kovalamaca | |
| 0:52 | Güneş ısıtır, Damla buhar olur, tuz denizde kalır | Buharlaşma |
| 1:26 | Yükselir, üşür, toz tanesine tutunur, bulut oluşur | Yoğuşma |
| 1:58 | Rüzgâr bulutu karaya taşır | Rüzgârın görevi |
| 2:28 | Yağmur yağar, su köklere iner, çiçekler açar | Yağış, bitkinin su alması |
| 3:04 | Damla kar tanesi olur | Donma |
| 3:32 | Erir; dere, şelale, nehir | Erime, akış |
| 4:10 | Denizde kavuşma | |
| 4:22 | Bütün döngü tek resimde | Döngünün tamamı |

Büyüteç ve termometre dört hâl değişiminde de çıkar; sıcaklıkla taneciklerin hareketini birlikte gösterir.

## Yeniden üretme

Gerekenler: Node 18+, ffmpeg, fluidsynth, `fluid-soundfont-gm`, Python 3 (numpy, scipy).

```bash
npm install
npm run render     # build/video.mp4
npm run audio      # build/audio.wav
ffmpeg -i build/video.mp4 -i build/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k \
  -movflags +faststart output/damla-su-dongusu.mp4
node src/render.js stills 60,120 kontrol.png   # istenen saniyelerden kontrol kareleri
```

Sahne süreleri `src/timeline.json` dosyasında, karakterler `src/chars.js` içinde. Müzik özgün bir MIDI beste, efektler ve karakter sesleri koddan sentezlenir. Çalgı sesleri MIT lisanslı FluidR3 GM.
