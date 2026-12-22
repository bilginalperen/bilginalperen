# Son Çiçek

2184 yılının Çorum'unda geçen 36 saniyelik, tek planlık 3B kısa film (Three.js, 1080×1920, 30 fps).

- Video: `output/son-cicek.mp4`, altyazı: `output/son-cicek.tr.srt`
- Rota, avcılar ve kamera: `src/film.js`; mekânlar: `src/world.js`; karakterler: `src/actors.js`; ışık ve renk: `src/main.js`
- Sesler: ElevenLabs (`eleven_v4`, "Hasan – Türkçe Hikâye Anlatıcısı"; müzik `eleven_music_v2_5`)

```bash
npm install
npm run still -- "6.8,12.4,31" 540   # kontrol kareleri
npm run render                        # output/video.mp4 (sessiz)
node scripts/mix.mjs                  # ses + altyazı -> output/son-cicek.mp4
```
