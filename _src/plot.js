// "Your place here", drawn offline: _src/plot-frames.py saves every building as a picture so phones never run 3D.
import { t as WebGLRenderer } from "../assets/three.module-DXszfDYw.js";
import {
  Mn as RenderTarget, K as Mesh, N as Group, X as Lambert, q as Basic, cn as Shader, sn as Scene, it as Camera,
  r as Box, h as Cylinder, d as Cone, fn as Ball, hn as Torus, nt as Octa, ot as Plane, a as Geometry, D as Attribute,
  E as Extrude, ln as Shape, st as Points, F as Hemi, S as Sun, l as Color, kn as V3, pn as Texture, k as Fog,
} from "../assets/three.core-CR8HpcOb.js";

const TAU = Math.PI * 2;
const SKY = `
uniform float t;uniform vec3 s;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*N(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return r;}
vec3 dusk(vec3 v){
 float h=max(0.,v.y),d=distance(v,s);
 vec3 c=mix(vec3(1.,.42,.2),vec3(.62,.17,.3),smoothstep(0.,.13,h));
 c=mix(c,vec3(.2,.085,.32),smoothstep(.08,.3,h));
 c=mix(c,vec3(.035,.035,.16),smoothstep(.24,.72,h));
 c=pow(c,vec3(1.75));
 return c+vec3(.62,.2,.035)*exp(-d*3.9)+vec3(.4,.2,.05)*exp(-d*12.);
}`;

