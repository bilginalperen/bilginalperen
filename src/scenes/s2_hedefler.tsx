import {makeScene2D, Node, Rect} from '@motion-canvas/2d';
import {all, createRef, easeOutCubic} from '@motion-canvas/core';
import {C, FONT_DISPLAY} from '../lib/theme';
import {at, timing} from '../lib/timing';
import {background, bullet, pauseBadge, popIn, T} from '../lib/ui';

export default makeScene2D(function* (view) {
  const tm = timing('s2_hedefler');
  const [c0, c1, c2, c3, c4, c5, c6] = tm.cues;
  background(view);

  const head = createRef<Node>();
  view.add(
    <Node ref={head} y={-390} opacity={0}>
      <T text={'ÖĞRENME HEDEFLERİ'} fontSize={28} fontWeight={700} fill={C.accent} letterSpacing={4} y={-56} />
      <T text={'Bu videonun sonunda…'} fontFamily={FONT_DISPLAY} fontSize={70} fontWeight={800} />
    </Node>,
  );

  const list = createRef<Node>();
  view.add(<Node ref={list} />);
  const items = [
    ['💺', 'Sandalyenizi vücudunuza göre ayarlayabileceksiniz.'],
    ['🖥️', 'Ekranınızı doğru mesafe ve yüksekliğe yerleştirebileceksiniz.'],
    ['⌨️', 'Klavye ve farenizi bileklerinizi yormadan kullanabileceksiniz.'],
    ['🚶', 'Gün içine kısa hareket molaları ekleyebileceksiniz.'],
  ].map(([icon, text], i) =>
    bullet(list, text, [-600, -200 + i * 130], icon, [C.primary, C.primary, C.primary, C.good][i], 1200),
  );

  yield* all(head().opacity(1, 0.6), head().y(-370, 0.6, easeOutCubic));
  for (const [i, c] of [c1, c2, c3, c4].entries()) {
    yield* at(c);
    yield* items[i].show(0.5);
  }

  // Yetişkin öğrenen: deneyim + öz-yönelim
  const banner = createRef<Rect>();
  view.add(
    <Rect
      ref={banner}
      y={390}
      layout
      alignItems={'center'}
      gap={26}
      padding={[24, 40]}
      radius={30}
      fill={C.primary}
      opacity={0}
    >
      <T text={'👤'} fontSize={48} />
      <T text={'Deneyiminiz en değerli kaynağınız: ezber yok, uygulama var.'} fontSize={36} fontWeight={600} fill={'#fff'} />
    </Rect>,
  );
  yield* at(c5);
  yield* all(list().opacity(0.45, 0.5), list().y(-30, 0.6), banner().opacity(1, 0.5));

  const pause = pauseBadge([0, 290], 'İsterseniz durdurun ve kendi masanızda deneyin');
  view.add(pause.node);
  yield* at(c6 + 2.2);
  yield* popIn(pause.ref(), 0.5);
  yield* all(banner().y(410, 0.4));

  yield* at(tm.duration - 0.5);
  yield* all(head().opacity(0, 0.5), list().opacity(0, 0.5), banner().opacity(0, 0.5), pause.ref().opacity(0, 0.5));
});
