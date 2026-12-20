import {Circle, Line, Node, Rect, Txt, TxtProps, View2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  easeOutBack,
  easeOutCubic,
  Reference,
  SignalValue,
  unwrap,
  Vector2,
  waitFor,
} from '@motion-canvas/core';
import {C, FONT, FONT_DISPLAY} from './theme';

export const T = (props: TxtProps) => (
  <Txt fontFamily={FONT} fill={C.ink} {...props} />
);

/** Sahne arka planı: sıcak zemin + çok hafif ızgara dokusu */
export function background(view: View2D, color = C.bg) {
  view.fill(color);
  view.add(
    <Node opacity={0.35}>
      {Array.from({length: 13}, (_, i) => (
        <Line
          points={[
            [-960 + i * 160, -540],
            [-960 + i * 160, 540],
          ]}
          stroke={'#E6DED2'}
          lineWidth={1}
        />
      ))}
    </Node>,
  );
}

/** Üst köşedeki bölüm göstergesi (sinyalleme + bölümleme ilkesi). */
export function chapter(view: View2D, index: number, total: number, label: string) {
  const r = createRef<Rect>();
  view.add(
    <Rect
      ref={r}
      layout
      alignItems={'center'}
      gap={18}
      x={-960 + 60}
      y={-540 + 56}
      offset={[-1, 0]}
      padding={[12, 24]}
      radius={40}
      fill={C.card}
      shadowColor={'#00000014'}
      shadowBlur={20}
      opacity={0}
    >
      <Rect layout gap={8}>
        {Array.from({length: total}, (_, i) => (
          <Rect
            width={i === index - 1 ? 34 : 12}
            height={12}
            radius={6}
            fill={i < index ? C.primary : '#D8D2C8'}
          />
        ))}
      </Rect>
      <T text={label} fontSize={28} fontWeight={600} fill={C.primary} />
    </Rect>,
  );
  return {
    ref: r,
    show: () => r().opacity(1, 0.5),
    hide: () => r().opacity(0, 0.4),
  };
}

/** Büyük başlık + alt başlık */
export function title(
  view: View2D,
  text: string,
  sub = '',
  pos: [number, number] = [0, -380],
) {
  const g = createRef<Node>();
  const t = createRef<Txt>();
  const s = createRef<Txt>();
  view.add(
    <Node ref={g} position={pos} opacity={0}>
      <T
        ref={t}
        text={text}
        fontFamily={FONT_DISPLAY}
        fontSize={76}
        fontWeight={800}
        letterSpacing={-1}
      />
      <T ref={s} text={sub} y={70} fontSize={34} fill={C.inkSoft} />
    </Node>,
  );
  return {
    node: g,
    show: function* () {
      g().y(pos[1] + 30);
      yield* all(g().opacity(1, 0.6), g().y(pos[1], 0.6, easeOutCubic));
    },
    hide: () => g().opacity(0, 0.4),
  };
}

/** Bir madde: numara/ikon rozeti + metin; doğru/yanlış durumuna göre renk. */
export function bullet(
  parent: Reference<Node> | View2D,
  text: string,
  pos: [number, number],
  icon = '•',
  color = C.primary,
  width = 720,
) {
  const g = createRef<Rect>();
  const badge = createRef<Circle>();
  const tx = createRef<Txt>();
  const node = (
    <Rect
      ref={g}
      layout
      alignItems={'center'}
      gap={24}
      position={pos}
      offset={[-1, 0]}
      padding={[18, 28]}
      radius={24}
      fill={C.card}
      width={width}
      shadowColor={'#0000001A'}
      shadowBlur={24}
      shadowOffsetY={6}
      opacity={0}
    >
      <Circle
        ref={badge}
        size={68}
        fill={color}
        layout
        justifyContent={'center'}
        alignItems={'center'}
      >
        <T text={icon} fontSize={34} fill={'#fff'} fontWeight={700} />
      </Circle>
      <T
        ref={tx}
        text={text}
        fontSize={34}
        fontWeight={500}
        textWrap
        width={width - 160}
        lineHeight={46}
      />
    </Rect>
  );
  if (parent instanceof View2D) parent.add(node);
  else parent().add(node);
  return {
    ref: g,
    badge,
    text: tx,
    show: function* (d = 0.5) {
      const x = g().x();
      g().x(x + 40);
      yield* all(g().opacity(1, d), g().x(x, d, easeOutCubic));
    },
  };
}

