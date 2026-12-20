import {Circle, Line, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, easeInOutCubic, Vector2} from '@motion-canvas/core';
import {C} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {angleArc, background, chapter, mark, T} from '../lib/ui';
import {makeWorkstation} from '../lib/workstation';
import {POSES} from '../lib/figure';

/** Bilek yan görünüşü: önkol + el; açı derecesi */
function wristIcon(angle: number, ok: boolean, label: string, x: number) {
  const mk = mark(ok, [80, -80], 48);
  const node = (
    <Node x={x}>
      <Rect width={250} height={230} radius={24} fill={C.card} shadowColor={'#00000014'} shadowBlur={16} />
      <Line points={[[-90, 10], [10, 10]]} stroke={C.body} lineWidth={34} lineCap={'round'} />
      <Line
        points={[[10, 10], [10 + 70 * Math.cos((angle * Math.PI) / 180), 10 + 70 * Math.sin((angle * Math.PI) / 180)]]}
        stroke={C.skin}
        lineWidth={28}
        lineCap={'round'}
      />
      <Circle x={10} y={10} size={14} fill={ok ? C.good : C.bad} />
      <T text={label} y={85} fontSize={26} fontWeight={600} fill={C.inkSoft} />
      {mk.node}
    </Node>
  );
  return {node, mk};
}

export default makeScene2D(function* (view) {
  const tm = timing('s5_klavye');
  const [c0, c1, c2, c3] = tm.cues;
  const m = tm.markers;
  background(view);
  const ch = chapter(view, 3, 4, 'Klavye ve fare');

  const ws = makeWorkstation(POSES.slouch);
  ws.cushion(1);
  const wsRoot = createRef<Node>();
  view.add(
    <Node ref={wsRoot} x={-560} y={150} scale={1.25} opacity={0}>
      {ws.node}
    </Node>,
  );
  const p = ws.fig.pose;

  const head = createRef<Node>();
  view.add(
    <Node ref={head} x={560} y={-330} opacity={0}>
      <T text={'Klavye ve fare'} fontSize={72} fontWeight={800} />
    </Node>,
  );
  yield* all(ch.show(), wsRoot().opacity(1, 0.6), head().opacity(1, 0.6));

  // 1) Omuz gevşek, dirsek ~90°
  const checks = createRef<Node>();
  const line = (t: string, y: number) => (
    <Rect layout alignItems={'center'} gap={18} x={260} y={y} offset={[-1, 0]} opacity={0}>
      <Circle size={44} fill={C.good} layout justifyContent={'center'} alignItems={'center'}>
        <T text={'✓'} fontSize={26} fontWeight={800} fill={'#fff'} />
      </Circle>
      <T text={t} fontSize={38} fontWeight={600} />
    </Rect>
  );
  view.add(
    <Node ref={checks}>
      {line('Omuzlar gevşek', -200)}
      {line('Dirsekler gövdeye yakın', -120)}
      {line('Dirsek açısı ≈ 90°', -40)}
    </Node>,
  );
  const L = checks().children();
  yield* at(c1);
  yield* all(ws.fig.to(POSES.correct, 1.4), L[0].opacity(1, 0.5));
  yield* at(c1 + 1.6);
  yield* L[1].opacity(1, 0.5);
  const elbow = angleArc(() => p().elbow, () => p().shoulder, () => p().wrist, 50, C.accent, 1.9);
  wsRoot().add(elbow.node);
  yield* at(m.aci);
  yield* all(elbow.ref().opacity(1, 0.4), L[2].opacity(1, 0.5));

  // 2) Bilek düz
  yield* at(c2);
  const wrists = createRef<Node>();
  const w1 = wristIcon(-35, false, 'Yukarı kırık', -270);
  const w2 = wristIcon(35, false, 'Aşağı kırık', 0);
  const w3 = wristIcon(0, true, 'Düz', 270);
  view.add(
    <Node ref={wrists} x={520} y={-90} opacity={0}>
      {w1.node}
      {w2.node}
      {w3.node}
    </Node>,
  );
  yield* all(checks().opacity(0, 0.4), elbow.ref().opacity(0, 0.4));
  yield* wrists().opacity(1, 0.5);
  yield* w1.mk.show();
  yield* w2.mk.show();
  yield* at(c2 + 2.6);
  yield* w3.mk.show();

  // 3) Fare klavyenin yanında (üstten görünüş)
  yield* at(c3);
  const topv = createRef<Node>();
  const mouse = createRef<Rect>();
  const reach = createRef<Line>();
  const okMark = mark(true, [250, -100], 52);
  view.add(
    <Node ref={topv} x={530} y={200} opacity={0}>
      <Rect width={760} height={300} radius={24} fill={C.card} shadowColor={'#00000014'} shadowBlur={16} />
      <T text={'Üstten görünüş'} fontSize={24} fontWeight={700} fill={C.inkSoft} x={-270} y={-120} />
      {/* kullanıcı */}
      <Circle x={-40} y={110} size={110} fill={C.body} />
      <Circle x={-40} y={100} size={56} fill={C.skin} />
      {/* klavye */}
      <Rect x={-40} y={-10} width={300} height={90} radius={10} fill={'#3E4A52'} />
      <Line ref={reach} points={() => [new Vector2(10, 80), mouse().position()]} stroke={C.bad} lineWidth={6} lineDash={[12, 8]} />
      <Rect ref={mouse} x={330} y={-60} width={46} height={70} radius={23} fill={'#3E4A52'} />
      {okMark.node}
    </Node>,
  );
  yield* all(wrists().y(-170, 0.5), wrists().scale(0.8, 0.5), topv().opacity(1, 0.5));
  yield* all(mouse().position([150, -10], 1.2, easeInOutCubic), reach().stroke(C.good, 1.2));
  yield* okMark.show();
  // uzanma uyarısı
  yield* at(m.uzanarak);
  const warn = createRef<Rect>();
  view.add(
    <Rect ref={warn} x={530} y={400} layout padding={[10, 22]} radius={20} fill={C.badLight} opacity={0}>
      <T text={'Uzanarak kullanmak = omuza sürekli yük'} fontSize={28} fontWeight={600} fill={C.bad} />
    </Rect>,
  );
  yield* warn().opacity(1, 0.5);

  yield* at(tm.duration - 0.5);
  yield* all(wsRoot().opacity(0, 0.5), head().opacity(0, 0.5), wrists().opacity(0, 0.5), topv().opacity(0, 0.5), warn().opacity(0, 0.5), ch.hide());
});