export function mountPlot(canvas, { ar, coarse, still }) {
  const L = (en, arabic) => (ar ? arabic : en);
  const renderer = new WebGLRenderer({ canvas, antialias: !coarse, powerPreference: "high-performance" });
  renderer.outputColorSpace = "srgb";
  renderer.toneMapping = 4;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = !coarse;
  renderer.shadowMap.type = 1;

  const scene = new Scene(), camera = new Camera(30, 1, 0.5, 420), under = new Camera(30, 1, 0.5, 420);
  scene.fog = new Fog(0x5a1f33, 0.0085);
  const time = { value: 0 }, sunDir = { value: new V3(-0.5, 0.075, -1).normalize() };
  scene.add(new Hemi(0xc98aa8, 0x1a1540, 1.25));
  const sun = new Sun(0xffb47c, 2.35);
  sun.position.set(-15, 17, 19);
  if (!coarse) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -9, near: 2, far: 62 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.05;
    sun.shadow.radius = 4;
  }
  scene.add(sun);
  const rim = new Sun(0xff5a2c, 2.1);
  rim.position.set(-14, 7, -22);
  scene.add(rim);

  /* ---------- materials ---------- */
  const mats = new Map();
  const paint = (hex) => mats.get(hex) || mats.set(hex, new Lambert({ color: hex })).get(hex);
  const lamps = new Map();
  const light = (hex, k = 1) => {
    const id = hex + ":" + k;
    if (!lamps.has(id)) lamps.set(id, new Basic({ color: new Color(hex).multiplyScalar(k), toneMapped: k > 1 }));
    return lamps.get(id);
  };
  // Glass: mirrors the real sky, with rooms lit behind it.
  const glass = (hex, { cell = [0.52, 0.62], lit = 0.42, world = false, gloss = 1 } = {}) => {
    const m = new Lambert({ color: hex });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { t: time, s: sunDir });
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 lP;varying vec3 lN;varying vec3 wP;varying vec3 wN;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          lP=${world ? "(modelMatrix*vec4(position,1.)).xyz" : "position"};lN=normal;wP=(modelMatrix*vec4(position,1.)).xyz;wN=normalize(mat3(modelMatrix)*normal);`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 lP;varying vec3 lN;varying vec3 wP;varying vec3 wN;" + SKY)
        .replace("#include <opaque_fragment>", `
          vec3 e=normalize(wP-cameraPosition),nn=normalize(wN);
          float side=step(abs(lN.y),.5),fr=.1+.9*pow(1.-max(0.,dot(-e,nn)),3.5);
          vec2 q=vec2(abs(lN.x)>.5?lP.z:lP.x,lP.y)/vec2(${cell[0].toFixed(3)},${cell[1].toFixed(3)}),id=floor(q),f=fract(q);
          vec2 seed=id+floor(wP.xz*.2)*7.;
          float pane=smoothstep(.05,.09,f.x)*smoothstep(.95,.91,f.x)*smoothstep(.07,.13,f.y)*smoothstep(.93,.87,f.y);
          float on=mix(.05,1.,step(${(1 - lit).toFixed(3)},H(seed)));
          vec3 room=mix(vec3(1.,.36,.09),vec3(1.,.62,.27),H(seed+3.))*(.35+.75*H(seed+9.))*(.6+.55*f.y);
          vec3 sky=dusk(reflect(e,nn));
          vec3 g=mix(outgoingLight*.55+sky*.22,sky,fr*.8)*${gloss.toFixed(2)};
          outgoingLight=mix(outgoingLight,mix(outgoingLight*.55,g+room*on*(1.-fr*.6),pane),side);
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => [cell, lit, world, gloss].join();
    return m;
  };

  /* ---------- helpers ---------- */
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, shade = true) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shade && !coarse;
    parent.add(m);
    return m;
  };
  const boxes = new Map();
  const cube = (w, h, d) => {
    const id = [w, h, d].join();
    return boxes.get(id) || boxes.set(id, new Box(w, h, d)).get(id);
  };
  const box = (p, w, h, d, mat, x, y, z, shade) => add(p, cube(w, h, d), mat, x, y, z, shade);
  const merge = (list) => {
    const pos = [], nor = [];
    for (const g of list) {
      const n = g.index ? g.toNonIndexed() : g;
      pos.push(...n.attributes.position.array);
      nor.push(...n.attributes.normal.array);
    }
    const g = new Geometry();
    g.setAttribute("position", new Attribute(new Float32Array(pos), 3));
    g.setAttribute("normal", new Attribute(new Float32Array(nor), 3));
    return g;
  };
  const seeded = (n) => () => ((n = Math.imul(n ^ (n >>> 15), 2246822519) + 1013904242), ((n >>> 0) % 10007) / 10007);

  /* ---------- sky and sea ---------- */
  const dome = add(scene, new Ball(200, 32, 20), new Shader({
    side: 1, depthWrite: false, uniforms: { t: time, s: sunDir },
    vertexShader: "varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 P;${SKY}
      void main(){vec3 v=normalize(P-cameraPosition);float h=v.y,d=distance(v,s);vec3 c=dusk(v);
      vec2 k=v.xz/(abs(v.y)+.15);
      float cl=smoothstep(.46,.8,F(k*vec2(.8,1.9)+vec2(t*.008,0.)))*smoothstep(.015,.1,h)*(1.-smoothstep(.34,.62,h));
      c=mix(c,vec3(.44,.1,.12)+vec3(.8,.32,.06)*exp(-d*2.4),cl*.6);
      c+=vec3(2.2,1.2,.42)*(1.-smoothstep(.074,.079,d))*(1.-cl*.55);
      vec2 g=floor(v.xy*vec2(330.));float st=H(g);c+=step(.9972,st)*smoothstep(.2,.45,h)*(.35+.4*abs(sin(t*1.2+st*3000.)));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }), 0, 0, 0, false);
  dome.frustumCulled = false;
  const target = new RenderTarget(16, 16);
  const seaSize = { value: { x: 1, y: 1, isVector2: true } };
  const sea = add(scene, new Plane(400, 400), new Shader({
    uniforms: { t: time, s: sunDir, ref: { value: target.texture }, size: seaSize },
    vertexShader: "varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 P;uniform sampler2D ref;uniform vec2 size;${SKY}
      void main(){
      vec3 e=normalize(P-cameraPosition);float far=length(P-cameraPosition),calm=1./(1.+far*.02);
      vec2 a=vec2(sin(P.x*1.1+P.z*.7+t*.9)+.6*sin(P.x*2.9-P.z*1.7-t*1.3),sin(P.z*1.5-P.x*.4+t*1.05)+.6*sin(P.z*3.6+P.x*1.4+t*1.6));
      vec2 b=(vec2(N(P.xz*3.1+t*.5),N(P.zx*3.4-t*.45))-.5)*2.4*calm;
      vec3 nn=normalize(vec3((a*.035+b*.075)*calm,1.).xzy);
      float fr=.08+.92*pow(1.-max(0.,dot(-e,nn)),4.);
      vec2 uv=gl_FragCoord.xy/size;
      vec3 r=texture2D(ref,vec2(uv.x,1.-uv.y)+(a*.35+b)*vec2(.006,.016)*(.4+calm)).rgb;
      vec3 c=mix(vec3(.02,.05,.115),r,clamp(.26+fr*.74,0.,.93));
      vec3 rv=reflect(e,normalize(vec3((a*.05+b*.16)*calm,1.).xzy));
      c+=vec3(1.,.5,.18)*(pow(max(0.,dot(rv,s)),240.)*2.4+pow(max(0.,dot(rv,s)),22.)*.16);
      c=mix(c,dusk(normalize(vec3(e.x,.01,e.z))),smoothstep(70.,190.,far));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }), 0, 0, 0, false);
  sea.rotation.x = -Math.PI / 2;

  /* ---------- the city around the plot ---------- */
  const rnd = seeded(77), near = [], farther = [], caps = [];
  for (let i = 0; i < (coarse ? 54 : 92); i++) {
    const a = -Math.PI * (0.02 + 0.96 * rnd()), r = 44 + rnd() * 52, w = 2.6 + rnd() * 3.8, h = 4 + rnd() ** 2 * 25;
    const x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r;
    if (Math.abs(Math.atan2(z, x) - Math.atan2(-1, -0.5)) < 0.085) continue;
    const g = new Box(w, h, w * (0.7 + rnd() * 0.5));
    g.translate(x, h / 2 - 0.4, z);
    (i % 2 ? near : farther).push(g);
    const cap = new Box(w * 0.5, 0.8 + rnd() * 2.6, w * 0.4);
    cap.translate(x, h, z);
    caps.push(cap);
  }
  add(scene, merge(near), glass(0x2a2549, { cell: [0.85, 1.05], lit: 0.36, world: true, gloss: 0.7 }), 0, 0, 0, false);
  add(scene, merge(farther), glass(0x473052, { cell: [1.1, 0.95], lit: 0.3, world: true, gloss: 0.7 }), 0, 0, 0, false);
  add(scene, merge(caps), paint(0x2c2342), 0, 0, 0, false);

  const lightsAt = [], lightTint = [], lightSize = [];
  const glow = (x, y, z, hex, size) => {
    const c = new Color(hex);
    lightsAt.push(x, y, z); lightTint.push(c.r, c.g, c.b); lightSize.push(size);
  };
  const ringOf = (r, tube, y, hex, p, k = 1.5) => {
    const m = add(p, new Torus(r, tube, 6, 72), light(hex, k), 0, y, 0, false);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const island = (x, z, r, tone) => {
    const g = new Group();
    g.position.set(x, 0, z);
    add(g, new Cylinder(r, r * 0.93, 1.1, 48), paint(0x232444), 0, 0.12, 0);
    add(g, new Cylinder(r * 0.985, r * 0.985, 0.16, 48), paint(0xe7c9a3), 0, 0.74, 0);
    add(g, new Cylinder(r * 0.88, r * 0.88, 0.1, 48), paint(0x4a3557), 0, 0.83, 0);
    ringOf(r * 1.005, 0.05, 0.5, tone, g);
    scene.add(g);
    return g;
  };
  // the studio's landmark
  const mark = island(-15.5, -21, 5.4, 0xff7a35);
  const outline = (points) => {
    const s = new Shape();
    points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    return new Extrude(s, { depth: 1.2, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2 });
  };
  const orange = new Lambert({ color: 0xff5a17, emissive: 0xc23303, emissiveIntensity: 0.55 });
  const logo = new Group();
  [[[-3.6, 0], [-1.6, 0], [1.1, 7.6], [-0.9, 7.6]], [[-0.7, 0], [1.35, 5.3], [3.6, 0], [1.75, 0], [1.3, 1.25], [0.85, 0]]].forEach((p) => add(logo, outline(p), orange, 0, 0, -0.6));
  logo.position.y = 1.5;
  logo.rotation.y = 0.35;
  mark.add(logo);
  add(mark, new Cylinder(4, 4.3, 0.7, 40), paint(0xe7c9a3), 0, 1.15, 0);
  glow(-15.5, 5, -19.5, 0xff7a35, 26);

  // neighbours: real projects from the portfolio
  const pictures = [];
  [["32", 17.5, -17, 0xff4a3a, -0.5], ["31", 3.5, -30, 0xffc83d, -0.1], ["14", 31, -33, 0xff7a35, -0.6]].forEach(([id, x, z, tone, turn], i) => {
    const g = island(x, z, 5, tone), house = new Group();
    house.rotation.y = turn;
    g.add(house);
    box(house, 5.6, 5.6, 3.6, glass(0x23213f, { lit: 0.5 }), 0, 3.6, -0.6);
    box(house, 6, 0.3, 4, paint(0xe7c9a3), 0, 6.5, -0.6);
    box(house, 3.4, 1.6 + i, 2.4, paint(0x3b2d52), 0, 7.4 + i / 2, -0.7);
    box(house, 6.2, 3.9, 0.22, light(tone, 1.2), 0, 3.9, 1.28, false);
    const pic = new Texture();
    pic.colorSpace = "srgb";
    pic.generateMipmaps = false;
    pic.minFilter = 1006;
    const screen = add(house, new Plane(5.95, 3.65), new Basic({ color: 0x18162a }), 0, 3.9, 1.41, false);
    pictures.push(() => {
      const img = new Image();
      img.onload = () => {
        pic.image = img;
        pic.needsUpdate = true;
        screen.material = new Basic({ map: pic, toneMapped: false });
        wake(1);
      };
      img.src = "/covers/" + id + "-sm.webp";
    });
    glow(x, 4, z + 3, tone, 17);
  });

  /* ---------- the visitor's island ---------- */
  const home = island(0, 0, 7.2, 0xffa24d);
  add(home, new Cylinder(4.9, 5.1, 0.26, 64), paint(0xf1d8b4), 0, 0.96, 0);
  add(home, new Cylinder(4.55, 4.55, 0.06, 64), paint(0x2a2747), 0, 1.11, 0);
  const halo = ringOf(4.72, 0.045, 1.13, 0xffa24d, home, 1.8);
  const steps = new Group();
  for (let i = 0; i < 4; i++) box(steps, 3.4 - i * 0.12, 0.14, 0.42, paint(0xf1d8b4), 0, 0.98 - i * 0.14, 5.1 + i * 0.4);
  box(home, 2.6, 0.12, 5.5, paint(0x54405f), 0, 0.62, 9);
  [-1.25, 1.25].forEach((x) => box(home, 0.06, 0.05, 5.4, light(0xffb15c, 1.5), x, 0.72, 9, false));
  home.add(steps);
  const leaves = [], trunks = [];
  const greens = seeded(5);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + 0.14;
    if (Math.abs(Math.sin(a / 2)) < 0.3) continue;
    const x = Math.sin(a) * 5.85, z = Math.cos(a) * 5.85, k = 0.5 + greens() * 0.38;
    const trunk = new Cylinder(0.05, 0.07, 0.8, 6);
    trunk.translate(x, 1.2, z);
    trunks.push(trunk);
    [[0, 0, 0, 1], [0.28, 0.24, 0.1, 0.7], [-0.24, 0.3, -0.12, 0.66]].forEach(([dx, dy, dz, q]) => {
      const leaf = new Ball(k * q, 10, 8);
      leaf.translate(x + dx * k * 1.6, 1.72 + dy + k * 0.3, z + dz);
      leaves.push(leaf);
    });
  }
  add(home, merge(leaves), paint(0x3f7a55));
  add(home, merge(trunks), paint(0x4b3037));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.22, x = Math.sin(a) * 6.65, z = Math.cos(a) * 6.65;
    box(home, 0.05, 1.05, 0.05, paint(0x1a1830), x, 1.3, z);
    add(home, new Ball(0.11, 8, 6), light(0xffd49a, 2), x, 1.88, z, false);
    glow(x, 1.88, z, 0xff9a45, 2.6);
  }
  // people strolling
  const people = Array.from({ length: coarse ? 7 : 13 }, (_, i) => {
    const g = new Group(), tone = [0xff6b35, 0xf6e3c5, 0x3ec6c0, 0xffc83d, 0x9b7bff][i % 5];
    add(g, new Cylinder(0.075, 0.12, 0.34, 8), paint(tone), 0, 0.2, 0);
    add(g, new Ball(0.085, 8, 7), paint(0xc98f6b), 0, 0.46, 0);
    home.add(g);
    return { g, r: i % 3 ? 5.25 + (i % 4) * 0.12 : 6.35, a: i * 2.1, v: (i % 2 ? 1 : -1) * (0.035 + (i % 4) * 0.009) };
  });
  const boats = [[13, 0.05, 0], [17.5, -0.04, 2.4], [22, 0.03, 4.1]].map(([r, v, a], i) => {
    const g = new Group();
    box(g, 2.1, 0.36, 0.8, paint([0xff5a17, 0xf1d8b4, 0x1d6f78][i]), 0, 0.12, 0);
    box(g, 0.9, 0.42, 0.55, paint(0xf6e8d2), 0.15, 0.48, 0);
    box(g, 0.92, 0.16, 0.57, light(0xffc16b, 1.6), 0.15, 0.5, 0, false);
    [-0.22, 0.22].forEach((z) => box(g, 2.6, 0.012, 0.035, light(0xffc9a0, 0.8), -2.3, 0.02, z, false));
    scene.add(g);
    return { g, r, v, a };
  });

  // crane
  const crane = new Group();
  crane.position.set(4.5, 1, -3.6);
  const steel = paint(0xffb02e), mast = 13.2;
  [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(([x, z]) => box(crane, 0.07, mast, 0.07, steel, x, mast / 2, z));
  for (let i = 0; i < 16; i++) {
    const b = box(crane, 0.045, 0.94, 0.045, steel, 0, 0.45 + i * 0.82, i % 2 ? 0.24 : -0.24);
    b.rotation.z = i % 4 < 2 ? 0.62 : -0.62;
  }
  const jib = new Group();
  jib.position.y = mast;
  crane.add(jib);
  box(jib, 9.6, 0.09, 0.09, steel, -3.3, 0.5, 0);
  [-0.2, 0.2].forEach((z) => box(jib, 10.4, 0.08, 0.08, steel, -2.9, 0, z));
  for (let i = 0; i < 14; i++) box(jib, 0.045, 0.66, 0.045, steel, -7.6 + i * 0.7, 0.25, 0).rotation.z = i % 2 ? 0.75 : -0.75;
  box(jib, 1.2, 0.8, 0.8, paint(0x38305a), 2.2, -0.3, 0);
  box(jib, 0.8, 0.8, 0.8, light(0xffd49a, 1.1), 0.1, 0.35, 0.62, false);
  const rope = box(jib, 0.025, 1, 0.025, paint(0x17152a), -5.2, -1, 0);
  const load = box(jib, 1, 0.24, 0.6, paint(0xf1d8b4), -5.2, -2, 0);
  add(jib, new Ball(0.12, 8, 6), light(0xff3b2a, 2.4), -7.9, 0.7, 0, false);
  home.add(crane);

  // light halos
  const px = { value: 500 }, haloGeo = new Geometry();
  haloGeo.setAttribute("position", new Attribute(new Float32Array(lightsAt), 3));
  haloGeo.setAttribute("tint", new Attribute(new Float32Array(lightTint), 3));
  haloGeo.setAttribute("size", new Attribute(new Float32Array(lightSize), 1));
  const halos = new Points(haloGeo, new Shader({
    uniforms: { px }, transparent: true, depthWrite: false, blending: 2,
    vertexShader: "attribute vec3 tint;attribute float size;uniform float px;varying vec3 T;void main(){T=tint;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,size*px/-m.z);gl_Position=projectionMatrix*m;}",
    fragmentShader: "varying vec3 T;void main(){float a=pow(max(0.,1.-length(gl_PointCoord-.5)*2.),2.4);gl_FragColor=vec4(T*a*.6,a);}",
  }));
  halos.frustumCulled = false;
  scene.add(halos);

  /* ---------- drawn screens ---------- */
  const FACE = `"Manrope Variable",Alex,Arial,sans-serif`;
  const sheet = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const map = new Texture(c);
    map.colorSpace = "srgb";
    map.anisotropy = 4;
    return { c, g: c.getContext("2d"), map, w, h };
  };
  const fit = (g, text, width, size, weight = 800) => {
    do g.font = `${weight} ${size}px ${FACE}`; while (g.measureText(text).width > width && (size -= 4) > 14);
    return size;
  };
  const round = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  const say = (g, text, x, y, fill, align = "center") => {
    g.fillStyle = fill; g.textAlign = align; g.textBaseline = "middle"; g.direction = /[\u0600-\u06ff]/.test(text) ? "rtl" : "ltr";
    g.fillText(text, x, y);
  };
  const wash = (g, w, h, a, b) => {
    const k = g.createLinearGradient(0, 0, w, h);
    k.addColorStop(0, a); k.addColorStop(1, b);
    g.fillStyle = k; g.fillRect(0, 0, w, h);
  };

  /* ---------- buildings: one shape per kind of project ---------- */
  const cream = paint(0xf4dfc0), ink = paint(0x25223f);
  const kinds = {
    site: {
      tone: 0xff7a35, top: 9.2,
      build(p) {
        const g = glass(0x27304f);
        for (let i = 0; i < 6; i++) {
          const f = p(), w = 5.7 - (i % 2) * 0.55 - i * 0.12;
          box(f, w, 1.02, 4.3 - i * 0.08, g, i % 2 ? 0.28 : -0.12, 1.7 + i * 1.24, -0.3);
          box(f, w + 0.4, 0.2, 4.75 - i * 0.08, i === 3 ? light(0xff7a35, 1.3) : cream, i % 2 ? 0.28 : -0.12, 2.32 + i * 1.24, -0.3);
        }
        const s = p();
        box(s, 4.7, 3.06, 0.2, ink, 0, 4.5, 2.25);
        return { screen: [s, 4.5, 2.86, 0, 4.5, 2.37, 1024, 650] };
      },
      draw(g, w, h, n, tone) {
        wash(g, w, h, "#fff6e8", "#ffd9b8");
        g.fillStyle = "#1a1730"; g.fillRect(0, 0, w, 62);
        ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { g.beginPath(); g.arc(42 + i * 34, 31, 10, 0, TAU); g.fillStyle = c; g.fill(); });
        round(g, 190, 14, w - 380, 34, 17, "#ffffff22");
        round(g, 60, 104, 90, 26, 13, tone);
        for (let i = 0; i < 3; i++) round(g, w - 380 + i * 112, 110, 82, 14, 7, "#1a173040");
        fit(g, n, w - 130, 128); say(g, n, w / 2, 268, "#1a1730");
        round(g, w / 2 - 210, 358, 420, 16, 8, "#1a173035"); round(g, w / 2 - 140, 390, 280, 16, 8, "#1a173025");
        round(g, w / 2 - 120, 440, 240, 66, 33, tone);
        round(g, w / 2 - 55, 466, 110, 14, 7, "#fff");
        for (let i = 0; i < 3; i++) round(g, 60 + i * 308, 546, 288, 140, 18, ["#ffb37e", "#7ad6cf", "#b8a4ff"][i]);
      },
    },
    store: {
      tone: 0x2fd3c4, top: 7.5,
      build(p) {
        const a = p();
        box(a, 7, 0.22, 5.2, cream, 0, 1.25, -0.2);
        box(a, 6.6, 2.7, 4.6, glass(0x1f4a52, { cell: [1.1, 1.3], lit: 0.85 }), 0, 2.7, -0.3);
        const b = p();
        const cloth = [paint(0xfff1da), new Lambert({ color: 0x19b5a8, emissive: 0x0a5a55, emissiveIntensity: 0.5 })];
        for (let i = 0; i < 12; i++) box(b, 0.56, 0.08, 1.35, cloth[i % 2], -3.08 + i * 0.56, 3.62, 2.5).rotation.x = 0.42;
        box(b, 7, 0.24, 5.2, cream, 0, 4.15, -0.2);
        const c = p();
        box(c, 6.1, 2.5, 4.2, ink, 0, 5.5, -0.3);
        box(c, 6.5, 0.22, 4.6, light(0x2fd3c4, 1.2), 0, 6.8, -0.3);
        const d = p();
        [-0.9, 0.9].forEach((z) => {
          const t = add(d, new Torus(1.25, 0.15, 10, 40, Math.PI), paint(0xfff1da), 0, 6.9, z - 0.3);
          t.scale.y = 1.25;
        });
        const e = p();
        [-2.2, 2.2].forEach((x, i) => {
          box(e, 0.7, 0.7, 0.7, paint([0xff7a35, 0xffc83d][i]), x, 1.7, 2.6);
          box(e, 0.72, 0.1, 0.16, cream, x, 1.75, 2.62);
        });
        return { sign: 6.9 + 1.9, screen: [c, 5.8, 2.2, 0, 5.5, 1.84, 1160, 440] };
      },
      draw(g, w, h, n, tone) {
        wash(g, w, h, "#0b3a41", "#0f5f61");
        fit(g, n, w - 520, 120); say(g, n, w / 2, h / 2 - 22, "#fff6e4");
        round(g, w / 2 - 105, h - 122, 210, 52, 26, tone);
        fit(g, L("Open now", "مفتوح الآن"), 180, 26); say(g, L("Open now", "مفتوح الآن"), w / 2, h - 95, "#06282c");
        [[40, "#ffb37e"], [w - 240, "#ffd76a"]].forEach(([x, c], i) => {
          round(g, x, 60, 200, 320, 26, "#ffffff18");
          if (i) { g.beginPath(); g.arc(x + 100, 180, 62, 0, TAU); g.fillStyle = c; g.fill(); } else round(g, x + 46, 116, 108, 130, 22, c);
          round(g, x + 34, 288, 132, 14, 7, "#ffffffb0"); round(g, x + 34, 318, 80, 14, 7, tone);
        });
      },
    },
    app: {
      tone: 0x9d7bff, top: 10.4,
      build(p) {
        const a = p();
        box(a, 6.4, 0.5, 4.6, cream, 0, 1.4, 0);
        box(a, 5.6, 0.12, 4, light(0x9d7bff, 1.4), 0, 1.72, 0, false);
        const shell = paint(0xdcd2f2), pane = glass(0x2d2458, { lit: 0.5 });
        for (let i = 0; i < 5; i++) {
          const f = p();
          box(f, 4.5, 1.62, 1.5, shell, 0, 2.6 + i * 1.62, 0);
          box(f, 4.64, 1.4, 1.1, pane, 0, 2.6 + i * 1.62, 0);
          box(f, 0.5, 1.2, 2.2, i % 2 ? ink : shell, i % 2 ? 2.5 : -2.5, 2.6 + i * 1.62, -0.5);
        }
        const s = p();
        box(s, 4.28, 7.86, 0.12, ink, 0, 5.84, 0.8);
        return { screen: [s, 3.96, 7.5, 0, 5.84, 0.88, 600, 1136] };
      },
      draw(g, w, h, n, tone) {
        wash(g, w, h, "#2a1c5e", "#120d2e");
        round(g, w / 2 - 80, 22, 160, 36, 18, "#000");
        fit(g, n, w - 90, 84); say(g, n, w / 2, 158, "#fff");
        round(g, 40, 236, w - 80, 270, 40, tone);
        g.beginPath(); g.arc(w - 165, 371, 82, 0, TAU); g.lineWidth = 26; g.strokeStyle = "#ffffff45"; g.stroke();
        g.beginPath(); g.arc(w - 165, 371, 82, -1.57, 2.6); g.strokeStyle = "#fff"; g.lineCap = "round"; g.stroke();
        [0, 1, 2].forEach((i) => round(g, 78, 300 + i * 48, [190, 140, 165][i], 20, 10, i ? "#ffffff80" : "#fff"));
        [["#ff8a57", 40], ["#43d6c6", 312]].forEach(([c, x]) => { round(g, x, 536, 248, 210, 36, "#ffffff17"); round(g, x + 32, 566, 70, 70, 22, c); round(g, x + 32, 668, 150, 18, 9, "#ffffffa0"); });
        [0, 1].forEach((i) => { round(g, 40, 776 + i * 118, w - 80, 98, 30, "#ffffff17"); round(g, 64, 798 + i * 118, 54, 54, 18, ["#ffd166", "#ff6f91"][i]); round(g, 146, 816 + i * 118, 240, 18, 9, "#ffffffa0"); });
        round(g, 130, 1036, w - 260, 74, 37, "#ffffff28");
        [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(210 + i * 90, 1073, 13, 0, TAU); g.fillStyle = i ? "#ffffff70" : "#fff"; g.fill(); });
      },
    },
    world: {
      tone: 0xffc83d, top: 9.6,
      build(p) {
        const g = glass(0x3a2a4f, { lit: 0.55 });
        for (let i = 0; i < 11; i++) {
          const f = p(), turn = new Group(), w = 4.7 - Math.sin((i / 10) * Math.PI) * 0.9;
          turn.rotation.y = i * 0.15 - 0.75;
          f.add(turn);
          box(turn, w, 0.52, w, g, 0, 1.42 + i * 0.66, 0);
          box(turn, w + 0.34, 0.13, w + 0.34, i % 5 === 4 ? light(0xffc83d, 1.4) : cream, 0, 1.75 + i * 0.66, 0);
        }
        const s = p();
        box(s, 4.6, 2.3, 0.18, ink, 0, 3.5, 3.05);
        [-1.7, 1.7].forEach((x) => box(s, 0.14, 1.6, 0.14, ink, x, 1.9, 3));
        const crown = p(), gem = add(crown, new Octa(1.15), new Lambert({ color: 0xffb21f, emissive: 0xd96c00, emissiveIntensity: 0.65, flatShading: true }), 0, 10.4, 0);
        const orbit = add(crown, new Torus(1.9, 0.05, 8, 64), light(0xffe2a0, 1.5), 0, 10.4, 0, false);
        const spin = (t) => { gem.rotation.set(0.3, t * 0.7, 0); orbit.rotation.set(1.2 + Math.sin(t * 0.5) * 0.3, t * 0.4, 0); };
        spin(0.6);
        return { spin, sign: 13.1, screen: [s, 4.4, 2.1, 0, 3.5, 3.15, 1024, 490] };
      },
      draw(g, w, h, n, tone) {
        wash(g, w, h, "#2b1440", "#0c0a22");
        g.strokeStyle = tone + "66"; g.lineWidth = 3;
        for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(w / 2 + (i - 8) * 44, h * 0.6); g.lineTo(w / 2 + (i - 8) * 210, h); g.stroke(); }
        for (let i = 0; i < 6; i++) { const y = h * (0.6 + 0.4 * (i / 5) ** 2); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        fit(g, n, w - 120, 150);
        for (let i = 9; i > 0; i--) say(g, n, w / 2 + i * 1.6, h * 0.38 + i * 2.2, "#b4560a");
        say(g, n, w / 2, h * 0.38, "#ffe3a3");
      },
    },
    motion: {
      tone: 0xff4d6d, top: 8.6,
      build(p) {
        const a = p();
        box(a, 6.8, 0.4, 4.8, cream, 0, 1.35, 0);
        for (let i = 0; i < 6; i++) box(a, 0.22, 1.9, 0.22, light(0xff4d6d, 1.1), -3 + i * 1.2, 2.45, 1.9, false);
        box(a, 6.2, 1.9, 3.4, glass(0x4a1830, { lit: 0.8, cell: [0.9, 1] }), 0, 2.45, -0.3);
        const b = p();
        box(b, 7, 0.36, 5, cream, 0, 3.6, 0);
        const c = p();
        box(c, 6.7, 4.1, 3.6, ink, 0, 5.85, -0.2);
        for (let i = 0; i < 9; i++) [-1.86, 1.86].forEach((y) => box(c, 0.4, 0.26, 0.1, light(0xffe7c9, 1.3), -2.88 + i * 0.72, 5.85 + y, 1.62, false));
        const d = p();
        const reels = [-1.7, 1.7].map((x, i) => {
          const r = new Group();
          r.position.set(x, 9.2, -0.2);
          const rim2 = add(r, new Torus(1.15 + i * 0.15, 0.2, 10, 40), paint(0xf4dfc0));
          for (let k = 0; k < 5; k++) { const s = box(r, 0.18, 2.2, 0.18, ink, 0, 0, 0); s.rotation.z = (k * Math.PI) / 5; }
          add(r, new Ball(0.34, 14, 10), light(0xff4d6d, 1.3));
          d.add(r);
          return r;
        });
        return { spin: (t) => reels.forEach((r, i) => (r.rotation.z = t * (i ? -0.8 : 1))), sign: 11.9, screen: [c, 6.2, 3.1, 0, 5.85, 1.63, 1180, 590] };
      },
      draw(g, w, h, n, tone) {
        wash(g, w, h, "#5c1130", "#170818");
        const k = g.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, w * 0.5);
        k.addColorStop(0, "#ff6b7dbb"); k.addColorStop(1, "#ff6b7d00");
        g.fillStyle = k; g.fillRect(0, 0, w, h);
        fit(g, n, w - 160, 150); say(g, n, w / 2, h * 0.42, "#fff4e6");
        g.beginPath(); g.moveTo(56, h - 104); g.lineTo(56, h - 44); g.lineTo(106, h - 74); g.fillStyle = "#fff"; g.fill();
        round(g, 140, h - 82, w - 200, 16, 8, "#ffffff40"); round(g, 140, h - 82, (w - 200) * 0.42, 16, 8, tone);
        g.beginPath(); g.arc(140 + (w - 200) * 0.42, h - 74, 19, 0, TAU); g.fillStyle = "#fff"; g.fill();
      },
    },
  };

  // the hologram that waits on an empty plot
  const ghost = new Group(), ghostMat = new Shader({
    uniforms: { t: time, on: { value: 1 } }, transparent: true, depthWrite: false, side: 2, blending: 2,
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 p;uniform float t,on;void main(){vec3 b=vec3(2.6,3.4,2.1),q=abs(p)/b;
      vec3 d=(1.-q)*b;float m=min(max(d.x,d.y),min(max(d.y,d.z),max(d.x,d.z)));
      float edge=smoothstep(.09,.0,m),line=smoothstep(.93,1.,sin(p.y*17.-t*2.4)),sweep=smoothstep(.55,.0,abs(p.y-mix(-3.4,3.4,fract(t*.22))));
      vec2 c=abs(fract(vec2(abs(q.x)>.99?p.z:p.x,p.y)*.9)-.5);float grid=smoothstep(.47,.5,max(c.x,c.y));
      gl_FragColor=vec4(vec3(1.,.56,.24)*(edge*1.5+line*.1+grid*.24+sweep*.42+.045)*on,1.);}`,
  });
  add(ghost, new Box(5.2, 6.8, 4.2), ghostMat, 0, 4.6, 0, false);
  home.add(ghost);

  // roof sign: neon letters on a frame
  const neon = sheet(1024, 256), sign = new Group();
  const letters = add(sign, new Plane(1, 0.25), new Basic({ map: neon.map, transparent: true, depthWrite: false, toneMapped: false, side: 2 }), 0, 0, 0, false);
  letters.renderOrder = 3;
  const posts = [-1, 1].map((s) => box(sign, 0.09, 1.3, 0.09, ink, s * 1.6, -0.95, -0.1));
  home.add(sign);

  function drawSign(text, tone) {
    const { g, w, h, map } = neon, hex = "#" + new Color(tone).getHexString();
    g.clearRect(0, 0, w, h);
    fit(g, text, w - 170, 136);
    const wide = Math.max(260, g.measureText(text).width + 130);
    round(g, w / 2 - wide / 2 + 14, 34, wide - 28, h - 68, 40, "#170d26c9");
    g.lineWidth = 7; g.strokeStyle = hex; g.stroke();
    g.shadowColor = hex; g.shadowBlur = 44;
    say(g, text, w / 2, h / 2, hex); say(g, text, w / 2, h / 2, hex);
    g.shadowBlur = 0;
    say(g, text, w / 2, h / 2, "#fff8ec");
    map.needsUpdate = true;
    letters.scale.set(8.6, 8.6, 1);
    const half = Math.min(3, (wide / w) * 3.1);
    posts.forEach((p, i) => (p.position.x = (i ? 1 : -1) * half));
  }

  let current = null, name = "", kind = "site", born = -99;
  function construct() {
    if (current) {
      home.remove(current.group);
      current.face?.map.dispose();
      current.owned.forEach((m) => m.dispose());
    }
    const spec = kinds[kind], group = new Group(), parts = [];
    const made = spec.build(() => { const p = new Group(); group.add(p); parts.push(p); return p; });
    const [parent, w, h, x, y, z, cw, ch] = made.screen, face = sheet(cw, ch);
    const mat = new Basic({ map: face.map, toneMapped: false });
    add(parent, new Plane(w, h), mat, x, y, z, false);
    home.add(group);
    current = { group, parts, face, spec, spin: made.spin, sign: made.sign || spec.top + 1.1, owned: [mat] };
    halo.material = light(spec.tone, 1.8);
    born = time.value;
  }
  const redraw = () => {
    const text = name || L("Your place", "مكانك هنا");
    drawSign(text, name ? kinds[kind].tone : 0xff9a45);
    if (current) {
      const { g, w, h, map } = current.face;
      current.spec.draw(g, w, h, text, "#" + new Color(current.spec.tone).getHexString());
      map.needsUpdate = true;
    }
  };

  /* ---------- camera and loop ---------- */
  let W = 0, Hh = 0, tall = false, quality = 1, slow = 0, px0 = 0, py0 = 0, mx = 0, my = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    W = r.width; Hh = r.height; tall = W / Hh < 1.05;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75) * quality);
    renderer.setSize(W, Hh, false);
    const b = canvas;
    seaSize.value.x = b.width; seaSize.value.y = b.height;
    target.setSize(Math.max(2, b.width >> 1), Math.max(2, b.height >> 1));
    px.value = b.height * 0.9;
    camera.aspect = under.aspect = W / Hh;
    camera.fov = under.fov = tall ? 38 : 30;
    // leave room for the form beside the building
    const shift = tall ? 0 : W * 0.17 * (ar ? 1 : -1);
    [camera, under].forEach((c) => { shift ? c.setViewOffset(W, Hh, shift, 0, W, Hh) : c.clearViewOffset(); c.updateProjectionMatrix(); });
    wake(1);
  }
  const back = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
  const ease = (x) => x * x * (3 - 2 * x);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function pose(t) {
    const age = still ? 99 : t - born, has = !!(name && current);
    if (current) {
      const n = current.parts.length;
      current.group.visible = has;
      current.parts.forEach((p, i) => {
        const k = clamp((age - i * (1.5 / n)) / 0.75);
        p.visible = k > 0;
        p.position.y = (1 - back(k)) * 3.6;
        p.scale.set(0.55 + 0.45 * ease(k), 1, 0.55 + 0.45 * ease(k));
      });
      current.spin?.(t);
    }
    ghost.visible = !has || age < 0.9;
    ghostMat.uniforms.on.value = has ? 1 - clamp(age / 0.9) : 1;
    const lift = has ? clamp((age - 1.5) / 0.7) : 1;
    sign.visible = lift > 0;
    sign.position.set(0, (has ? current.sign : 9.4) + (1 - back(lift)) * 2.4, 0.3);
    posts.forEach((p) => (p.visible = has));
    letters.material.opacity = has ? lift : 0.86 + 0.14 * Math.sin(t * 2.4);
    jib.rotation.y = 0.35 + Math.sin(t * 0.21) * 0.5 + (has && age < 2.4 ? Math.sin(age * 2.6) * 0.3 : 0);
    const drop = 2.1 + Math.sin(t * 0.5) * 0.7;
    rope.scale.y = drop; rope.position.y = -drop / 2; load.position.y = -drop - 0.1;
    people.forEach(({ g, r, a, v }, i) => {
      const k = a + t * v;
      g.position.set(Math.sin(k) * r, 0.88 + Math.abs(Math.sin(t * 5 + i)) * 0.035 + (r < 5 ? 0.2 : 0), Math.cos(k) * r);
      g.rotation.y = k;
    });
    boats.forEach(({ g, r, a, v }, i) => {
      const k = a + t * v;
      g.position.set(Math.sin(k) * r, Math.sin(t * 1.3 + i) * 0.04, Math.cos(k) * r);
      g.rotation.set(Math.sin(t * 1.1 + i) * 0.03, k + (v > 0 ? 0 : Math.PI), Math.sin(t * 0.9 + i) * 0.02);
    });
    // film camera: starts low and close to the ground, then pulls back as the building rises
    mx += (px0 - mx) * 0.05; my += (py0 - my) * 0.05;
    const pull = has ? ease(clamp(age / 3.2)) : 1;
    const yaw = 0.2 + Math.sin(t * 0.11) * 0.16 + mx * 0.16 + (1 - pull) * -0.5;
    const top = fixedTop || (has ? current.sign : 9.4);
    const dist = ((tall ? 33 : 33.5) + Math.max(0, top - 10.4) * 1.5) * (0.78 + 0.22 * pull), high = 3.4 + 2.5 * pull - my * 1.4;
    const aim = (tall ? 5.4 : 6.1) + Math.max(0, top - 11) * 0.35 * pull + (1 - pull) * -1.2;
    camera.position.set(Math.sin(yaw) * dist, high, Math.cos(yaw) * dist);
    camera.lookAt(0, aim, 0);
    under.position.set(camera.position.x, -high, camera.position.z);
    under.lookAt(0, -aim, 0);
  }
  let flip = 0, fixedTop = 0;
  function render() {
    pose(time.value);
    if (!coarse || flip++ % 2 === 0) {
      sea.visible = false;
      const auto = renderer.shadowMap.autoUpdate, tone = renderer.toneMapping;
      renderer.toneMapping = 0;
      renderer.setRenderTarget(target);
      renderer.render(scene, under);
      renderer.setRenderTarget(null);
      renderer.toneMapping = tone;
      renderer.shadowMap.autoUpdate = auto;
      sea.visible = true;
    }
    renderer.render(scene, camera);
  }
  let raf = 0, seen = false, last = 0;
  function loop(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), real = now - last;
    last = now;
    time.value += dt;
    render();
    // step the resolution down if the device can't keep up
    if (real < 400) slow = slow * 0.94 + real * 0.06;
    if (slow > 27 && quality > 0.75) { quality -= 0.14; slow = 14; resize(); }
    if (seen && !document.hidden && !still) raf = requestAnimationFrame(loop);
  }
  function wake() {
    if (!W || !seen) return;
    if (still) return render();
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }

  construct();
  redraw();
  resize();
  document.fonts?.load(`800 40px Alex`, "مكانك").then(() => document.fonts.ready).then(() => { redraw(); wake(); });
  pictures.forEach((f) => f());
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  if (!coarse) canvas.parentElement.addEventListener("pointermove", (e) => { px0 = e.clientX / innerWidth - 0.5; py0 = e.clientY / innerHeight - 0.5; }, { passive: true });

  return {
    see(on) { seen = on; wake(); },
    set(next) {
      const text = (next.name ?? name).trim(), type = next.kind ?? kind;
      const fresh = type !== kind || (text && !name);
      name = text;
      if (type !== kind || !current) { kind = type; construct(); } else if (fresh) born = time.value;
      redraw();
      wake();
    },
    photo() {
      return new Promise((ok) => {
        const o = document.createElement("canvas"), W2 = 1080, H2 = 1350, g = o.getContext("2d");
        o.width = W2; o.height = H2;
        // re-render upright for the picture, then put the page view back
        const keep = tall;
        renderer.setPixelRatio(1); renderer.setSize(W2, H2, false);
        seaSize.value.x = W2; seaSize.value.y = H2; target.setSize(W2 >> 1, H2 >> 1); px.value = H2 * 0.9;
        tall = true;
        const began = born;
        born = -99;
        [camera, under].forEach((c) => { c.clearViewOffset(); c.aspect = W2 / H2; c.fov = 33; c.updateProjectionMatrix(); });
        flip = 0; render();
        g.drawImage(canvas, 0, 0, W2, H2);
        const k = g.createLinearGradient(0, H2 - 190, 0, H2);
        k.addColorStop(0, "#0b081900"); k.addColorStop(1, "#0b0819e6");
        g.fillStyle = k; g.fillRect(0, H2 - 190, W2, 190);
        g.font = `700 32px ${FACE}`;
        say(g, "abdelrahmanstudio.store", W2 / 2, H2 - 58, "#fff4e4");
        tall = keep;
        born = began;
        resize();
        o.toBlob(ok, "image/jpeg", 0.92);
      });
    },
    // one finished picture plus where the name belongs on it (corners in 0..1)
    still(type, w, h) {
      still = false; cancelAnimationFrame(raf); raf = 0; seen = false;
      name = type ? " " : ""; kind = type || "site"; construct();
      if (type) { const { g, w: a, h: b, map } = current.face; current.spec.draw(g, a, b, "", "#" + new Color(current.spec.tone).getHexString()); map.needsUpdate = true; }
      renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      seaSize.value.x = w; seaSize.value.y = h; target.setSize(w >> 1, h >> 1); px.value = h * 0.9;
      tall = w < h;
      [camera, under].forEach((c) => { c.clearViewOffset(); c.aspect = w / h; c.fov = tall ? 37 : 31; c.updateProjectionMatrix(); });
      fixedTop = 12; time.value = 3; born = -99; mx = my = px0 = py0 = 0; flip = 0; if (type) name = "x";
      letters.material.colorWrite = false;
      render();
      const spot = (mesh, W2, H2) => {
        mesh.updateWorldMatrix(true, false);
        return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => { const p = new V3((x * W2) / 2, (y * H2) / 2, 0).applyMatrix4(mesh.matrixWorld).project(camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; });
      };
      let screen = null;
      if (type) current.group.traverse((m) => { if (m.material === current.owned[0]) { const g = m.geometry.parameters; screen = spot(m, g.width, g.height); } });
      return { url: canvas.toDataURL("image/png"), sign: spot(letters, 1, 0.25), screen };
    },
    // used by tests to look at one exact moment
    at(t) { still = false; cancelAnimationFrame(raf); seen = false; time.value = t; mx = px0; my = py0; render(); },
    born: () => born,
  };
}
