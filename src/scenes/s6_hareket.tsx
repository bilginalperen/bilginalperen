import {Circle, Line, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, createSignal, easeOutCubic, linear, loop} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {background, chapter, popIn, T} from '../lib/ui';
import {makeWorkstation} from '../lib/workstation';
import {POSES} from '../lib/figure';

function ruleCard(big: string, unit: string, desc: string, icon: string, x: number) {
  const r = createRef<Rect>();
  const node = (
    <Rect
      ref={r}
      x={x}
      width={460}
      height={420}
      radius={36}
      fill={C.card}
      shadowColor={'#0000001A'}
      shadowBlur={28}
      shadowOffsetY={8}
      layout
      direction={'column'}
      alignItems={'center'}
      justifyContent={'center'}
      gap={6}
      opacity={0}
    >
      <T text={icon} fontSize={70} />
      <Rect layout alignItems={'end'} gap={10}>
        <T text={big} fontFamily={FONT_DISPLAY} fontSize={140} fontWeight={800} fill={C.primary} />
        <T text={unit} fontSize={48} fontWeight={700} fill={C.primary} marginBottom={22} />
      </Rect>
      <T text={desc} fontSize={32} fill={C.inkSoft} />
    </Rect>
  );
  return {node, r};
}

export default makeScene2D(function* (view) {
  const tm = timing('s6_hareket');
  const [c0, c1, c2, c3] = tm.cues;
  const m = tm.markers;
  background(view);
  const ch = chapter(view, 4, 4, 'Hareket');

  // İlke
  const quote = createRef<Node>();
  const hl = createRef<Rect>();
  view.add(
    <Node ref={quote} opacity={0}>
      <Rect width={140} height={10} radius={5} fill={C.accent} y={-170} />
      <T text={'En iyi duruş,'} fontFamily={FONT_DISPLAY} fontSize={96} fontWeight={800} y={-60} />
      <Rect ref={hl} y={64} width={0} height={100} radius={14} fill={C.goodLight} />
      <T text={'bir sonraki duruşunuzdur.'} fontFamily={FONT_DISPLAY} fontSize={96} fontWeight={800} fill={C.good} y={60} />
    </Node>,
  );
  yield* all(ch.show(), quote().opacity(1, 0.6));
  yield* at(m.ilke + 0.8);
  yield* hl().width(1260, 0.8, easeOutCubic);

  // Hareketsizlik: saat
  yield* at(c1);
  const clock = createRef<Node>();
  const hand = createSignal(0);
  view.add(
    <Node ref={clock} y={130} opacity={0}>
      <Circle size={260} fill={C.card} stroke={C.primary} lineWidth={10} />
      <Line points={[[0, 0], [0, -95]]} stroke={C.ink} lineWidth={10} lineCap={'round'} rotation={() => hand() * 360} />
      <Line points={[[0, 0], [0, -60]]} stroke={C.accent} lineWidth={12} lineCap={'round'} rotation={() => hand() * 30} />
      <Circle size={22} fill={C.ink} />
      <T text={'Saatlerce hareketsiz kalmak → yorgunluk'} y={200} fontSize={40} fontWeight={600} fill={C.bad} />
    </Node>,
  );
  yield* all(quote().y(-260, 0.6), quote().scale(0.7, 0.6), clock().opacity(1, 0.5));
  yield hand(4, 4, linear);

  // 20-20-20
  yield* at(c2 - 0.3);
  yield* all(quote().opacity(0, 0.4), clock().opacity(0, 0.4));
  const rt = createRef<Node>();
  view.add(
    <Node ref={rt} y={-330} opacity={0}>
      <T text={'Gözler için 20-20-20 kuralı'} fontFamily={FONT_DISPLAY} fontSize={64} fontWeight={800} />
    </Node>,
  );
  const cards = [
    ruleCard('20', 'dk', 'her 20 dakikada bir', '⏱️', -520),
    ruleCard('6', 'm', 'yaklaşık 6 metre uzağa', '👀', 0),
    ruleCard('20', 'sn', '20 saniye boyunca bakın', '⏳', 520),
  ];
  const cardsRoot = createRef<Node>();
  view.add(<Node ref={cardsRoot} y={60}>{cards.map(c => c.node)}</Node>);
  yield* rt().opacity(1, 0.5);
  yield* at(m.k20dk);
  yield* popIn(cards[0].r());
  yield* at(m.k6m);
  yield* popIn(cards[1].r());
  yield* at(m.k20sn);
  yield* popIn(cards[2].r());

  // Vücut için: kalk, esne, yürü, su
  yield* at(c3 - 0.2);
  yield* all(rt().opacity(0, 0.4), cardsRoot().opacity(0, 0.4));
  const ws = makeWorkstation(POSES.correct);
  ws.cushion(1);
  const wsRoot = createRef<Node>();
  view.add(
    <Node ref={wsRoot} x={-600} y={120} scale={1.15} opacity={0}>
      {ws.node}
    </Node>,
  );
  const head = createRef<Node>();
  view.add(
    <Node ref={head} x={560} y={-290} opacity={0}>
      <T text={'Her 30–60 dakikada bir'} fontFamily={FONT_DISPLAY} fontSize={60} fontWeight={800} />
    </Node>,
  );
  const acts = [
    ['🧍', 'Kalkın'],
    ['🙆', 'Esneyin'],
    ['🚶', 'Biraz yürüyün'],
    ['💧', 'Su için'],
  ].map(([i, t], k) => {
    const r = createRef<Rect>();
    view.add(
      <Rect
        ref={r}
        x={400 + (k % 2) * 330}
        y={-120 + Math.floor(k / 2) * 230}
        width={300}
        height={200}
        radius={28}
        fill={C.card}
        shadowColor={'#00000014'}
        shadowBlur={18}
        layout
        direction={'column'}
        alignItems={'center'}
        justifyContent={'center'}
        gap={8}
        opacity={0}
      >
        <T text={i} fontSize={72} />
        <T text={t} fontSize={34} fontWeight={700} />
      </Rect>,
    );
    return r;
  });
  yield* all(wsRoot().opacity(1, 0.5), head().opacity(1, 0.5));
  yield* at(c3 + 3.2);
  yield* all(popIn(acts[0]()), ws.fig.to(POSES.stand, 1.2), ws.chairOpacity(0.25, 1.2));
  yield* at(m.esneyin);
  yield* popIn(acts[1]());
  yield* at(m.yuru);
  yield* popIn(acts[2]());
  yield* at(m.su);
  yield* popIn(acts[3]());

  yield* at(tm.duration - 0.5);
  yield* all(wsRoot().opacity(0, 0.5), head().opacity(0, 0.5), ...acts.map(a => a().opacity(0, 0.5)), ch.hide());
});
