#!/usr/bin/env python3
"""Seslendirme kliplerinden tek bir anlatım parçası, sahne zaman çizelgesi ve SRT altyazı üretir.

Girdi : src/data/narration.json, src/data/cues_raw.json, audio/raw/<sahne>.mp3
Çıktı : audio/narration.wav, src/data/timeline.json, output/ofiste-ergonomi.tr.srt
"""
import json, re, subprocess, wave, math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
SR = 48000
LEAD = 0.7   # sahne geçişi için baştaki sessizlik (sn)
TAIL = 1.0   # sahne sonundaki nefes payı (sn)
# Düşünme molaları: {sahne: [(ipucu_indeksi_sonrası, süre)]}
PAUSES = {"s7_senaryo": [(1, 6.0)], "s8_kapanis": [(5, 1.2)]}
EXTRA_TAIL = {"s8_kapanis": 4.0}

narr = json.loads((ROOT / "src/data/narration.json").read_text())
raw = json.loads((ROOT / "src/data/cues_raw.json").read_text())

def decode(path):
    return subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1",
                           "-ar", str(SR), "-"], check=True, capture_output=True).stdout

def silence(sec):
    return b"\x00\x00" * int(round(sec * SR))

def ceil_frame(t):
    return math.ceil(t * FPS - 1e-6) / FPS

pcm = bytearray()
timeline = {"fps": FPS, "scenes": {}, "order": []}
srt = []
t0 = 0.0
for sc in narr["scenes"]:
    sid = sc["id"]
    r = raw[sid]
    audio = decode(ROOT / f"audio/raw/{sid}.mp3")
    speech = len(audio) / 2 / SR
    cues = r["cues"]
    texts = [c.strip() for c in sc["text"].split("|")]
    assert len(texts) == len(cues), (sid, len(texts), len(cues))
    pauses = dict(PAUSES.get(sid, []))
    # Klibi duraklama noktalarından böl
    seg = bytearray(silence(LEAD))
    shift = []  # her ipucu için kayma
    offset = LEAD
    cut_prev = 0.0
    for i, c in enumerate(cues):
        shift.append(offset)
        if i in pauses and pauses[i] > 0:
            cut = cues[i + 1] - 0.08 if i + 1 < len(cues) else speech
            a, b = int(cut_prev * SR) * 2, int(cut * SR) * 2
            seg += audio[a:b]
            seg += silence(pauses[i])
            offset += pauses[i]
            cut_prev = cut
    seg += audio[int(cut_prev * SR) * 2:]
    total = ceil_frame(len(seg) / 2 / SR + TAIL + EXTRA_TAIL.get(sid, 0))
    seg += silence(total - len(seg) / 2 / SR)
    seg = seg[: int(round(total * SR)) * 2]
    def shifted(t):
        # bir zaman noktasını kayma ile eşle
        idx = max(i for i, c in enumerate(cues) if c <= t + 1e-6)
        return round(t + shift[idx], 3)
    sc_cues = [round(c + shift[i], 3) for i, c in enumerate(cues)]
    markers = {k: shifted(v) for k, v in r.get("markers", {}).items()}
    speech_end = round(speech + offset, 3)
    pause_marks = {f"pause{i}": round(cues[i + 1] - 0.08 + shift[i], 3) for i in pauses if pauses[i] > 0}
    markers.update(pause_marks)
    timeline["scenes"][sid] = {"duration": total, "cues": sc_cues, "markers": markers,
                               "speechEnd": speech_end, "start": round(t0, 3)}
    timeline["order"].append(sid)
    # Altyazı: her ipucunu cümlelere böl, süreyi karakter oranına göre dağıt
    for i, txt in enumerate(texts):
        s = sc_cues[i]
        e = (sc_cues[i + 1] - (pauses.get(i, 0) or 0)) if i + 1 < len(texts) else speech_end
        e -= 0.05
        parts = [p.strip() for p in re.split(r"(?<=[.!?…:;])\s+", txt) if p.strip()]
        # çok kısa parçaları birleştir
        merged = []
        for p in parts:
            if merged and (len(merged[-1]) < 30 or len(p) < 18) and len(merged[-1]) + len(p) < 84:
                merged[-1] += " " + p
            else:
                merged.append(p)
        tot = sum(len(p) for p in merged)
        cur = s
        for p in merged:
            d = (e - s) * len(p) / tot
            srt.append((t0 + cur, t0 + cur + d, p))
            cur += d
    pcm += seg
    t0 += total

timeline["total"] = round(t0, 3)
(ROOT / "src/data/timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))

tmp = ROOT / "audio/_narration_raw.wav"
with wave.open(str(tmp), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(pcm))
# Yayın standardına yakın ses seviyesi (-16 LUFS), stereo 48 kHz
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", str(SR), "-ac", "2", str(ROOT / "audio/narration.wav")], check=True)
tmp.unlink()

def fmt(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

def wrap(text, width=44):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        if len(cur) + len(wd) + 1 > width and cur:
            lines.append(cur); cur = wd
        else:
            cur = (cur + " " + wd).strip()
    lines.append(cur)
    if len(lines) > 2:  # dengeli iki satır
        half = len(text) // 2
        cut = text.rfind(" ", 0, half + 8)
        lines = [text[:cut], text[cut + 1:]]
    return "\n".join(lines)

out = ROOT / "output"; out.mkdir(exist_ok=True)
with open(out / "ofiste-ergonomi.tr.srt", "w") as f:
    for i, (s, e, t) in enumerate(srt, 1):
        f.write(f"{i}\n{fmt(s)} --> {fmt(e)}\n{wrap(t)}\n\n")
print(f"Toplam süre: {t0:.2f} sn, {len(srt)} altyazı")
for sid in timeline["order"]:
    print(sid, timeline["scenes"][sid]["duration"])
