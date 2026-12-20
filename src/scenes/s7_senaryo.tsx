import {Circle, Line, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, createSignal, easeInOutCubic, easeOutCubic, linear, Vector2} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {background, bullet, hotspot, pauseBadge, popIn, T} from '../lib/ui';
import {DESK_Y, makeWorkstation} from '../lib/workstation';
import {pose, POSES} from '../lib/figure';

// Dizüstüne eğilmiş Elif
const HUNCH = pose({
  toe: [150, 306],
  ankle: [100, 296],
  knee: [140, 60],
  hip: [-30, 52],
  shoulder: [36, -172],
  neck: [70, -186],
  head: [118, -226],
  elbow: [80, -72],
  wrist: [176, -64],
  hand: [210, -66],
});
// Kitaplarla yükseltilmiş dizüstü + ayrı klavye
const UPRIGHT = POSES.correct;

export default makeScene2D(function* (view) {
  const tm = timing('s7_senaryo');
  const [c0, c1, c2, c3, c4, c5] = tm.cues;
  const m = tm.markers;
  background(view);

  // Bölüm etiketi
  const tag = createRef<Rect>();
  view.add(
    <Rect ref={tag} x={-900} y={-484} offset={[-1, 0]} layout gap={14} alignItems={'center'} padding={[12, 24]} radius={40} fill={C.accent} opacity={0}>
      <T text={'UYGULAMA'} fontSize={26} fontWeight={800} fill={'#fff'} letterSpacing={3} />
      <T text={'Senaryo: Evden çalışma'} fontSize={28} fontWeight={600} fill={'#fff'} />
    </Rect>,
  );

  const ws = makeWorkstation(HUNCH);
  ws.monitorOpacity(0);
  ws.kbOpacity(0);
  const lift = createSignal(0);
  const wsRoot = createRef<Node>();
  // mutfak tezgahı/arka plan
  view.add(
    <Node ref={wsRoot} x={-600} y={110} scale={1.2} opacity={0}>
      <Rect x={440} y={-410} width={280} height={150} radius={10} fill={'#E7DDCF'} />
      <Rect x={440} y={-410} width={6} height={150} fill={'#D8CBB9'} />
      <Circle x={420} y={-400} size={12} fill={'#B9A88F'} />
      <Circle x={460} y={-400} size={12} fill={'#B9A88F'} />
      {ws.node}
    </Node>,
  );
  // Dizüstü + kitaplar
  const books = createRef<Node>();
  const laptop = createRef<Node>();
  wsRoot().add(
    <Node>
      <Node ref={books} opacity={() => Math.min(1, lift() / 40)}>
        {[0, 1, 2, 3].map(i => (
          <Rect
            x={300}
            y={DESK_Y - 22 - i * 44}
            width={190 - (i % 2) * 20}
            height={40}
            radius={6}
            fill={['#C0504D', '#4F81BD', '#9BBB59', '#F2994A'][i]}
            opacity={() => (lift() > i * 44 + 10 ? 1 : 0)}
          />
        ))}
      </Node>
      <Node ref={laptop} x={() => 300 - Math.min(1, lift() / 100) * 0} y={() => DESK_Y - lift()}>
        <Rect x={-10} y={-6} width={170} height={12} radius={4} fill={'#9AA5AD'} />
        <Line points={[[70, -6], [100, -176]]} stroke={'#5E6B73'} lineWidth={14} lineCap={'round'} />
      </Node>
    </Node>,
  );
  // Laptop konumu: başlangıçta masanın önüne yakın
  laptop().x(180);

  yield* all(tag().opacity(1, 0.5), wsRoot().opacity(1, 0.6));
  const name = createRef<Rect>();
  wsRoot().add(
    <Rect ref={name} x={() => ws.fig.pose().head.x} y={() => ws.fig.pose().head.y - 100} layout padding={[6, 18]} radius={16} fill={C.primary} opacity={0}>
      <T text={'Elif'} fontSize={30} fontWeight={700} fill={'#fff'} />
    </Rect>,
  );
  yield* at(m.elif);
  yield* popIn(name());
  const chips = createRef<Node>();
  view.add(
    <Node ref={chips} x={560} y={-300} opacity={0}>
      <T text={'Elif'} fontFamily={FONT_DISPLAY} fontSize={72} fontWeight={800} y={-20} />
      <T text={'Hibrit çalışan · 🏢 ⇄ 🏠'} fontSize={36} fill={C.inkSoft} y={50} />
      <T text={'Evde: mutfak masası + dizüstü'} fontSize={36} fill={C.inkSoft} y={100} />
    </Node>,
  );
  yield* at(c0 + 3.2);
  yield* chips().opacity(1, 0.5);

  // Problem: boyun/omuz ağrısı
  yield* at(c1);
  const p = ws.fig.pose;
  const hsN = hotspot(() => Vector2.lerp(p().shoulder, p().neck, 0.6));
  const hsS = hotspot(() => p().shoulder.add(new Vector2(-10, 10)));
  wsRoot().add(hsN.node);
  wsRoot().add(hsS.node);
  hsN.ref().opacity(1);
  hsS.ref().opacity(1);
  yield hsN.pulse(5);
  yield hsS.pulse(5);

  // Soru + düşünme molası
  const q = createRef<Rect>();
  view.add(
    <Rect ref={q} x={560} y={60} width={720} layout direction={'column'} gap={14} padding={[34, 40]} radius={30} fill={C.card} shadowColor={'#0000001A'} shadowBlur={28} opacity={0}>
      <T text={'Sizce Elif neyi değiştirmeli?'} fontFamily={FONT_DISPLAY} fontSize={50} fontWeight={800} textWrap width={640} />
      <T text={'Ekran · Klavye · Sandalye… Kendi önerinizi oluşturun.'} fontSize={30} fill={C.inkSoft} textWrap width={640} />
    </Rect>,
  );
  const pb = pauseBadge([560, 300], 'Durdur ve düşün');
  view.add(pb.node);
  const ring = createSignal(0);
  const timer = createRef<Node>();
  view.add(
    <Node ref={timer} x={560} y={420} opacity={0}>
      <Circle size={90} stroke={'#E3DCD1'} lineWidth={10} />
      <Circle size={90} stroke={C.accent} lineWidth={10} startAngle={-90} endAngle={() => -90 + ring() * 360} lineCap={'round'} />
    </Node>,
  );
  yield* at(m.sizce);
  yield* all(chips().opacity(0, 0.4), popIn(q()));
  yield* at(m.pause1 - 1.4);
  yield* popIn(pb.ref());
  yield* at(m.pause1);
  timer().opacity(1);
  yield* ring(1, c2 - m.pause1 - 0.3, linear);

  // Çözümler
  yield* at(c2);
  yield* all(q().opacity(0, 0.4), pb.ref().opacity(0, 0.4), timer().opacity(0, 0.4));
  const sol = createRef<Node>();
  view.add(<Node ref={sol} />);
  const head = createRef<Node>();
  view.add(
    <Node ref={head} x={560} y={-330} opacity={0}>
      <T text={'Birkaç öneri'} fontFamily={FONT_DISPLAY} fontSize={64} fontWeight={800} />
    </Node>,
  );
  const s1 = bullet(sol, 'Dizüstünü stand ya da kitaplarla göz hizasına yükseltin', [170, -170], '📚', C.primary, 740);
  const s2 = bullet(sol, 'Ayrı klavye ve fare kullanın', [170, -20], '⌨️', C.primary, 740);
  const s3 = bullet(sol, 'Sandalyeye bel desteği ekleyin', [170, 110], '🛋️', C.primary, 740);
  yield* all(head().opacity(1, 0.4), s1.show());
  yield* all(
    lift(88, 1.6, easeInOutCubic),
    laptop().x(300, 1.6, easeInOutCubic),
    ws.fig.to({...HUNCH, neck: UPRIGHT.neck, head: UPRIGHT.head, shoulder: UPRIGHT.shoulder, hip: UPRIGHT.hip, elbow: new Vector2(20, -112), wrist: new Vector2(190, -142), hand: new Vector2(226, -142)}, 1.6),
    hsN.ref().opacity(0, 1),
  );
  yield* at(c3);
  yield* s2.show();
  yield* all(ws.kbOpacity(1, 0.6), ws.fig.to({...UPRIGHT, toe: HUNCH.toe, ankle: HUNCH.ankle, knee: HUNCH.knee}, 1.2), hsS.ref().opacity(0, 0.8));
  yield* at(c4);
  yield* s3.show();
  yield* all(ws.cushion(1, 0.6), ws.fig.to(UPRIGHT, 1.0));

  // Mesaj
  yield* at(m.pahali - 0.3);
  const msg = createRef<Rect>();
  view.add(
    <Rect ref={msg} x={560} y={330} width={760} layout direction={'column'} gap={6} padding={[24, 36]} radius={28} fill={C.good} opacity={0}>
      <T text={'Pahalı ekipman şart değil.'} fontSize={40} fontWeight={800} fill={'#fff'} />
      <T text={'İlkeyi bilin, elinizdekiyle uyarlayın.'} fontSize={34} fill={'#fff'} />
    </Rect>,
  );
  yield* all(msg().opacity(1, 0.5), msg().y(310, 0.5, easeOutCubic));

  yield* at(tm.duration - 0.5);
  yield* all(wsRoot().opacity(0, 0.5), sol().opacity(0, 0.5), head().opacity(0, 0.5), msg().opacity(0, 0.5), tag().opacity(0, 0.5));
});
