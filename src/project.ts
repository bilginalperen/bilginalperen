import {makeProject} from '@motion-canvas/core';

import s1 from './scenes/s1_giris?scene';
import s2 from './scenes/s2_hedefler?scene';
import s3 from './scenes/s3_sandalye?scene';
import s4 from './scenes/s4_ekran?scene';
import s5 from './scenes/s5_klavye?scene';
import s6 from './scenes/s6_hareket?scene';
import s7 from './scenes/s7_senaryo?scene';
import s8 from './scenes/s8_kapanis?scene';

import narration from '../audio/narration.wav';

export default makeProject({
  scenes: [s1, s2, s3, s4, s5, s6, s7, s8],
  audio: narration,
});
