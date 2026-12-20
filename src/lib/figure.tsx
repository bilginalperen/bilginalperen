import {Circle, Line, Node} from '@motion-canvas/2d';
import {
  createSignal,
  SimpleSignal,
  Vector2,
  easeInOutCubic,
  TimingFunction,
} from '@motion-canvas/core';
import {C} from './theme';

/** Yan görünüşte oturan bir figürün eklem noktaları (yerel koordinat). */
export type Pose = {
  toe: Vector2;
  ankle: Vector2;
  knee: Vector2;
  hip: Vector2;
  shoulder: Vector2;
  neck: Vector2;
  head: Vector2;
  elbow: Vector2;
  wrist: Vector2;
  hand: Vector2;
};

const v = (x: number, y: number) => new Vector2(x, y);

export function pose(p: Record<keyof Pose, [number, number]>): Pose {
  const out: Partial<Pose> = {};
  for (const k of Object.keys(p) as (keyof Pose)[]) out[k] = v(...p[k]);
  return out as Pose;
}

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const out: Partial<Pose> = {};
  for (const k of Object.keys(a) as (keyof Pose)[]) {
    out[k] = Vector2.lerp(a[k], b[k], t);
  }
  return out as Pose;
}

// Zemin: y = 310. Masa üstü: y = -45. Göz hizası ≈ y = -295.
export const POSES = {
  // Doğru oturuş: ayaklar yerde, diz ~90°, sırt destekli, dirsek ~90°, bilek düz
  correct: pose({
    toe: [182, 306],
    ankle: [128, 296],
    knee: [118, 52],
    hip: [-62, 48],
    shoulder: [-58, -200],
    neck: [-50, -228],
    head: [-40, -290],
    elbow: [-46, -72],
    wrist: [100, -66],
    hand: [138, -62],
  }),
  // Kambur oturuş: kalça öne kaymış, omuzlar yuvarlak, baş önde, bilek kırık
  slouch: pose({
    toe: [96, 300],
    ankle: [52, 282],
    knee: [150, 70],
    hip: [-18, 62],
    shoulder: [40, -168],
    neck: [72, -186],
    head: [112, -238],
    elbow: [72, -70],
    wrist: [182, -76],
    hand: [214, -92],
  }),
  // Sandalye çok yüksek: ayaklar sarkıyor
  dangling: pose({
    toe: [176, 250],
    ankle: [140, 232],
    knee: [124, 12],
    hip: [-62, 0],
    shoulder: [-50, -246],
    neck: [-40, -274],
    head: [-26, -334],
    elbow: [-30, -118],
    wrist: [112, -84],
    hand: [150, -72],
  }),
  // Kol uzatma testi (ekran mesafesi)
  reach: pose({
    toe: [182, 306],
    ankle: [128, 296],
    knee: [118, 52],
    hip: [-62, 48],
    shoulder: [-58, -200],
    neck: [-50, -228],
    head: [-40, -290],
    elbow: [80, -205],
    wrist: [210, -208],
    hand: [252, -208],
  }),
  // Ayakta esneme
  stand: pose({
    toe: [40, 310],
    ankle: [-10, 300],
    knee: [-20, 140],
    hip: [-30, -20],
    shoulder: [-30, -270],
    neck: [-28, -298],
    head: [-24, -360],
    elbow: [-6, -380],
    wrist: [10, -480],
    hand: [16, -520],
  }),
};

export interface FigureHandle {
  node: Node;
  pose: SimpleSignal<Pose>;
  to: (p: Pose, dur?: number, ease?: TimingFunction) => any;
}

/** Parametrik figür: eklemler bir sinyalden okunur, pozlar arasında yumuşakça geçiş yapılır. */
export function makeFigure(initial: Pose, color = C.body): FigureHandle {
  const p = createSignal<Pose>(initial, lerpPose);
  const limb = 30;
  const node = (
    <Node>
      {/* Bacak */}
      <Line
        points={() => [p().hip, p().knee, p().ankle, p().toe]}
        stroke={'#24486C'}
        lineWidth={limb + 4}
        lineCap={'round'}
        lineJoin={'round'}
      />
      {/* Gövde */}
      <Line points={() => [p().hip, p().shoulder]} stroke={color} lineWidth={62} lineCap={'round'} />
      {/* Boyun ve baş */}
      <Line points={() => [p().shoulder, p().neck]} stroke={C.skin} lineWidth={22} lineCap={'round'} />
      <Circle position={() => p().head} size={92} fill={C.skin} />
      <Circle
        position={() => p().head.add(v(-6, -8))}
        size={94}
        fill={'#3A2A22'}
        startAngle={160}
        endAngle={325}
        closed
      />
      <Circle position={() => p().head.add(v(25, -4))} size={9} fill={C.ink} />
      {/* Kol */}
      <Line
        points={() => [p().shoulder, p().elbow, p().wrist]}
        stroke={color}
        lineWidth={limb}
        lineCap={'round'}
        lineJoin={'round'}
      />
      <Line points={() => [p().wrist, p().hand]} stroke={C.skin} lineWidth={22} lineCap={'round'} />
    </Node>
  ) as Node;
  return {
    node,
    pose: p,
    to: (target: Pose, dur = 1, ease = easeInOutCubic) => p(target, dur, ease),
  };
}
