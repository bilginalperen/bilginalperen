import {Circle, Line, Node, Rect} from '@motion-canvas/2d';
import {createSignal, Vector2} from '@motion-canvas/core';
import {C} from './theme';
import {FigureHandle, makeFigure, Pose, POSES} from './figure';

export const FLOOR_Y = 310;
export const DESK_Y = -45;

/**
 * Yan görünüşte iş istasyonu: sandalye (figürün kalçasını izler), masa, monitör,
 * klavye, fare, bel yastığı ve ayak desteği. Tüm ayarlanabilir parçalar sinyaldir.
 */
export function makeWorkstation(initial: Pose = POSES.correct) {
  const fig: FigureHandle = makeFigure(initial);
  const p = fig.pose;
  const monX = createSignal(300); // monitörün x konumu
  const monTop = createSignal(-288); // ekranın üst kenarı
  const footrest = createSignal(0); // 0..1 görünürlük
  const cushion = createSignal(0); // bel yastığı
  const chairOpacity = createSignal(1);
  const deskOpacity = createSignal(1);
  const monitorOpacity = createSignal(1);
  const kbOpacity = createSignal(1);

  const seatTop = () => p().hip.y + 30;
  const SEAT_BACK = -112;
  const SEAT_FRONT = 62;
  const MON_H = 190;

  const node = (
    <Node>
      {/* Zemin */}
      <Line points={[[-420, FLOOR_Y], [640, FLOOR_Y]]} stroke={C.floor} lineWidth={8} lineCap={'round'} />

      {/* Masa */}
      <Node opacity={deskOpacity}>
        <Rect x={540} y={(DESK_Y + FLOOR_Y) / 2} width={20} height={FLOOR_Y - DESK_Y} fill={C.furnitureDark} />
        <Rect x={330} y={DESK_Y + 10} width={480} height={20} radius={6} fill={C.furniture} />
        {/* Monitör */}
        <Node opacity={monitorOpacity}>
        <Rect x={() => monX() + 28} y={DESK_Y - 4} width={110} height={10} radius={5} fill={C.metal} />
        <Rect
          x={() => monX() + 30}
          y={() => (monTop() + MON_H * 0.6 + DESK_Y) / 2}
          width={14}
          height={() => DESK_Y - (monTop() + MON_H * 0.6)}
          fill={C.metal}
        />
        <Rect x={monX} y={() => monTop() + MON_H / 2} width={22} height={MON_H} radius={6} fill={C.screen} />
        <Rect x={() => monX() - 9} y={() => monTop() + MON_H / 2} width={4} height={MON_H - 20} radius={2} fill={'#6FB3C8'} />
        </Node>
        {/* Klavye ve fare */}
        <Node opacity={kbOpacity}>
          <Rect x={168} y={DESK_Y - 7} width={130} height={14} radius={5} fill={'#3E4A52'} />
          <Rect x={258} y={DESK_Y - 8} width={34} height={16} radius={8} fill={'#3E4A52'} />
        </Node>
      </Node>

      {/* Sandalye */}
      <Node opacity={chairOpacity}>
        {/* ayak + tekerlekler */}
        <Line points={[[-120, FLOOR_Y - 22], [40, FLOOR_Y - 22]]} stroke={'#4A545B'} lineWidth={12} lineCap={'round'} />
        <Circle x={-118} y={FLOOR_Y - 10} size={20} fill={'#2C3439'} />
        <Circle x={38} y={FLOOR_Y - 10} size={20} fill={'#2C3439'} />
        {/* gazlı piston */}
        <Line
          points={() => [new Vector2(-40, seatTop() + 16), new Vector2(-40, FLOOR_Y - 22)]}
          stroke={C.metal}
          lineWidth={18}
        />
        {/* oturak */}
        <Rect
          x={(SEAT_BACK + SEAT_FRONT) / 2}
          y={() => seatTop() + 10}
          width={SEAT_FRONT - SEAT_BACK}
          height={24}
          radius={12}
          fill={'#3B6E73'}
        />
        {/* sırtlık */}
        <Line
          points={() => [new Vector2(SEAT_BACK - 6, seatTop()), new Vector2(SEAT_BACK - 26, seatTop() - 250)]}
          stroke={'#3B6E73'}
          lineWidth={26}
          lineCap={'round'}
        />
        {/* bel yastığı */}
        <Rect
          x={SEAT_BACK + 10}
          y={() => seatTop() - 80}
          width={26}
          height={78}
          radius={13}
          fill={C.accent}
          opacity={cushion}
          scale={() => 0.5 + cushion() * 0.5}
        />
      </Node>

      {/* Ayak desteği */}
      <Node opacity={footrest}>
        <Line points={[[80, FLOOR_Y - 34], [210, FLOOR_Y - 14]]} stroke={C.accent} lineWidth={22} lineCap={'round'} />
      </Node>

      {fig.node}
    </Node>
  ) as Node;

  const eye = () => p().head.add(new Vector2(25, -4));

  return {
    node,
    fig,
    monX,
    monTop,
    footrest,
    cushion,
    chairOpacity,
    deskOpacity,
    monitorOpacity,
    kbOpacity,
    seatTop,
    eye,
    SEAT_FRONT,
    MON_H,
  };
}
