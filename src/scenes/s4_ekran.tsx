import {Circle, Line, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, easeInOutCubic, Vector2} from '@motion-canvas/core';
import {C} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {angleArc, background, chapter, dimension, mark, T} from '../lib/ui';
import {stepPanel} from '../lib/steps';
import {makeWorkstation} from '../lib/workstation';
import {POSES} from '../lib/figure';

export default makeScene2D(function* (view) {
  const tm = timing('s4_ekran');
  const [c0, c1, c2, c3, c4] = tm.cues;
  const m = tm.markers;
  background(view);
  const ch = chapter(view, 2, 4, 'Ekran');

  const ws = makeWorkstation(POSES.correct);
  ws.monX(470);
  ws.monTop(-175);
  const wsRoot = createRef<Node>();
  view.add(
    <Node ref={wsRoot} x={-620} y={110} scale={1.2} opacity={0}>
      {ws.node}
    </Node>,
  );
  ws.cushion(1);

  const panel = stepPanel(view, 'Ekran', [
    ['Mesafe', 'Bir kol boyu: yaklaşık 50–70 cm'],
    ['Yükseklik', 'Üst kenar göz hizasında ya da biraz altında'],
    ['Işık', 'Ekran pencereye dik konumda'],
  ], 610, -300);

  yield* all(ch.show(), wsRoot().opacity(1, 0.6), panel.show());

  // 1) Mesafe: kol uzatma testi
  yield* at(c1);
  yield* panel.activate(0);
  yield* all(ws.fig.to(POSES.reach, 1.0), ws.monX(268, 1.6, easeInOutCubic));
  const dist = dimension(
    () => ws.eye().add(new Vector2(14, -70)),
    () => new Vector2(ws.monX() - 11, ws.eye().y - 70),
    '50–70 cm',
    C.primary,
    -1,
  );
  wsRoot().add(dist.node);
  yield* at(m.olcu - 0.3);
  yield* dist.ref().opacity(1, 0.5);
  yield* at(c2 - 0.6);
  yield* all(ws.fig.to(POSES.correct, 0.8), dist.ref().opacity(0, 0.5), panel.done(0));

  // 2) Yükseklik
  yield* at(c2);
  yield* panel.activate(1);
  const eyeLine = createRef<Line>();
  wsRoot().add(
    <Line
      ref={eyeLine}
      points={() => [ws.eye(), new Vector2(ws.monX() + 40, ws.eye().y)]}
      stroke={C.good}
      lineWidth={4}
      lineDash={[14, 10]}
      opacity={0}
    />,
  );
  yield* eyeLine().opacity(1, 0.4);
  yield* at(m.ustkenar);
  yield* ws.monTop(ws.eye().y + 4, 1.4, easeInOutCubic);

  // Bakış hafif aşağı
  yield* at(c3);
  const target = () => new Vector2(ws.monX() - 11, ws.monTop() + ws.MON_H * 0.45);
  const gaze = createRef<Line>();
  wsRoot().add(
    <Line
      ref={gaze}
      points={() => [ws.eye(), target()]}
      stroke={C.accent}
      lineWidth={5}
      endArrow
      arrowSize={16}
      end={0}
    />,
  );
  const gArc = angleArc(() => ws.eye(), () => ws.eye().add(new Vector2(100, 0)), target, 120, C.accent, 1.35);
  wsRoot().add(gArc.node);
  yield* gaze().end(1, 0.6);
  yield* gArc.ref().opacity(1, 0.4);
  yield* at(c4 - 0.6);
  yield* all(eyeLine().opacity(0, 0.4), gaze().opacity(0, 0.4), gArc.ref().opacity(0, 0.4), panel.done(1));

  // 3) Işık: üstten görünüş
  yield* at(c4);
  yield* panel.activate(2);
  const top = createRef<Node>();
  const monRot = createRef<Node>();
  const rays = createRef<Node>();
  const bad = mark(false, [150, -110], 56);
  const good = mark(true, [150, -110], 56);
  view.add(
    <Node ref={top} x={-560} y={-20} opacity={0}>
      <Rect width={620} height={520} radius={30} fill={C.card} shadowColor={'#0000001A'} shadowBlur={24} />
      <T text={'Üstten görünüş'} fontSize={28} fontWeight={700} fill={C.inkSoft} y={-215} />
      {/* pencere (duvar) */}
      <Rect x={-260} width={22} height={300} radius={6} fill={'#8FD0EA'} />
      <T text={'Pencere'} fontSize={26} fill={C.inkSoft} x={-262} y={185} />
      {/* güneş ışınları */}
      <Node ref={rays} opacity={0}>
        {[-90, -30, 30, 90].map(y => (
          <Line points={[[-240, y], [-20, y]]} stroke={'#F6C344'} lineWidth={6} lineDash={[16, 10]} endArrow arrowSize={14} />
        ))}
      </Node>
      {/* monitör + kullanıcı */}
      <Node ref={monRot} x={60} rotation={90}>
        <Rect width={170} height={18} radius={6} fill={C.screen} />
        <Circle y={110} size={70} fill={C.body} />
        <Circle y={110} size={44} fill={C.skin} />
      </Node>
      {bad.node}
      {good.node}
    </Node>,
  );
  yield* all(wsRoot().opacity(0.15, 0.5), top().opacity(1, 0.5));
  // Yanlış: ekran pencereye dönük -> yansıma
  yield* all(monRot().rotation(90, 0), rays().opacity(1, 0.5));
  yield* bad.show();
  yield* at(m.pencere);
  yield* all(bad.ref().scale(0, 0.3), monRot().rotation(0, 1.2, easeInOutCubic));
  yield* good.show();
  yield* panel.done(2);

  yield* at(tm.duration - 0.5);
  yield* all(top().opacity(0, 0.5), wsRoot().opacity(0, 0.5), panel.root().opacity(0, 0.5), ch.hide());
});
