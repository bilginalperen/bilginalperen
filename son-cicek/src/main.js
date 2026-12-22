import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { V, lerp, ss, clamp } from './util.js';
import { DURATION, FPS, camera as camAt, path, GATE_Z, PLATEAU } from './film.js';
import { U, sky, city, clockTower, canyon, plateau, lionGate } from './world.js';
import { courier, hunters, girl, particles } from './actors.js';

const q = new URLSearchParams(location.search), W = +(q.get('w') || 1080), H = Math.round(W * 16 / 9);
await Promise.all([document.fonts.load('600 40px Oswald', 'ÇŞİabc'), document.fonts.load('600 40px Cinzel', 'ÇŞİabc')]);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, W / H, .15, 2600); scene.fog = new THREE.FogExp2(0, .004);

const skyM = sky(scene), cityG = city(scene), towerG = clockTower(scene), canyonG = canyon(scene), platG = plateau(scene), gateG = lionGate(scene);
const drone = courier(scene), hunt = hunters(scene, drone.orient), kid = girl(scene), parts = particles(scene);
const hemi = new THREE.HemisphereLight(0x5a6cff, 0x301830, .7); scene.add(hemi);
const key = new THREE.DirectionalLight(0x88a8ff, .8), fill = new THREE.DirectionalLight(0x9fb4ff, 0); scene.add(key, key.target, fill, fill.target);
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -10, near: 1, far: 120 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03;

// Islak cadde ve kanyon suyu tek yansıma düzlemi
const mirror = new Reflector(new THREE.PlaneGeometry(420, 1330), { textureWidth: W >> 1, textureHeight: H >> 1, clipBias: .003, multisample: 0, shader: { name: 'Wet',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, fogColor: { value: null }, fogDensity: { value: 0 }, dawn: { value: 0 } },
  vertexShader: `uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 color,fogColor;uniform float time,fogDensity,dawn;varying vec4 u;varying vec3 w;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float d=length(cameraPosition-w),wt=smoothstep(-640.,-690.,w.z);vec3 V=normalize(cameraPosition-w);
      vec2 a=vec2(n(w.xz*1.3+time*vec2(.4,2.6)),n(w.xz*1.3+9.-time*vec2(.5,-2.2)))-.5;vec2 b=vec2(n(w.xz*.35+time*vec2(.2,1.6)),n(w.xz*.35+4.))-.5;
      vec2 r=mix((vec2(n(w.xz*3.),n(w.xz*3.+5.))-.5)*.5,a*1.1+b*1.7,wt)/(1.+d*.035);
      vec2 uv=u.xy/u.w;vec3 R=vec3(0.);for(int i=0;i<5;i++){float k=float(i)-2.;R+=min(texture2D(tDiffuse,uv+r*vec2(.05,.09)+vec2(0.,k*mix(.011,.005,wt))).rgb,vec3(6.));}R/=5.;
      float F=mix(.10,1.,pow(1.-max(V.y,0.),mix(2.2,3.2,wt)));float pud=smoothstep(.35,.62,n(w.xz*.16)+.25*n(w.xz*.7));
      vec3 road=vec3(.012,.013,.02)*(0.7+.6*n(w.xz*9.));float ln=smoothstep(.16,.1,abs(abs(w.x)-4.))*step(.45,fract(w.z*.12));road+=vec3(.05,.55,.7)*ln*.8;road+=vec3(.9,.25,.5)*smoothstep(.12,.05,abs(abs(w.x)-11.5))*.9;
      vec3 deep=mix(vec3(.01,.03,.05),vec3(.07,.07,.08),dawn);vec3 c=mix(road*step(abs(w.x),12.5)+road*.3+R*F*mix(.45,.95,pud),deep+R*F*.9+smoothstep(.36,.5,a.x+b.y*.5)*.12*vec3(.7,.8,1.),wt);
      float f=1.-exp(-d*d*fogDensity*fogDensity);gl_FragColor=vec4(mix(c,fogColor,f),1.);}` } });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, -470); scene.add(mirror);
const mu = mirror.material.uniforms; mu.time = U.time; mu.fogColor = U.fogColor; mu.fogDensity = U.fogDensity; mu.dawn = U.dawn;