/** Eklem açısı yayı + dinamik derece etiketi. */
export function angleArc(
  center: () => Vector2,
  a: () => Vector2,
  b: () => Vector2,
  radius = 60,
  color = C.accent,
  labelOffset = 1.7,
) {
  const ang = (p: Vector2, c: Vector2) =>
    (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI;
  const span = () => {
    let s = ang(a(), center());
    let e = ang(b(), center());
    let d = (e - s + 360) % 360;
    if (d > 180) {
      [s, e] = [e, s];
      d = 360 - d;
    }
    return {s, e: s + d, d};
  };
  const g = createRef<Node>();
  const node = (
    <Node ref={g} opacity={0}>
      <Circle
        position={center}
        size={radius * 2}
        stroke={color}
        lineWidth={6}
        startAngle={() => span().s}
        endAngle={() => span().e}
        lineCap={'round'}
      />
      <Rect
        position={() => {
          const {s, d} = span();
          const mid = ((s + d / 2) * Math.PI) / 180;
          return center().add(
            new Vector2(Math.cos(mid), Math.sin(mid)).scale(radius * labelOffset),
          );
        }}
        layout
        padding={[4, 12]}
        radius={14}
        fill={color}
      >
        <T
          text={() => `${Math.round(span().d / 5) * 5}°`}
          fontSize={26}
          fontWeight={700}
          fill={'#fff'}
        />
      </Rect>
    </Node>
  );
  return {node, ref: g};
}

/** Ölçü çizgisi (iki uçta tırnak) + etiket */
export function dimension(
  from: SignalValue<Vector2>,
  to: SignalValue<Vector2>,
  label: SignalValue<string>,
  color = C.primary,
  labelSide = -1,
) {
  const g = createRef<Node>();
  const f = () => unwrap(from);
  const t = () => unwrap(to);
  const normal = () => {
    const d = t().sub(f()).normalized;
    return new Vector2(-d.y, d.x).scale(16);
  };
  const node = (
    <Node ref={g} opacity={0}>
      <Line points={() => [f(), t()]} stroke={color} lineWidth={4} lineDash={[12, 8]} />
      <Line points={() => [f().add(normal()), f().sub(normal())]} stroke={color} lineWidth={5} />
      <Line points={() => [t().add(normal()), t().sub(normal())]} stroke={color} lineWidth={5} />
      <Rect
        position={() => f().add(t()).scale(0.5).add(normal().scale(labelSide * 3))}
        layout
        padding={[6, 16]}
        radius={16}
        fill={color}
      >
        <T text={label} fontSize={28} fontWeight={700} fill={'#fff'} />
      </Rect>
    </Node>
  );
  return {node, ref: g};
}

/** Nabız gibi atan ağrı/dikkat noktası */
export function hotspot(pos: SignalValue<Vector2>, color = C.bad, size = 56) {
  const g = createRef<Node>();
  const ring = createRef<Circle>();
  const node = (
    <Node ref={g} position={pos} opacity={0}>
      <Circle ref={ring} size={size} stroke={color} lineWidth={5} />
      <Circle size={size * 0.45} fill={color} />
    </Node>
  );
  return {
    node,
    ref: g,
    pulse: function* (times = 3) {
      for (let i = 0; i < times; i++) {
        ring().size(size).opacity(1);
        yield* all(ring().size(size * 1.9, 0.7), ring().opacity(0, 0.7));
      }
      ring().size(size).opacity(1);
    },
  };
}

/** Doğru (✓) / yanlış (✗) rozeti */
export function mark(ok: boolean, pos: [number, number], size = 64) {
  const g = createRef<Circle>();
  const node = (
    <Circle
      ref={g}
      position={pos}
      size={size}
      fill={ok ? C.good : C.bad}
      scale={0}
      layout
      justifyContent={'center'}
      alignItems={'center'}
    >
      <T text={ok ? '✓' : '✕'} fontSize={size * 0.55} fontWeight={800} fill={'#fff'} />
    </Circle>
  );
  return {node, ref: g, show: () => g().scale(1, 0.45, easeOutBack)};
}

/** "Videoyu durdurun" düşünme molası göstergesi */
export function pauseBadge(pos: [number, number], label = 'Durdur & Düşün') {
  const g = createRef<Rect>();
  const node = (
    <Rect
      ref={g}
      position={pos}
      layout
      alignItems={'center'}
      gap={16}
      padding={[14, 28]}
      radius={40}
      fill={C.accent}
      opacity={0}
    >
      <Rect layout gap={8}>
        <Rect width={10} height={30} radius={3} fill={'#fff'} />
        <Rect width={10} height={30} radius={3} fill={'#fff'} />
      </Rect>
      <T text={label} fontSize={30} fontWeight={700} fill={'#fff'} />
    </Rect>
  );
  return {node, ref: g};
}

export function* popIn(n: Node, d = 0.5) {
  n.scale(0.6);
  n.opacity(0);
  yield* all(n.scale(1, d, easeOutBack), n.opacity(1, d * 0.6));
}

export function* fadeOutAll(nodes: Node[], d = 0.4) {
  yield* all(...nodes.map(n => n.opacity(0, d)));
}

export {waitFor};
