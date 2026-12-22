// Dünya: neon Çorum, Saat Kulesi, İncesu Kanyonu ve Hattuşa Aslanlı Kapı
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, rng, lerp, ss, clamp, noise, fbm } from './util.js';
import { TOWER, CLIFF_Z, PLATEAU, GATE_Z, ARCH_Z, canyonX } from './film.js';

export const U = { // tüm özel shader'ların paylaştığı uniform'lar
  time: { value: 0 }, fogColor: { value: new THREE.Color() }, fogDensity: { value: .004 }, dawn: { value: 0 },
};
const FOG = `uniform vec3 fogColor;uniform float fogDensity;vec3 applyFog(vec3 c,float d){float f=1.-exp(-d*d*fogDensity*fogDensity);return mix(c,fogColor,f);}`;
const U3 = extra => ({ time: U.time, fogColor: U.fogColor, fogDensity: U.fogDensity, dawn: U.dawn, ...extra });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });

// Taş ve toprak için dünya uzayında 3B gürültü dokusu
const gritty = (m, f = 1, k = 1) => { m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gp;').replace('#include <project_vertex>', '#include <project_vertex>\ngp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 gp;float gh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    {vec3 g=(gp-vec3(0.,45.,-1161.))*${f.toFixed(2)};float a=gn(g*1.7)*.5+gn(g*6.)*.3+gn(g*23.)*.2;float pit=smoothstep(.62,.8,gn(g*11.))*.35;float fade=exp(-length(vViewPosition)*.02);diffuseColor.rgb*=mix(1.,(.55+.95*a-pit),${k.toFixed(2)}*fade);}`); }; m.customProgramCacheKey = () => 'g' + f + k; return m; };
export function sky(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U3({}),
    vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 d;uniform float time,dawn;uniform vec3 fogColor;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);
        vec3 ng=mix(fogColor,vec3(.008,.014,.05),smoothstep(0.,.55,y));
        vec3 dg=mix(vec3(1.05,.40,.13),vec3(.62,.20,.24),smoothstep(0.,.15,y));dg=mix(dg,vec3(.05,.10,.30),smoothstep(.12,.6,y));
        vec3 c=mix(ng,dg,dawn);
        vec2 q=v.xz/(y+.12);float cl=smoothstep(.45,.8,fb(q*1.3+time*.012));
        vec3 sun=normalize(vec3(0.,.075,-1.));float s=max(dot(v,sun),0.);
        c=mix(c,mix(vec3(.10,.03,.12),vec3(1.2,.42,.26)*(.4+pow(s,6.)),dawn),cl*.55*smoothstep(.0,.12,y));
        c+=dawn*(vec3(1.6,.75,.3)*pow(s,24.)*.4+vec3(9.,6.,3.)*smoothstep(.9988,.9993,s));
        vec2 g=vec2(atan(v.z,v.x)*140.,v.y*140.);float st=step(.992,h(floor(g)))*smoothstep(.45,.0,length(fract(g)-.5));
        c+=st*(1.-dawn)*smoothstep(.12,.5,y)*(1.-cl)*(.6+.4*sin(time*3.+h(floor(g))*90.));
        gl_FragColor=vec4(c,1.);}`,
  }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return m;
}

function signTexture(text, color, vertical) {
  const c = document.createElement('canvas'), W = vertical ? 160 : 640, H = vertical ? 900 : 160; c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#05060c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = color; g.lineWidth = 7; g.strokeRect(9, 9, W - 18, H - 18);
  g.fillStyle = '#fff'; g.shadowColor = color; g.shadowBlur = 22; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (vertical) { const n = text.length, s = Math.min(120, (H - 50) / n); g.font = `600 ${s * .92}px Oswald`; for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) g.fillText(text[i], W / 2, H / 2 + (i - (n - 1) / 2) * s); }
  else { let s = 104; g.font = `600 ${s}px Oswald`; while (g.measureText(text).width > W - 60) g.font = `600 ${--s}px Oswald`; g.fillText(text, W / 2, H / 2 + 6); g.fillText(text, W / 2, H / 2 + 6); }
  g.globalCompositeOperation = 'multiply'; g.shadowBlur = 0; g.fillStyle = color; g.globalAlpha = .55; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function city(scene) {
  const R = rng(1884), G = new THREE.Group(); scene.add(G);
  const list = []; // x,z,w,h,d
  for (const side of [-1, 1]) for (let row = 0; row < 6; row++) {
    let z = 190; while (z > -690) {
      const w = lerp(13, 26, R()), d = lerp(14, 28, R()); z -= d / 2;
      const plaza = Math.abs(z - TOWER.z) < 52 ? 1 : 0;
      const x = side * ((13 + plaza * 30) + w / 2 + row * 32 + R() * 3);
      const edge = 1 - ss(-560, -690, z) * .65;
      const h = (row === 0 ? lerp(24, 62, R()) : lerp(34, 80 + row * 13, R() * R() + .15 * R())) * edge;
      if (!(row < 2 && plaza && false)) list.push([x, z, w, h, d, R()]);
      z -= d / 2 + (R() < .18 ? 9 : 1.2);
    }
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: U3({}),
    vertexShader: `varying vec3 wp,nn,sc,lp;flat varying float sd;varying float ds;attribute float seed;
      void main(){sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lp=position;nn=normal;sd=seed;
      vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;vec4 v=viewMatrix*w;ds=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 wp,nn,sc,lp;flat varying float sd;varying float ds;uniform float time;${FOG}
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      void main(){vec3 base=mix(vec3(.028,.034,.06),vec3(.055,.04,.06),sd);
        float hy=wp.y/sc.y;vec3 c=base;
        vec3 neon=sd<.33?vec3(.05,.85,1.):sd<.62?vec3(1.,.14,.6):sd<.84?vec3(1.,.5,.1):vec3(.4,.25,1.);
        c+=neon*.10*exp(-wp.y*.055);
        if(abs(nn.y)<.5){float u=abs(nn.x)>.5?wp.z:wp.x;float wd=abs(nn.x)>.5?sc.z:sc.x;float lu=(abs(nn.x)>.5?lp.z:lp.x)+.5;
          float aa=clamp(ds*.012,.0,1.);vec2 cs=sd<.5?vec2(1.9,3.):vec2(2.8,3.4);vec2 g=vec2(u,wp.y)/cs;vec2 id=floor(g),f=fract(g);
          float r=h(id+floor(sd*91.));float fl=h(vec2(id.y,sd*37.));
          float on=step(.60,r)*step(.22,fl);on*=.82+.18*step(.03,fract(r*17.+time*.11));
          float e=.06+aa*.12;float m=smoothstep(.14-e,.14+e,f.x)*smoothstep(.14-e,.14+e,1.-f.x)*smoothstep(.2-e,.2+e,f.y)*smoothstep(.16-e,.16+e,1.-f.y);
          vec3 wc=mix(vec3(1.,.62,.28),vec3(.45,.78,1.),step(.78,h(id.yx+sd)));wc=mix(wc,neon,step(.93,r));
          float inside=.55+.45*sin(f.x*9.+r*40.)*(1.-aa);
          c+=wc*on*m*inside*(.5+r*.95);c*=mix(.72,1.,m);
          float ex=min(lu,1.-lu)*wd;c+=neon*1.7*smoothstep(.26+aa*.3,.0,ex)*step(.35,fract(sd*7.7));
          float bt=smoothstep(.35+aa*.4,0.,abs(sc.y-wp.y-.5));c+=neon*2.*bt*step(.3,fract(sd*3.3));
          if(wp.y<4.2){float sh=step(.3,h(vec2(floor(u/5.),sd)));c+=mix(neon,vec3(1.,.55,.25),.6)*sh*.55*smoothstep(4.2,3.4,wp.y)*step(.06,fract(u/5.))*step(.7,wp.y);}
        }else c+=neon*.05;
        c=applyFog(c,ds);gl_FragColor=vec4(c,1.);}`,
  });
  const im = new THREE.InstancedMesh(box, mat, list.length), M = new THREE.Matrix4(), seed = new Float32Array(list.length);
  list.forEach((b, i) => { M.makeScale(b[2], b[3], b[4]); M.setPosition(b[0], 0, b[1]); im.setMatrixAt(i, M); seed[i] = b[5]; });
  box.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 1)); im.frustumCulled = false; G.add(im);
  // Çatı ayrıntıları
  const det = []; for (const b of list) if (R() < .7) { const g = R() < .5 ? new THREE.BoxGeometry(b[2] * .4, 3 + R() * 4, b[4] * .4) : new THREE.CylinderGeometry(.12, .22, 12, 5); g.translate(b[0] + (R() - .5) * 5, b[3] + 2, b[1]); det.push(g); }
  G.add(new THREE.Mesh(mergeGeometries(det.map(g => g.toNonIndexed())), std(0x11131f)));
  // Tabelalar
  const words = [['LEBLEBİ', '#ffb020', 1], ['ÇORUM', '#26e0ff', 1], ['HİTİT CAFE', '#ff3d9a', 0], ['HATTUŞA EKSPRES', '#26e0ff', 0], ['SICAK LEBLEBİ', '#ff7a1a', 0], ['NOHUT 2184', '#ffb020', 1], ['SAAT KULESİ ↑', '#ff3d9a', 0], ['İSKİLİP DOLMASI', '#5dff9b', 0], ['ALACAHÖYÜK', '#a97bff', 1], ['ÇAY', '#ff5533', 1], ['OSMANCIK PİRİNCİ', '#5dff9b', 0], ['SUNGURLU', '#26e0ff', 1], ['KARGI TULUM', '#ffb020', 0], ['7/24 AÇIK', '#ff3d9a', 0]];
  const mats = words.map(w => new THREE.MeshBasicMaterial({ map: signTexture(...[w[0], w[1], !!w[2]]), color: new THREE.Color(2.1, 2.1, 2.1)  }));
  const front = list.filter(b => Math.abs(b[0]) - b[2] / 2 < 17); let k = 0;
  for (const b of front) for (let q = 0; q < 2; q++) {
    if (R() < .22) continue; const i = k++ % words.length, vert = words[i][2], side = Math.sign(b[0]);
    const s = vert ? lerp(2.2, 3.2, R()) : lerp(7, 9.5, R()), m = new THREE.Mesh(vert ? new THREE.PlaneGeometry(s, s * 5.6) : new THREE.PlaneGeometry(s, s / 4), mats[i]);
    const y = lerp(7, Math.min(b[3] - 9, 34), R());
    if (vert) { m.position.set(side * (Math.abs(b[0]) - b[2] / 2 - s / 2 - .4), y + 4, b[1] + (R() - .5) * b[4] * .8); }
    else { m.position.set(side * (Math.abs(b[0]) - b[2] / 2 - .25), y, b[1] + (q - .5) * b[4] * .3); m.rotation.y = -side * Math.PI / 2; }
    G.add(m); if (vert) { const b2 = m.clone(); b2.rotation.y = Math.PI; b2.position.z -= .1; G.add(b2); }
  }
  // Hologram: dev leblebi reklamı ve köprüler
  const br = []; for (const [z, y] of [[-140, 34], [-268, 26], [-498, 27], [-585, 22]]) { const g = new THREE.BoxGeometry(30, 2.6, 4); g.translate(0, y, z); br.push(g); }
  G.add(new THREE.Mesh(mergeGeometries(br), std(0x161a2a)));
  const ledm = new THREE.MeshBasicMaterial({ color: new THREE.Color(.2, 2.4, 3) });
  for (const [z, y] of [[-140, 34], [-268, 26], [-498, 27], [-585, 22]]) for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(27, .16, .1), ledm); l.position.set(0, y + s * 1.2, z + 2.05); G.add(l); }
  // Havadaki trafik
  const N = 420, car = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .3, 3.4), new THREE.MeshBasicMaterial(), N), cd = [];
  for (let i = 0; i < N; i++) { const s = R() < .5 ? -1 : 1, lane = i % 3; cd.push({ x: s * (lane === 0 ? 9.5 + R() : lane === 1 ? 29 + R() * 2 : 61 + R() * 2), y: lane === 0 ? 40 + (i % 4) * 5 : 30 + (i % 7) * 9, z: R() * 900, v: s * lerp(22, 34, R()) }); car.setColorAt(i, s > 0 ? new THREE.Color(3.2, .35, .2) : new THREE.Color(2.6, 2.5, 2.1)); }
  car.frustumCulled = false; G.add(car);
  G.userData.update = t => { cd.forEach((c, i) => { let z = ((c.z - c.v * t) % 900 + 900) % 900; M.identity().setPosition(c.x, c.y, 190 - z); car.setMatrixAt(i, M); }); car.instanceMatrix.needsUpdate = true; };
  return G;
}

export function clockTower(scene) {
  const G = new THREE.Group(); G.position.copy(TOWER); scene.add(G);
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), R = rng(5);
  g.fillStyle = '#b89968'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) { const v = 150 + R() * 50; g.fillStyle = `rgb(${v + 28},${v},${v * .66})`; g.fillRect(k * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(4, 6); tx.anisotropy = 4;
  const st = std(0xffffff, { map: tx, emissive: 0xffa040, emissiveMap: tx, emissiveIntensity: .10 }), trim = std(0xd9bd8a, { emissive: 0xff9a40, emissiveIntensity: .1 });
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; G.add(o); return o; };
  add(new THREE.CylinderGeometry(9, 10, 1.2, 8), trim, .6);
  add(new THREE.CylinderGeometry(4.6, 5, 9, 8), st, 5.5); add(new THREE.CylinderGeometry(5.2, 4.8, .9, 8), trim, 10.4);
  add(new THREE.CylinderGeometry(3.1, 3.7, 20, 24), st, 20.8);
  for (const y of [13, 19, 25]) add(new THREE.TorusGeometry(3.55 - (y - 13) * .03, .16, 8, 32), trim, y).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(4.9, 3.1, 1.8, 24), trim, 31.6); add(new THREE.CylinderGeometry(4.9, 4.9, .4, 24), trim, 32.7);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, p = add(new THREE.BoxGeometry(.18, 1.3, .18), trim, 33.5); p.position.x = Math.cos(a) * 4.6; p.position.z = Math.sin(a) * 4.6; }
  add(new THREE.TorusGeometry(4.6, .13, 6, 32), trim, 34.2).rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(5, 6.4, 5), st, 36); add(new THREE.BoxGeometry(5.8, .5, 5.8), trim, 39.4);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2, p = add(new THREE.CylinderGeometry(.2, .24, 3.2, 8), trim, 41.2); p.position.x = Math.cos(a) * 2; p.position.z = Math.sin(a) * 2; }
  add(new THREE.CylinderGeometry(2.6, 2.6, .35, 24), trim, 42.9); add(new THREE.SphereGeometry(2.4, 24, 12, 0, 7, 0, Math.PI / 2), std(0x4f7f86, { metalness: .7, roughness: .35 }), 43); add(new THREE.ConeGeometry(.16, 3, 8), std(0xffcc66, { metalness: 1, roughness: .3, emissive: 0xffaa33, emissiveIntensity: .6 }), 46.6);
  add(new THREE.SphereGeometry(.9, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.8, 1) }), 41.2);
  const fc = document.createElement('canvas'); fc.width = fc.height = 512; const f = fc.getContext('2d'); f.translate(256, 256);
  f.fillStyle = '#fff3d6'; f.beginPath(); f.arc(0, 0, 250, 0, 7); f.fill(); f.strokeStyle = '#1a1208'; f.lineWidth = 14; f.beginPath(); f.arc(0, 0, 240, 0, 7); f.stroke();
  f.fillStyle = '#1a1208'; f.font = '600 54px Cinzel'; f.textAlign = 'center'; f.textBaseline = 'middle'; 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((s, i) => { const a = i / 12 * Math.PI * 2; f.fillText(s, Math.sin(a) * 190, -Math.cos(a) * 190); });
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const fm = new THREE.MeshBasicMaterial({ map: ft, color: new THREE.Color(1.5, 1.35, 1.05) }), dark = new THREE.MeshBasicMaterial({ color: 0x120c05 });
  const hands = [];
  for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * Math.PI / 2; G.add(q); const d = new THREE.Mesh(new THREE.CircleGeometry(1.95, 40), fm); d.position.set(0, 36, 2.53); q.add(d); for (const [l, w, s] of [[1.05, .16, 1], [1.6, .1, 12]]) { const geo = new THREE.BoxGeometry(w, l, .04); geo.translate(0, l / 2 - .15, 0); const h = new THREE.Mesh(geo, dark); h.position.set(0, 36, 2.58); q.add(h); hands.push([h, s]); } }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, .8, .25) })); door.position.set(0, 3.5, 4.78); G.add(door);
  for (const [x, z] of [[14, 14], [-14, 14], [14, -14], [-14, -14]]) { const l = new THREE.PointLight(0xffa050, 420, 60, 1.8); l.position.set(x * 1.1, 6, z * 1.1); G.add(l); }
  G.userData.update = t => hands.forEach(([h, s]) => h.rotation.z = -(2.6 + t * .03) * s);
  return G;
}

const strata = (y, n) => { const k = .5 + .5 * Math.sin(y * 1.15 + n * 3); return new THREE.Color(.34, .19, .12).lerp(new THREE.Color(.62, .40, .25), k).lerp(new THREE.Color(.24, .16, .15), .45 * (noise(y * .7, 3, n) > .15)); };
export const ground = (x, z) => { const near = ss(16, 60, Math.hypot(x, z - GATE_Z)) * (z < GATE_Z ? lerp(1, ss(25, 170, Math.abs(x)), ss(0, 15, GATE_Z - z)) : 1); return PLATEAU + near * (fbm(x * .013, z * .013, 2) * 16 + 2) + fbm(x * .11, z * .11, 7) * .5 * ss(4, 12, Math.hypot(x, z - GATE_Z)); };

export function canyon(scene) {
  const G = new THREE.Group(); scene.add(G); const rock = std(0xffffff, { vertexColors: true, flatShading: true, roughness: .95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const NZ = 210, NV = 46, pos = [], col = [], idx = [];
    for (let i = 0; i <= NZ; i++) for (let j = 0; j <= NV; j++) {
      const z = lerp(-640, CLIFF_Z - 6, i / NZ), v = j / NV, g = ss(-650, -745, z), H = PLATEAU * g + fbm(z * .02, s * 9, 1) * 7 * g * (1 - ss(-1020, -1060, z));
      const wall = clamp(v / .7), out = clamp((v - .7) / .3), y0 = wall * H - 1.5;
      const ledge = Math.floor(wall * 7) / 7, half = lerp(26, lerp(12, 14.5, .5 + .5 * Math.sin(z * .05)), g);
      const n = fbm(z * .05, y0 * .06, s * 4, 4) * 9 + fbm(z * .2, y0 * .22, s * 3, 3) * 2.6;
      let x = half + ledge * 7 + wall * 3 + (n + 1.5) * g * (.35 + wall * .65) + out * out * 260;
      const y = y0 + (out > 0 ? fbm(z * .03, out * 8, s) * 5 * g * out : 0);
      pos.push(canyonX(z) + s * x, y, z); const c = strata(y0 + n * .5, s); if (out > .02) c.lerp(new THREE.Color(.3, .24, .13), .6); c.multiplyScalar(.7 + .3 * wall); col.push(c.r, c.g, c.b);
      if (i < NZ && j < NV) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    G.add(new THREE.Mesh(geo, rock));
  }
  const paint = (geo, k = 1) => { geo = geo.index ? geo.toNonIndexed() : geo; const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const q = strata(p.getY(i), 1); c.set([q.r * k, q.g * k, q.b * k], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.deleteAttribute('uv'); geo.computeVertexNormals(); return geo; };
  const rough = (geo, a, f) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + a * fbm(x * f + 5, y * f, z * f, 3), y + a * fbm(x * f, y * f + 9, z * f, 3), z + a * fbm(x * f, y * f, z * f + 3, 3)); } return geo; };
  // Doğal kemer: avcıların sonu
  const arch = rough(new THREE.TorusGeometry(17, 5, 12, 40, Math.PI), 4, .16); arch.scale(1, .82, 1.4); arch.translate(canyonX(ARCH_Z), 0, ARCH_Z); G.add(new THREE.Mesh(paint(arch, .9), rock));
  // Uçurum: kanyon sonu
  const cl = new THREE.PlaneGeometry(130, PLATEAU + 46, 150, 90); { const p = cl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + PLATEAU / 2; const l = Math.floor(y / 7); p.setXYZ(i, x + canyonX(CLIFF_Z), Math.min(y, ground(x, CLIFF_Z)), CLIFF_Z + 4 - l * .9 + fbm(x * .1, y * .12, 3) * 5 * (1 - ss(38, 45, y))); } } G.add(new THREE.Mesh(paint(cl), rock));
  // Şelale
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(9, ground(0, CLIFF_Z) + .5, 1, 30), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U3({}), vertexShader: `varying vec2 q;varying float ds;void main(){q=uv;vec3 p=position;p.z+=3.*(1.-uv.y)*(1.-uv.y)+2.-6.*uv.y;vec4 v=modelViewMatrix*vec4(p,1.);ds=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying float ds;uniform float time,dawn;${FOG}float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float a=n(vec2(q.x*13.+n(q*9.)*2.,q.y*14.+time*9.))*.6+n(vec2(q.x*34.,q.y*34.+time*17.))*.4;float e=smoothstep(0.,.2,q.x)*smoothstep(1.,.8,q.x);vec3 c=mix(vec3(.25,.4,.55),vec3(1.1,.8,.65),dawn)*(.35+a);gl_FragColor=vec4(applyFog(c,ds),e*.8*smoothstep(.2,.8,a+.25*(1.-q.y))*smoothstep(1.,.97,q.y));}` }));
  fall.position.set(0, ground(0, CLIFF_Z) / 2, CLIFF_Z + 4.5); G.add(fall);
  // Suda kayalar
  const R = rng(31), rs = []; for (let i = 0; i < 120; i++) { const z = lerp(-700, -1045, R()), s = R() < .5 ? -1 : 1, r = lerp(.6, 2.8, R() * R()); const g = rough(new THREE.IcosahedronGeometry(r, 1), r * .5, 1.1 / r); g.scale(1, .7, 1); g.translate(canyonX(z) + s * lerp(8.5, 13, R()), 0, z); rs.push(paint(g, .6)); } G.add(new THREE.Mesh(mergeGeometries(rs), rock));
  return G;
}

export function plateau(scene) {
  const G = new THREE.Group(); scene.add(G); const R = rng(77);
  const geo = new THREE.PlaneGeometry(900, 620, 180, 150); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, CLIFF_Z - 310);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = ground(x, z); const path = Math.exp(-x * x / 9) * ss(CLIFF_Z, CLIFF_Z - 20, z); p.setY(i, y - path * .12); const c = new THREE.Color(.20, .19, .07).lerp(new THREE.Color(.36, .27, .11), .5 + .5 * noise(x * .08, z * .08)).lerp(new THREE.Color(.5, .38, .25), path); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gm = new THREE.Mesh(geo, gritty(std(0xffffff, { vertexColors: true, roughness: 1 }), 1.4)); gm.receiveShadow = true; G.add(gm);
  // Uzak dağlar
  for (const [d, h, k] of [[330, 42, .55], [460, 78, .3], [620, 120, .12]]) { const s = new THREE.Shape(); s.moveTo(-1100, -60); for (let x = -1100; x <= 1100; x += 14) s.lineTo(x, h * (.35 + .9 * Math.abs(fbm(x * .006, d, 1, 5))) * (.45 + .55 * ss(20, 260, Math.abs(x)))); s.lineTo(1100, -60); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .27, .2).lerp(new THREE.Color(1.05, .5, .28), 1 - k), fog: false })); m.position.set(0, PLATEAU, GATE_Z - d); m.userData.mount = m.material.color.clone(); G.add(m); }
  // Bozkır otları (arkadan ışıklı)
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-.022, 0, 0, .022, 0, 0, 0, 1, 0], 3)); const N = 26000, gr = new THREE.InstancedMesh(blade, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U3({}),
    vertexShader: `uniform float time;varying float h,ds,r;void main(){h=position.y;vec4 w=instanceMatrix*vec4(position,1.);r=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*4375.);float s=sin(time*1.8+w.x*.35+w.z*.25)+.5*sin(time*3.7+w.x);w.x+=h*h*s*.09;vec4 v=viewMatrix*w;ds=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying float h,ds,r;uniform float dawn;${FOG}void main(){vec3 c=mix(vec3(.10,.07,.03),mix(vec3(.95,.55,.2),vec3(.75,.6,.25),r),h*h)*(.3+.75*dawn);gl_FragColor=vec4(applyFog(c,ds),1.);}` }), N);
  const D = new THREE.Object3D(); for (let i = 0; i < N; i++) { const near = i < N * .72; let x, z; do { x = (R() - .5) * (near ? 46 : 170); z = near ? lerp(-1118, -1186, R()) : lerp(-1066, -1240, R()); } while (Math.abs(x) < 1.9 + noise(z * .3, 1) * .6 && z > GATE_Z - 6 || (Math.abs(z - GATE_Z) < 2.4 && Math.abs(x) < 16)); D.position.set(x, ground(x, z) - .03, z); D.rotation.set(0, R() * 6.3, (R() - .5) * .5); const s = lerp(.22, .75, R()); D.scale.set(1.2, s, 1); D.updateMatrix(); gr.setMatrixAt(i, D.matrix); } gr.frustumCulled = false; G.add(gr);
  return G;
}

const roughen = (geo, a, f, sd = 0) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + a * fbm(x * f + sd, y * f, z * f, 3), y + a * fbm(x * f, y * f + sd + 9, z * f, 3), z + a * fbm(x * f + 4, y * f, z * f + sd, 3)); } geo.computeVertexNormals(); return geo; };
export function lionGate(scene) {
  const G = new THREE.Group(); G.position.set(0, PLATEAU, GATE_Z); scene.add(G);
  const stone = gritty(std(0xa8906f, { roughness: .95 })), dark = gritty(std(0x86715a, { roughness: 1 })), eyeM = new THREE.MeshBasicMaterial({ color: 0x000000 }), R = rng(1300);
  const add = (g, m, par = G) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  for (const s of [-1, 1]) {
    // Söve taşı: iç kenarı parabolik kemer
    const sh = new THREE.Shape(); sh.moveTo(1.75, -.4); sh.lineTo(4.5, -.4); sh.lineTo(4.4, 4.6); sh.quadraticCurveTo(3.4, 6.3, 1.35, 6.2); sh.quadraticCurveTo(1.05, 5.4, 1.28, 4.2); sh.quadraticCurveTo(1.7, 2.4, 1.75, -.4);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: true, bevelSize: .16, bevelThickness: .16, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, -1.6); if (s < 0) g.scale(-1, 1, 1);
    if (s < 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...a); } }
    add(roughen(g, .1, .9, s), stone);
    // Aslan
    const L = new THREE.Group(); L.position.set(s * 3.0, 0, 1.0); L.scale.setScalar(1.12); G.add(L);
    const E = (x, y, z, a, b, c, m = stone, n = .05) => { const g = new THREE.SphereGeometry(1, 28, 20); g.scale(a, b, c); const o = add(roughen(g, n, 2.4, x * 3 + y), m, L); o.position.set(x, y, z); return o; };
    E(0, 2.1, .05, 1.02, 1.5, .75); E(0, 3.35, .2, 1.08, 1.12, .72, dark, .14); // göğüs, yele
    for (let i = 0; i < 15; i++) { const a = -1.0 + i / 14 * 5.14; const t = E(Math.cos(a) * .93, 3.45 + Math.sin(a) * .95, .42, .26, .34, .3, dark, .05); t.rotation.z = a - 1.57; }
    E(0, 3.5, .72, .72, .74, .56); E(0, 3.28, 1.2, .43, .34, .42); // baş, burun
    E(0, 3.5, 1.52, .17, .11, .12, dark, .01); const mouth = E(0, 3.06, 1.36, .3, .15, .22, std(0x1a100a), .0); E(0, 2.88, 1.2, .34, .13, .32);
    for (const q of [-1, 1]) {
      E(q * .56, 4.13, .6, .2, .22, .12); E(q * .3, 3.76, 1.14, .23, .1, .14, dark, .02);
      const e = new THREE.Mesh(new THREE.SphereGeometry(.105, 16, 12), eyeM); e.position.set(q * .29, 3.62, 1.17); L.add(e);
      const leg = add(roughen(new THREE.CapsuleGeometry(.36, 1.5, 6, 16), .06, 2, q), stone, L); leg.position.set(q * .55, 1.0, .72);
      E(q * .55, .2, 1.15, .44, .3, .6); for (let k = -1; k <= 1; k++) E(q * .55 + k * .24, .17, 1.62, .14, .2, .2, stone, .02);
    }
  }
  // Kiklop duvarlar
  const bl = []; for (const s of [-1, 1]) for (let r = 0; r < 5; r++) { let x = 4.6; while (x < 24) { const w = lerp(1.2, 2.8, R()), h = 1.35; if (r > 3.2 - (x - 6) * .13 + R() * 1.4) { x += w; continue; } const g = roughen(new THREE.BoxGeometry(w * .97, h * .96, 2.6 + R() * .6, 5, 4, 5), .16, .9, x + r); g.translate(s * (x + w / 2), r * h + .45, -.5 + (x - 4) * -.05); bl.push(g); x += w; } }
  add(mergeGeometries(bl), dark);
  const fallen = []; for (let i = 0; i < 46; i++) { const r = lerp(.15, .8, R() * R()), g = roughen(new THREE.IcosahedronGeometry(r, 2), r * .5, 1 / r, i); const a = (R() < .5 ? -1 : 1) * lerp(5, 22, R()), z = lerp(2, 16, R()); g.translate(a, ground(a, GATE_Z + z) - PLATEAU + r * .2, z); fallen.push(g); } add(mergeGeometries(fallen), dark);
  G.userData.update = t => { const k = ss(25.6, 27.2, t); eyeM.color.setRGB(.02 + 3.2 * k, .015 + 1.6 * k, .01 + .3 * k); };
  return G;
}
