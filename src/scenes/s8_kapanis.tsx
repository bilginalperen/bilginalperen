import {Circle, makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, easeOutBack, easeOutCubic} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {background, popIn, T} from '../lib/ui';

function tile(icon: string, title: string, sub: string, x: number, color: string) {
  const r = createRef<Rect>();
  const node = (
    <Rect
      ref={r}
      x={x}
      width={380}
      height={360}
      radius={32}
      fill={C.card}
      shadowColor={'#0000001A'}
      shadowBlur={26}
      shadowOffsetY={8}
      layout
      direction={'column'}
      alignItems={'center'}
      justifyContent={'center'}
      gap={14}
      opacity={0}
    >
      <Circle size={120} fill={color} layout justifyContent={'center'} alignItems={'center'}>
        <T text={icon} fontSize={64} />
      </Circle>
      <T text={title} fontSize={40} fontWeight={800} />
      <T text={sub} fontSize={32} fill={C.inkSoft} />
    </Rect>
  );
  return {node, r};
}

export default makeScene2D(function* (view) {
  const tm = timing('s8_kapanis');
  const [c0, c1, c2, c3, c4, c5, c6] = tm.cues;
  const m = tm.markers;
  background(view);

  const head = createRef<Node>();
  view.add(
    <Node ref={head} y={-380} opacity={0}>
      <T text={'ÖZET'} fontSize={28} fontWeight={700} fill={C.accent} letterSpacing={4} y={-56} />
      <T text={'Dört ilke, tek bakışta'} fontFamily={FONT_DISPLAY} fontSize={70} fontWeight={800} />
    </Node>,
  );
  const tiles = [
    tile('💺', 'Sandalye', '→ vücudunuza', -630, C.primaryLight),
    tile('🖥️', 'Ekran', '→ gözlerinize', -210, C.primaryLight),
    tile('⌨️', 'Klavye & fare', '→ kollarınıza', 210, C.primaryLight),
    tile('🚶', 'Hareket', '→ unutmayın', 630, C.goodLight),
  ];
  const tilesRoot = createRef<Node>();
  view.add(<Node ref={tilesRoot} y={40}>{tiles.map(t => t.node)}</Node>);

  yield* all(head().opacity(1, 0.6), head().y(-360, 0.6, easeOutCubic));
  for (const [i, c] of [c1, c2, c3, c4].entries()) {
    yield* at(c);
    yield* popIn(tiles[i].r(), 0.5);
  }

  // Eylem planı (transfer)
  yield* at(c5);
  yield* all(head().opacity(0, 0.4), tilesRoot().y(-280, 0.7, easeOutCubic), tilesRoot().scale(0.55, 0.7, easeOutCubic));
  const task = createRef<Rect>();
  const box = createRef<Rect>();
  const tick = createRef<Node>();
  const steps = ['1  Tek bir değişiklik seçin', '2  Bugün uygulayın', '3  Bir hafta sonra değerlendirin'];
  view.add(
    <Rect
      ref={task}
      y={120}
      width={1200}
      layout
      direction={'column'}
      gap={22}
      padding={[40, 56]}
      radius={36}
      fill={C.card}
      shadowColor={'#0000001F'}
      shadowBlur={30}
      opacity={0}
    >
      <Rect layout alignItems={'center'} gap={22}>
        <Rect ref={box} width={56} height={56} radius={12} stroke={C.primary} lineWidth={5} layout justifyContent={'center'} alignItems={'center'}>
          <Node ref={tick} scale={0}>
            <T text={'✓'} fontSize={40} fontWeight={800} fill={C.good} />
          </Node>
        </Rect>
        <T text={'Bugünün görevi'} fontFamily={FONT_DISPLAY} fontSize={56} fontWeight={800} />
      </Rect>
      {steps.map(s => (
        <Rect layout padding={[12, 24]} radius={18} fill={C.primaryLight} opacity={0}>
          <T text={s} fontSize={36} fontWeight={600} fill={C.primary} />
        </Rect>
      ))}
    </Rect>,
  );
  yield* all(task().opacity(1, 0.5), task().y(100, 0.5, easeOutCubic));
  const st = task().children().slice(1);
  yield* at(c5 + 1.9);
  yield* st[0].opacity(1, 0.4);
  yield* at(c5 + 5.4);
  yield* st[1].opacity(1, 0.4);
  yield* at(c5 + 6.8);
  yield* st[2].opacity(1, 0.4);
  yield* at(c5 + 8.4);
  yield* all(tick().scale(1, 0.5, easeOutBack), box().stroke(C.good, 0.4));

  // Sağlık notu
  yield* at(c6);
  const note = createRef<Rect>();
  view.add(
    <Rect ref={note} y={455} layout alignItems={'center'} gap={16} padding={[12, 26]} radius={24} fill={C.badLight} opacity={0}>
      <T text={'⚕️'} fontSize={34} />
      <T text={'Ağrı sürüyorsa bir sağlık profesyoneline danışın.'} fontSize={30} fontWeight={600} fill={C.bad} />
    </Rect>,
  );
  yield* note().opacity(1, 0.5);

  // Kapanış kartı
  yield* at(m.saglikli - 0.2);
  const end = createRef<Rect>();
  view.add(
    <Rect ref={end} width={1920} height={1080} fill={C.bgDark} opacity={0}>
      <Rect width={140} height={10} radius={5} fill={C.accent} y={-140} />
      <T text={'Sağlıklı ve konforlu'} fontFamily={FONT_DISPLAY} fontSize={100} fontWeight={800} fill={'#fff'} y={-50} />
      <T text={'çalışmalar!'} fontFamily={FONT_DISPLAY} fontSize={100} fontWeight={800} fill={C.accent} y={60} />
      <T text={'Ofiste Ergonomi · Eğitim Videosu'} fontSize={34} fill={'#BFD3D8'} y={190} />
    </Rect>,
  );
  yield* end().opacity(1, 0.8);
  yield* at(tm.duration);
});
