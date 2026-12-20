import {useThread, waitFor} from '@motion-canvas/core';
import timeline from '../data/timeline.json';

export type SceneTiming = {
  duration: number;
  cues: number[];
  markers: Record<string, number>;
};

export function timing(id: string): SceneTiming {
  return (timeline.scenes as Record<string, SceneTiming>)[id];
}

/** Sahne zamanında `t` saniyesine kadar bekler (geçmişse hemen döner). */
export function* at(t: number) {
  const now = useThread().time();
  if (t > now + 1e-6) {
    yield* waitFor(t - now);
  }
}