// Başlık
const tc = document.createElement('canvas'); tc.width = 1080; tc.height = 1920; { const g = tc.getContext('2d'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(70,15,5,.8)'; g.shadowBlur = 26; g.font = '600 138px Cinzel'; g.letterSpacing = '10px'; g.fillText('SON', 545, 400); g.fillText('ÇİÇEK', 545, 545); g.font = '600 50px Oswald'; g.letterSpacing = '16px'; g.fillText('ÇORUM  2184', 548, 640); }
const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.NoColorSpace;

const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: +(q.get('aa') || 4) });
const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .5, .65, .9); comp.addPass(bloom);
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, title: { value: tt }, ta: { value: 0 }, time: U.time, blur: { value: 0 }, ctr: { value: new THREE.Vector2(.5, .5) }, sun: { value: new THREE.Vector3(.5, .5, 0) }, fade: { value: 1 }, exp: { value: 1 }, dawn: U.dawn },
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse,title;uniform float time,blur,fade,exp,dawn,ta;uniform vec2 ctr;uniform vec3 sun;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 d=v-ctr;float j=h(gl_FragCoord.xy+fract(time)*61.);float e=smoothstep(.12,.75,length(d*vec2(.8,1.)));vec3 c=vec3(0.);
      if(blur>.004){for(int i=0;i<12;i++){float k=(float(i)+j)/12.;vec2 p=v-d*k*blur*e;float ca=.0022*e;c+=vec3(texture2D(tDiffuse,p+d*ca).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p-d*ca).b);}c/=12.;}
      else{vec2 o=(v-.5)*.0018*length(v-.5);c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);}
      if(sun.z>.01){vec2 s=(sun.xy-v)/26.;vec2 p=v+s*j;float w=1.;vec3 g=vec3(0.);for(int i=0;i<26;i++){g+=max(min(texture2D(tDiffuse,p).rgb,vec3(4.))-1.,0.)*w*smoothstep(.55,.05,length((p-sun.xy)*vec2(1.,1.5)));w*=.955;p+=s;}c+=g/26.*sun.z*vec3(1.,.72,.45);}
      c*=exp;c=aces(c);c=mix(c,c*mix(vec3(.94,1.,1.07),vec3(1.05,1.,.94),smoothstep(.1,.7,c.g)),.6);
      c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),mix(.25,.5,dawn));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);
      vec2 q=v-.5;c*=1.-.55*dot(q,q)*1.25;c+=(h(gl_FragCoord.xy*.7+fract(time*7.)*100.)-.5)*.028;
      vec4 T=texture2D(title,v);c=mix(c,vec3(1.,.97,.9)*step(.001,T.a)*max(max(T.r,T.g),T.b)+0.*c,T.a*ta);
      gl_FragColor=vec4(c*fade,1.);}` }); comp.addPass(fin);

const mix3 = (a, b, k) => new THREE.Color().setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
window.renderAt = t => {
  const dawn = ss(20.5, 25.2, t) * .85 + ss(16, 21, t) * .15, can = ss(16.5, 19, t); U.time.value = t; U.dawn.value = dawn;
  const c0 = mix3([.045, .035, .105], [.05, .085, .15], can); U.fogColor.value.copy(c0.lerp(new THREE.Color(.60, .27, .24), dawn)); U.fogDensity.value = lerp(lerp(lerp(.0032, .0052, ss(0, 3, t)), .0075, can), .0008, ss(22, 24.5, t));
  scene.fog.color.copy(U.fogColor.value); scene.fog.density = U.fogDensity.value;
  const c = camAt(t); cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); skyM.position.copy(cam.position);
  hemi.color.copy(mix3([.35, .42, 1], [.62, .62, 1], dawn)); hemi.groundColor.copy(mix3([.25, .1, .28], [.42, .24, .15], dawn)); hemi.intensity = lerp(lerp(.55, 1.5, can), 1.15, dawn);
  const late = t > 23.4; key.color.copy(mix3([.5, .66, 1], [1, .62, .32], late ? 1 : 0)); key.intensity = late ? 4.2 * ss(23.2, 25, t) : lerp(.5, 2.0, can);
  key.target.position.set(0, PLATEAU, GATE_Z + 4); key.position.copy(key.target.position).add(late ? V(-13, 15, -52) : V(20, 60, 30)); key.castShadow = t > 24.5;
  fill.target.position.copy(key.target.position); fill.position.copy(key.target.position).add(V(12, 14, 30)); fill.color.setRGB(1, .72, .62); fill.intensity = 1.0 * ss(24, 26, t);
  cityG.visible = towerG.visible = t < 22; canyonG.visible = t > 12; platG.visible = t > 17; gateG.visible = kid.G.visible = t > 22.5; mirror.visible = t < 24.2;
  if (cityG.visible) { cityG.userData.update(t); towerG.userData.update(t); } gateG.userData.update(t);
  drone.update(t); hunt.update(t); parts.update(t); kid.update(t, t < 30.2 ? path(t) : drone.fl.position.clone().add(V(0, .25, 0)));
  bloom.strength = lerp(.3, .22, dawn); bloom.threshold = lerp(.85, 1.3, dawn);
  const fu = fin.uniforms, d = path(t).project(cam); fu.blur.value = .13 * c.speed; fu.ctr.value.set(clamp(d.x * .5 + .5, .2, .8), clamp(d.y * .5 + .5, .2, .8));
  const sd = V(0, .075, -1).normalize().multiplyScalar(1000).add(cam.position), sf = sd.clone().sub(cam.position).dot(cam.getWorldDirection(V(0, 0, 0))) > 0; sd.project(cam); fu.sun.value.set(sd.x * .5 + .5, sd.y * .5 + .5, sf ? ss(23.4, 25, t) * .4 * (1 - ss(.7, 1.6, Math.max(Math.abs(sd.x), Math.abs(sd.y)))) : 0);
  fu.exp.value = lerp(1.35, 1.0, dawn); fu.fade.value = ss(0, .7, t) * (1 - ss(DURATION - .55, DURATION - .05, t)); fu.ta.value = ss(33.4, 34.4, t);
  comp.render(); return renderer.info.render.calls;
};
if (q.has('play')) { const s = performance.now(); (function f() { renderAt(((performance.now() - s) / 1000) % DURATION); requestAnimationFrame(f); })(); }
window.ready = true;
