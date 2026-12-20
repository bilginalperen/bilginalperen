import {Line, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, Vector2} from '@motion-canvas/core';
import {C} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {angleArc, background, chapter, dimension, T} from '../lib/ui';
import {stepPanel} from '../lib/steps';
import {makeWorkstation, FLOOR_Y} from '../lib/workstation';
import {POSES} from '../lib/figure';

export default makeScene2D(function* (view) {
  const tm = timing('s3_sandalye');
  const [c0, c1, c2, c3, c4] = tm.cues;
  const m = tm.markers;
  background(view);
  const ch = chapter(view, 1, 4, 'Sandalye');

  const ws = makeWorkstation(POSES.dangling);
  const wsRoot = createRef<Node>();
  view.add(
    <Node ref={wsRoot} x={-600} y={110} scale={1.2} opacity={0}>
      {ws.node}
    </Node>,
  );
  const p = ws.fig.pose;

  const panel = stepPanel(view, 'Sandalye', [
    ['Yükseklik', 'Ayaklar yerde, dizler kalça hizasında ya da biraz aşağıda'],
    ['Derinlik', 'Diz arkası ile oturak arasında 2–3 parmak boşluk'],
    ['Sırt desteği', 'Belin doğal kavisi desteklensin'],
  ]);

  const intro = createRef<Rect>();
  view.add(
    <Rect ref={intro} x={600} y={330} layout padding={[16, 30]} radius={36} fill={C.primaryLight} opacity={0}>
      <T text={'Her şey nasıl oturduğunuzla başlar'} fontSize={32} fontWeight={600} fill={C.primary} />
    </Rect>,
  );

  yield* all(ch.show(), wsRoot().opacity(1, 0.6), panel.show());
  yield* at(c0 + 1.6);
  yield* intro().opacity(1, 0.5);

  // 1) Yükseklik
  yield* at(c1);
  yield* all(intro().opacity(0, 0.4), panel.activate(0));
  // sarkan ayakları vurgula
  const gap = createRef<Line>();
  wsRoot().add(
    <Line
      ref={gap}
      points={() => [p().toe.add(new Vector2(0, 10)), new Vector2(p().toe.x, FLOOR_Y)]}
      stroke={C.bad}
      lineWidth={5}
      lineDash={[10, 8]}
      opacity={0}
      endArrow
      arrowSize={14}
    />,
  );
  yield* gap().opacity(1, 0.3);
  yield* at(m.ayak);
  yield* all(ws.fig.to(POSES.correct, 1.6), gap().opacity(0, 0.8));
  const knee = angleArc(() => p().knee, () => p().hip, () => p().ankle, 58, C.accent);
  wsRoot().add(knee.node);
  const level = createRef<Line>();
  wsRoot().add(
    <Line
      ref={level}
      points={() => [p().hip.add(new Vector2(-60, 0)), p().knee.add(new Vector2(70, 0))]}
      stroke={C.good}
      lineWidth={4}
      lineDash={[14, 10]}
      opacity={0}
    />,
  );
  yield* at(m.diz);
  yield* all(knee.ref().opacity(1, 0.5), level().opacity(1, 0.5));

  // Ayak desteği
  yield* at(c2);
  const tip = createRef<Rect>();
  wsRoot().add(
    <Rect ref={tip} x={330} y={FLOOR_Y - 60} layout padding={[8, 18]} radius={18} fill={C.accent} opacity={0}>
      <T text={'Ayak desteği'} fontSize={26} fontWeight={700} fill={'#fff'} />
    </Rect>,
  );
  yield* all(ws.footrest(1, 0.5), tip().opacity(1, 0.5));
  yield* at(c3 - 0.5);
  yield* all(ws.footrest(0, 0.4), tip().opacity(0, 0.4), level().opacity(0, 0.4), knee.ref().opacity(0, 0.4), panel.done(0));

  // 2) Derinlik
  yield* at(c3);
  yield* panel.activate(1);
  const depth = dimension(
    () => new Vector2(ws.SEAT_FRONT, ws.seatTop() + 46),
    () => new Vector2(p().knee.x - 14, ws.seatTop() + 46),
    '2–3 parmak',
    C.accent,
    1,
  );
  wsRoot().add(depth.node);
  yield* at(m.bosluk);
  yield* depth.ref().opacity(1, 0.5);
  yield* at(c4 - 0.5);
  yield* all(depth.ref().opacity(0, 0.4), panel.done(1));

  // 3) Sırt
  yield* at(c4);
  yield* panel.activate(2);
  const curve = createRef<Line>();
  wsRoot().add(
    <Line
      ref={curve}
      points={() => {
        const h = p().hip;
        return [h.add(new Vector2(-36, -10)), h.add(new Vector2(-46, -70)), h.add(new Vector2(-40, -130))];
      }}
      radius={60}
      stroke={C.good}
      lineWidth={8}
      lineCap={'round'}
      opacity={0}
    />,
  );
  yield* curve().opacity(1, 0.5);
  yield* at(m.yastik);
  yield* ws.cushion(1, 0.6);
  yield* panel.done(2);

  yield* at(tm.duration - 0.5);
  yield* all(wsRoot().opacity(0, 0.5), panel.root().opacity(0, 0.5), ch.hide());
});
