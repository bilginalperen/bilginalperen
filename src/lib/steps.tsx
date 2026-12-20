import {Circle, Node, Rect, Txt, View2D} from '@motion-canvas/2d';
import {all, createRef, easeOutBack, easeOutCubic} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from './theme';
import {T} from './ui';

/** Sağ paneldeki adım listesi: bekliyor → etkin → tamamlandı. */
export function stepPanel(
  view: View2D,
  heading: string,
  steps: [string, string][],
  x = 600,
  top = -300,
  width = 640,
) {
  const root = createRef<Node>();
  const cards: Rect[] = [];
  const badges: Circle[] = [];
  const nums: Txt[] = [];
  view.add(
    <Node ref={root} x={x} opacity={0}>
      <T
        text={heading}
        fontFamily={FONT_DISPLAY}
        fontSize={72}
        fontWeight={800}
        y={top - 40}
        x={-width / 2}
        offset={[-1, 0]}
      />
    </Node>,
  );
  steps.forEach(([t, hint], i) => {
    const card = createRef<Rect>();
    const badge = createRef<Circle>();
    const num = createRef<Txt>();
    root().add(
      <Rect
        ref={card}
        x={-width / 2}
        y={top + 90 + i * 150}
        offset={[-1, 0]}
        width={width}
        layout
        alignItems={'center'}
        gap={24}
        padding={[20, 26]}
        radius={24}
        fill={C.card}
        opacity={0.45}
        shadowColor={'#00000012'}
        shadowBlur={18}
        shadowOffsetY={4}
      >
        <Circle ref={badge} size={60} fill={'#C9C2B8'} layout justifyContent={'center'} alignItems={'center'}>
          <T ref={num} text={`${i + 1}`} fontSize={30} fontWeight={800} fill={'#fff'} />
        </Circle>
        <Rect layout direction={'column'} gap={4}>
          <T text={t} fontSize={36} fontWeight={700} />
          <T text={hint} fontSize={27} fill={C.inkSoft} textWrap width={width - 140} />
        </Rect>
      </Rect>,
    );
    cards.push(card());
    badges.push(badge());
    nums.push(num());
  });
  return {
    root,
    cards,
    show: function* () {
      root().y(30);
      yield* all(root().opacity(1, 0.6), root().y(0, 0.6, easeOutCubic));
    },
    activate: function* (i: number) {
      yield* all(
        cards[i].opacity(1, 0.4),
        cards[i].scale(1.04, 0.4),
        badges[i].fill(C.primary, 0.4),
        cards[i].stroke(C.primary, 0.4),
        cards[i].lineWidth(4, 0.4),
      );
    },
    done: function* (i: number) {
      nums[i].text('✓');
      yield* all(
        badges[i].fill(C.good, 0.4),
        cards[i].scale(1, 0.4),
        cards[i].stroke(C.good, 0.4),
        cards[i].lineWidth(0, 0.4),
        badges[i].scale(1.25, 0.2).to(1, 0.3, easeOutBack),
      );
    },
  };
}
