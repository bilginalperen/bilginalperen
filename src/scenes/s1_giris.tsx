import {makeScene2D, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, createRef, createSignal, easeOutCubic, Vector2} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {background, hotspot, T} from '../lib/ui';
import {makeWorkstation} from '../lib/workstation';
import {POSES} from '../lib/figure';

export default makeScene2D(function* (view) {
  const tm = timing('s1_giris');
  const [c0, c1, c2, c3, c4] = tm.cues;
  const m = tm.markers;
  background(view);

  // --- Açılış başlığı ---
  const intro = createRef<Node>();
  view.add(
    <Node ref={intro} opacity={0}>
      <Rect width={140} height={10} radius={5} fill={C.accent} y={-120} />
      <T text={'Ofiste Ergonomi'} fontFamily={FONT_DISPLAY} fontSize={120} fontWeight={800} letterSpacing={-2} />
      <T text={'Masa başında sağlıklı ve konforlu çalışmanın temel ilkeleri'} y={100} fontSize={40} fill={C.inkSoft} />
    </Node>,
  );
  yield* intro().opacity(1, 0.6);

  // --- Hesap: 8 saat × 220 gün ---
  const calc = createRef<Node>();
  const hours = createRef<Node>();
  const days = createRef<Node>();
  const result = createRef<Node>();
  const n = createSignal(0);
  view.add(
    <Node ref={calc} y={-40}>
      <Node ref={hours} x={-600} opacity={0}>
        <T text={'8'} fontFamily={FONT_DISPLAY} fontSize={200} fontWeight={800} fill={C.primary} />
        <T text={'saat / gün'} y={130} fontSize={40} fill={C.inkSoft} />
      </Node>
      <Node ref={days} x={-130} opacity={0}>
        <T text={'×'} x={-260} fontSize={120} fill={C.inkSoft} />
        <T text={'220'} fontFamily={FONT_DISPLAY} fontSize={200} fontWeight={800} fill={C.primary} />
        <T text={'iş günü / yıl'} y={130} fontSize={40} fill={C.inkSoft} />
      </Node>
      <Node ref={result} x={490} opacity={0}>
        <T text={'='} x={-290} fontSize={120} fill={C.inkSoft} />
        <T
          text={() => Math.round(n()).toLocaleString('tr-TR')}
          fontFamily={FONT_DISPLAY}
          fontSize={200}
          fontWeight={800}
          fill={C.accent}
        />
        <T text={'saat / yıl masa başında'} y={130} fontSize={40} fill={C.inkSoft} />
      </Node>
    </Node>,
  );

  yield* at(c0 + 2.5);
  yield* intro().opacity(0, 0.4);
  yield* all(hours().opacity(1, 0.5), hours().y(0, 0.5, easeOutCubic));
  yield* at(c0 + 4.2);
  yield* days().opacity(1, 0.5);
  yield* at(c1 + 1.6);
  yield* all(result().opacity(1, 0.4), n(1760, 1.4, easeOutCubic));

  // --- Vücut sinyalleri ---
  yield* at(c2 - 0.2);
  yield* calc().opacity(0, 0.5);
  const ws = makeWorkstation(POSES.slouch);
  ws.monX(450);
  ws.monTop(-175);
  const wsRoot = createRef<Node>();
  view.add(
    <Node ref={wsRoot} x={-600} y={100} scale={1.2} opacity={0}>
      {ws.node}
    </Node>,
  );
  const p = ws.fig.pose;
  const hsNeck = hotspot(() => Vector2.lerp(p().shoulder, p().neck, 0.6));
  const hsBack = hotspot(() => p().hip.add(new Vector2(-34, -70)));
  const hsWrist = hotspot(() => p().wrist);
  wsRoot().add(hsNeck.node);
  wsRoot().add(hsBack.node);
  wsRoot().add(hsWrist.node);

  const labels = createRef<Node>();
  const lbl = (txt: string, y: number) => (
    <Rect layout alignItems={'center'} gap={20} y={y} x={250} offset={[-1, 0]} opacity={0}>
      <Rect width={26} height={26} radius={13} fill={C.bad} />
      <T text={txt} fontSize={54} fontWeight={700} />
    </Rect>
  );
  view.add(
    <Node ref={labels}>
      {lbl('Boyun', -200)}
      {lbl('Bel', -90)}
      {lbl('Bilek', 20)}
    </Node>,
  );
  yield* wsRoot().opacity(1, 0.6);
  const L = labels().children();
  yield* at(m.boyun);
  hsNeck.ref().opacity(1);
  yield hsNeck.pulse(6);
  yield* L[0].opacity(1, 0.3);
  yield* at(m.bel);
  hsBack.ref().opacity(1);
  yield hsBack.pulse(6);
  yield* L[1].opacity(1, 0.3);
  yield* at(m.bilek);
  hsWrist.ref().opacity(1);
  yield hsWrist.pulse(5);
  yield* L[2].opacity(1, 0.3);

  // --- Kaynak: çalışma düzeni ---
  const cause = createRef<Rect>();
  view.add(
    <Rect
      ref={cause}
      x={580}
      y={220}
      width={660}
      layout
      direction={'column'}
      gap={10}
      padding={[28, 36]}
      radius={24}
      fill={C.card}
      shadowColor={'#0000001A'}
      shadowBlur={24}
      opacity={0}
    >
      <T text={'Çoğu zaman kaynak:'} fontSize={32} fill={C.inkSoft} />
      <T text={'çalışma düzenimiz'} fontSize={52} fontWeight={800} fill={C.primary} />
    </Rect>,
  );
  yield* at(c3);
  yield* all(cause().opacity(1, 0.5), cause().y(200, 0.5, easeOutCubic));

  // --- Küçük ayarlar, büyük fark ---
  yield* at(c4 + 0.6);
  yield* all(cause().opacity(0, 0.4), labels().opacity(0, 0.4));
  const good = createRef<Node>();
  view.add(
    <Node ref={good} x={560} y={-60} opacity={0}>
      <T text={'Küçük ayarlar'} fontFamily={FONT_DISPLAY} fontSize={78} fontWeight={800} y={-70} />
      <T text={'büyük fark'} fontFamily={FONT_DISPLAY} fontSize={78} fontWeight={800} fill={C.good} y={20} />
      <Rect y={150} layout padding={[16, 30]} radius={36} fill={C.primary}>
        <T text={'Kendi masanızı birlikte düzenleyelim'} fontSize={32} fontWeight={600} fill={'#fff'} />
      </Rect>
    </Node>,
  );
  yield* at(m.kucuk);
  yield* all(
    ws.fig.to(POSES.correct, 1.6),
    ws.monX(300, 1.6),
    ws.monTop(-288, 1.6),
    hsNeck.ref().opacity(0, 0.6),
    hsBack.ref().opacity(0, 0.6),
    hsWrist.ref().opacity(0, 0.6),
    good().opacity(1, 0.8),
  );

  yield* at(tm.duration - 0.5);
  yield* all(wsRoot().opacity(0, 0.5), good().opacity(0, 0.5));
});
