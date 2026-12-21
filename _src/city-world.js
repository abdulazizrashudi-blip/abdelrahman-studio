import { t as e } from "../assets/three.module-DXszfDYw.js";
import {
  C as t,
  D as n,
  E as r,
  F as i,
  K as a,
  Mn as o,
  N as s,
  On as c,
  S as l,
  U as u,
  X as d,
  Yt as ee,
  Z as te,
  a as ne,
  an as re,
  cn as ie,
  ct as ae,
  d as oe,
  dn as se,
  fn as f,
  gn as ce,
  h as le,
  hn as ue,
  i as p,
  it as de,
  k as fe,
  kn as pe,
  l as me,
  ln as he,
  lt as ge,
  mn as _e,
  nt as ve,
  ot as ye,
  pn as be,
  q as m,
  r as xe,
  sn as Se,
  st as Ce,
} from "../assets/three.core-CR8HpcOb.js";
function we(e, t = !1) {
  let n = e[0].index !== null,
    r = new Set(Object.keys(e[0].attributes)),
    i = new Set(Object.keys(e[0].morphAttributes)),
    a = {},
    o = {},
    s = e[0].morphTargetsRelative,
    c = new ne();
  c.morphTargetsRelative = s;
  let l = 0;
  for (let u = 0; u < e.length; ++u) {
    let d = e[u],
      ee = 0,
      te = 0;
    if (n !== (d.index !== null))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`,
        ),
        null
      );
    for (let e in d.attributes) {
      if (!r.has(e))
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `. All geometries must have compatible attributes; make sure "` +
              e +
              `" attribute exists among all geometries, or in none of them.`,
          ),
          null
        );
      (a[e] === void 0 && (a[e] = []), a[e].push(d.attributes[e]), ee++);
    }
    if (ee !== r.size)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. Make sure all geometries have the same number of attributes.`,
        ),
        null
      );
    if (s !== d.morphTargetsRelative)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. .morphTargetsRelative must be consistent throughout all geometries.`,
        ),
        null
      );
    for (let t in d.morphAttributes) {
      if (!i.has(t))
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `.  .morphAttributes must be consistent throughout all geometries.`,
          ),
          null
        );
      if (d.morphAttributes[t].length !== e[0].morphAttributes[t].length)
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `. All geometries must have the same number of morph targets for the "` +
              t +
              `" morph attribute.`,
          ),
          null
        );
      (o[t] === void 0 && (o[t] = []), o[t].push(d.morphAttributes[t]), te++);
    }
    if (te !== i.size)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
            u +
            `. Make sure all geometries have the same number of morph attributes.`,
        ),
        null
      );
    if (t) {
      let e;
      if (n) e = d.index.count;
      else if (d.attributes.position !== void 0)
        e = d.attributes.position.count;
      else
        return (
          console.error(
            `THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ` +
              u +
              `. The geometry must have either an index or a position attribute`,
          ),
          null
        );
      (c.addGroup(l, e, u), (l += e));
    }
  }
  if (n) {
    let t = 0,
      n = [];
    for (let r = 0; r < e.length; ++r) {
      let i = e[r].index;
      for (let e = 0; e < i.count; ++e) n.push(i.getX(e) + t);
      t += e[r].attributes.position.count;
    }
    c.setIndex(n);
  }
  for (let e in a) {
    let t = Te(a[e]);
    if (!t)
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` +
            e +
            ` attribute.`,
        ),
        null
      );
    c.setAttribute(e, t);
  }
  for (let e in o) {
    let t = o[e][0].length;
    if (t !== 0) {
      ((c.morphAttributes = c.morphAttributes || {}),
        (c.morphAttributes[e] = []));
      for (let n = 0; n < t; ++n) {
        let t = [];
        for (let r = 0; r < o[e].length; ++r) t.push(o[e][r][n]);
        let r = Te(t);
        if (!r)
          return (
            console.error(
              `THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ` +
                e +
                ` morphAttribute.`,
            ),
            null
          );
        c.morphAttributes[e].push(r);
      }
    }
  }
  return c;
}
function Te(e) {
  let t,
    n,
    r,
    i = -1,
    a = 0;
  for (let o = 0; o < e.length; ++o) {
    let s = e[o];
    if ((t === void 0 && (t = s.array.constructor), t !== s.array.constructor))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`,
        ),
        null
      );
    if ((n === void 0 && (n = s.itemSize), n !== s.itemSize))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`,
        ),
        null
      );
    if ((r === void 0 && (r = s.normalized), r !== s.normalized))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`,
        ),
        null
      );
    if ((i === -1 && (i = s.gpuType), i !== s.gpuType))
      return (
        console.error(
          `THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`,
        ),
        null
      );
    a += s.count * n;
  }
  let o = new t(a),
    s = new p(o, n, r),
    c = 0;
  for (let t = 0; t < e.length; ++t) {
    let r = e[t];
    if (r.isInterleavedBufferAttribute) {
      let e = c / n;
      for (let t = 0, i = r.count; t < i; t++)
        for (let i = 0; i < n; i++) {
          let n = r.getComponent(t, i);
          s.setComponent(t + e, i, n);
        }
    } else o.set(r.array, c);
    c += r.count * n;
  }
  return (i !== void 0 && (s.gpuType = i), s);
}
var h = Math.PI * 2,
  g = (...e) => new pe(...e);
u.lerp;
var _ = [
    [0, 0, 8.7],
    [-10, 5, 5.7],
    [-10, -7, 6.4],
    [7, -10, 7.7],
    [11, 3, 5.5],
    [2, 11, 4.4],
  ],
  Ee = [
    ``,
    `/covers/15-sm.webp`,
    `/covers/14-sm.webp`,
    `/covers/27-sm.webp`,
    `/screen/0.webp`,
    `/covers/lab.webp`,
  ];
function De(u, pe, Te) {
  let De = typeof document > `u`,
    Oe = De
      ? u.mobile
      : matchMedia(`(pointer:coarse),(max-width:900px)`).matches,
    ke = u.getContext(`webgl2`, {
      antialias: !0,
      powerPreference: `low-power`,
      alpha: !1,
    });
  if (!ke) throw Error(`WebGL unavailable`);
  let v = new e({ canvas: u, context: ke, antialias: !0 }),
    y = new Se(),
    b = new de(44, 1, 0.14, 180),
    Ae = new i(0xfff2ee, 0xab8caa, 1.64),
    je = new l(0xffd5a2, 2.28);
  (je.position.set(-12, 16, 6),
    y.add(je, Ae),
    (y.fog = new fe(0xffbb99, 0.013)));
  let Me = 912;
  function x() {
    return ((Me = (Me * 16807) % 0x7fffffff), Me / 0x7fffffff);
  }
  let S = new s();
  y.add(S);
  let C = 1188922,
    w = 3425884,
    T = 2381418,
    E = 0xf6dfbe,
    Ne = 0xcc5337,
    D = 0xfff7db,
    O = 0xff5214,
    k = 0xffb353,
    A = 7863039,
    Pe = 0xff598b,
    Be = { value: 0 },
    Ve = { value: 0 },
    Fe = new d({ vertexColors: !0 }),
    Ie = new m({ vertexColors: !0 }),
    Le = new s();
  // contact shade, warm rim light and lit windows on the skyline
  Fe.onBeforeCompile = (sh) => {
    sh.uniforms.night = Ve;
    sh.vertexShader = sh.vertexShader
      .replace(`#include <common>`, `#include <common>\nvarying vec3 wP;varying vec3 wN;`)
      .replace(`#include <begin_vertex>`, `#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;wN=normalize(mat3(modelMatrix)*normal);`);
    sh.fragmentShader = sh.fragmentShader
      .replace(`#include <common>`, `#include <common>\nvarying vec3 wP;varying vec3 wN;uniform float night;
        float hsh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}`)
      .replace(`#include <opaque_fragment>`, `
        outgoingLight*=mix(.5,1.,smoothstep(-.1,2.8,wP.y));
        vec3 eye=normalize(cameraPosition-wP);
        outgoingLight+=pow(1.-max(0.,dot(eye,wN)),3.)*mix(vec3(.95,.42,.2),vec3(.2,.32,.85),night)*.3;
        float tower=step(33.,length(wP.xz))*step(vColor.r,vColor.g*.95)*step(abs(wN.y),.5);
        vec2 cell=vec2((abs(wN.x)>.5?wP.z:wP.x)*2.3,wP.y*2.1),id=floor(cell),q=fract(cell);
        float lit=step(.58,hsh(id+floor(wP.xz*.15)));
        outgoingLight+=tower*lit*step(.24,q.x)*step(q.x,.76)*step(.28,q.y)*step(q.y,.74)*step(.8,wP.y)*mix(vec3(1.,.55,.22),vec3(1.,.8,.5),hsh(id.yx))*mix(.5,1.35,night);
        #include <opaque_fragment>`);
  };
  y.add(Le);
  function j(e, t, n, r, i, o, s = !1) {
    let c = new a(t, s ? Ie : Fe);
    return ((c.userData.color = n), c.position.set(r, i, o), e.add(c), c);
  }
  let Re = new xe();
  function M(e, t, n, r, i, a, o, s, c = !1) {
    let l = j(e, Re, t, n, r, i, c);
    return (l.scale.set(a, o, s), l);
  }
  let N = (e, t, n, r, i, a, o, s = !1, c = 32) =>
    j(e, new le(a, a, o, c), t, n, r, i, s);
  function P(e, t, n, r, i, a, o, s = !0) {
    let c = j(e, new ue(a, o, 6, 80), t, n, r, i, s);
    return ((c.rotation.x = Math.PI / 2), c);
  }
  function F(e, t = 0, n = 0, r = 0) {
    let i = new s();
    return (e.add(i), i.position.set(t, n, r), i);
  }
  function ze(e) {
    e.updateWorldMatrix(!0, !0);
    let t = e.matrixWorld.clone().invert(),
      n = [[], []];
    (e.traverse((e) => {
      if (!e.isMesh) return;
      let r = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone();
      (r.applyMatrix4(t.clone().multiply(e.matrixWorld)),
        r.deleteAttribute(`uv`));
      let i = new me(e.userData.color),
        a = new Float32Array(r.attributes.position.count * 3);
      for (let e = 0; e < a.length; e += 3) i.toArray(a, e);
      (r.setAttribute(`color`, new p(a, 3)), n[+(e.material === Ie)].push(r));
    }),
      e.clear(),
      n.forEach((t, n) => {
        t.length && e.add(new a(we(t), n ? Ie : Fe));
      }));
  }
  let He = { value: g(-0.33, -0.014, -1).normalize() },
    Ue = `varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    We = { t: Be, n: Ve, s: He },
    Ge = new a(
      new f(100, 32, 16),
      new ie({
        uniforms: We,
        side: 1,
        depthWrite: !1,
        vertexShader: Ue,
        fragmentShader: `
  varying vec3 P;uniform float n;uniform vec3 s;
  uniform float t;
  float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
  float F(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*N(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return r;}
  void main(){
   vec3 v=normalize(P-cameraPosition);
   float h=max(-.16,v.y),d=distance(v,s);
   vec3 c=mix(vec3(1.,.5,.24),vec3(.56,.2,.32),smoothstep(-.1,.12,h));
   c=mix(c,vec3(.12,.1,.32),smoothstep(.06,.42,h));
   c=mix(c,mix(vec3(.15,.085,.27),vec3(.006,.012,.064),smoothstep(0.,.42,h)),n);
   vec2 k=v.xz/(abs(v.y)+.16);
   float cl=smoothstep(.5,.82,F(k*vec2(.9,2.1)+vec2(t*.006,0.)))*smoothstep(.0,.1,h)*(1.-smoothstep(.3,.6,h));
   c=mix(c,mix(vec3(1.,.55,.36),vec3(.13,.11,.27),n)+mix(vec3(.5,.24,.06),vec3(.1,.16,.26),n)*exp(-d*2.4),cl*.72);
   c+=mix(vec3(.62,.25,.05),vec3(.07,.17,.34),n)*exp(-d*4.2)+mix(vec3(.4,.2,.05),vec3(.12,.2,.3),n)*exp(-d*14.);
   c+=mix(vec3(1.,.89,.5),vec3(.55,.86,1.),n)*(1.-smoothstep(.078,.083,d))*(1.-cl*.6);
   vec2 g=floor(v.xy*420.);float star=H(g);
   c+=step(.9975,star)*n*(.35+.5*abs(sin(t*1.3+star*4000.)))*(1.-cl);
   gl_FragColor=vec4(c,1.);
  }`,
      }),
    );
  ((Ge.renderOrder = -3), y.add(Ge));
  let Ke = new o(640, 360),
    I = b.clone(),
    L = new a(
      new ye(500, 500),
      new ie({
        uniforms: {
          ...We,
          ref: { value: Ke.texture },
          size: { value: new c() },
        },
        vertexShader: Ue,
        fragmentShader: `
  varying vec3 P;uniform float n,t;uniform vec2 size;uniform sampler2D ref;uniform vec3 s;
  void main(){
   vec2 uv=gl_FragCoord.xy/size;
   float far=length(P-cameraPosition),calm=1./(1.+far*.035);
   vec2 w1=vec2(sin(P.x*1.7+P.z*.6+t*.9)+.6*sin(P.x*3.9-P.z*2.3-t*1.4),sin(P.z*2.1-P.x*.5+t*1.1)+.6*sin(P.z*4.7+P.x*1.9+t*1.7));
   vec2 w2=vec2(sin(P.x*11.+P.z*5.+t*2.6),sin(P.z*13.-P.x*4.-t*2.2))*.45*calm;
   vec3 v=normalize(P-cameraPosition),nn=normalize(vec3((w1+w2)*.05*calm,1.).xzy);
   float fres=.06+.94*pow(1.-max(0.,dot(-v,nn)),4.);
   vec3 r=texture2D(ref,vec2(uv.x,1.-uv.y)+(w1+w2)*vec2(.0055,.011)).rgb;
   vec3 deep=mix(vec3(.018,.1,.145),vec3(.005,.018,.062),n);
   vec3 c=mix(deep,r,clamp(.2+fres*.78,0.,.92));
   vec3 rv=reflect(v,normalize(vec3((w1+w2*2.)*.11*calm,1.).xzy));
   c+=mix(vec3(1.,.52,.2),vec3(.34,.6,.95),n)*(pow(max(0.,dot(rv,s)),170.)*1.5+pow(max(0.,dot(rv,s)),18.)*.13);
   c=mix(c,mix(vec3(.95,.38,.19),vec3(.05,.03,.11),n),smoothstep(30.,86.,length(P.xz))*.85);
   c+=vec3(.1,.13,.14)*smoothstep(1.5,1.6,w1.x+w2.y)*calm;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
      }),
    );
  ((L.rotation.x = -Math.PI / 2), y.add(L));
  function qe(e, t, n, r, i, a, o, s) {
    M(e, C, t, a / 2, n, r, a, i);
    let c = Math.ceil(a / 0.49);
    for (let l = 0; l < c; l++) {
      let u = (a * (l + 0.5)) / c;
      M(e, o, t, u, n, r + 0.09, 0.13, i + 0.09);
      for (let a = 0; a < 4; a++)
        x() > 0.54 &&
          M(
            e,
            s,
            t + ((a + 0.5) / 4 - 0.5) * r,
            u + 0.14,
            n + i / 2 + 0.01,
            r * 0.18,
            0.072,
            0.02,
            !0,
          );
    }
    (M(e, o, t, a, n, r + 0.13, 0.19, i + 0.13),
      M(e, w, t, a + 0.18, n, r * 0.7, 0.3, i * 0.65),
      M(e, s, t - r * 0.42, a / 2, n + i * 0.51, 0.07, a, 0.04, !0));
  }
  function Je(e, t, n, r) {
    let i = F(e, t, 0, n);
    (i.scale.setScalar(r),
      j(i, new le(0.035, 0.058, 0.88, 6), 6304552, 0, 0.43, 0));
    for (let e = 0; e < 7; e++) {
      let t = F(i, 0, 0.87, 0);
      t.rotation.y = e * 2.4;
      let n = j(t, new ve(1), e % 2 ? 2646614 : 1395784, 0.21, 0, 0);
      (n.scale.set(0.29, 0.067, 0.103), (n.rotation.z = 0.58 - (e % 3) * 0.4));
    }
  }
  let Ye = new _e(),
    Xe = [],
    Ze = [O, A, k, 0x99aaff, Pe, 0xcaff54];
  for (let e = 0; e < _.length; e++) {
    let [t, n] = _[e],
      i = F(S, t, 0, n),
      o = Ze[e],
      s = e ? 4.05 : 4.85;
    (N(i, C, 0, 0.29, 0, s, 0.66),
      N(i, w, 0, 0.52, 0, s + 0.09, 0.08),
      P(i, o, 0, 0.64, 0, s - 0.06, 0.048),
      N(i, E, 0, 0.72, 0, s - 0.13, 0.15),
      N(i, w, 0, 0.81, 0, s - 0.38, 0.07),
      N(i, C, 0, 0.88, 0, s - 0.83, 0.11));
    for (let e = 0; e < 32; e++) {
      let t = (h * e) / 32,
        n = M(
          i,
          e % 4 ? D : o,
          Math.sin(t) * (s - 0.26),
          0.87,
          Math.cos(t) * (s - 0.26),
          0.13,
          0.13,
          0.13,
          !0,
        );
      ((n.rotation.y = t),
        e % 4 == 0 &&
          Je(
            i,
            Math.sin(t + 0.16) * (s - 0.57),
            Math.cos(t + 0.16) * (s - 0.57),
            0.8 + x() * 0.55,
          ));
    }
    if (e) {
      for (let e = 0; e < 2; e++)
        qe(i, (e ? 1 : -1) * 2.27, -0.44, 1, 1.33, 1.55 + x() * 1.7, E, o);
      let r = F(i, 0, 0, 1.78);
      (M(r, C, 0, 2.23, 0, 3.94, 2.51, 0.32),
        M(r, o, 0, 2.23, 0.17, 3.8, 2.39, 0.025, !0));
      let s = De ? new be() : Ye.load(Ee[e]);
      (De &&
        ((s.flipY = !1),
        fetch(Ee[e])
          .then((e) => e.blob())
          .then((e) => createImageBitmap(e, { imageOrientation: `flipY` }))
          .then((e) => {
            ((s.image = e), (s.needsUpdate = !0));
          })
          .catch(() => {})),
        (s.colorSpace = re));
      let c = new a(new ye(3.68, 2.27), new m({ map: s }));
      (c.position.set(t, 2.23, n + 1.97), y.add(c), Xe.push(c));
      for (let e = 0; e < 6; e++)
        M(r, E, 0, 0.84, 0.36 + e * 0.18, 3 - e * 0.18, 0.47 - 0.065 * e, 0.2);
    }
    if (e === 0) {
      for (let e = 0; e < 6; e++)
        N(i, e % 2 ? E : C, 0, 1 + e * 0.4, 0, 3.45 - e * 0.29, 0.41);
      for (let e = 0; e < 20; e++) {
        let t = (e * h) / 20;
        M(i, O, Math.sin(t) * 2.16, 2.12, Math.cos(t) * 2.16, 0.15, 2.35, 0.16);
      }
      (N(i, C, 0, 3.7, 0, 1.9, 0.64), P(i, k, 0, 4, 0, 1.89, 0.06));
      for (let e of [
        [
          [0, 46],
          [18, 4],
          [31, 4],
          [14, 46],
        ],
        [
          [19, 46],
          [33, 14],
          [50, 46],
          [36, 46],
          [32, 35],
          [27, 46],
        ],
      ]) {
        let t = new he(
            e.map(([e, t]) => new c((e - 25) * 0.112, (46 - t) * 0.112)),
          ),
          n = new r(t, {
            depth: 0.6,
            bevelThickness: 0.07,
            bevelSize: 0.04,
            bevelSegments: 2,
          });
        (j(i, n, O, 0, 4.36, -0.34), j(i, n, 0xff6817, 0, 4.36, -0.31, !0));
      }
      P(i, D, 0, 6.3, 0, 4, 0.029).rotation.set(1.36, 0.18, -0.24);
    }
    if (e === 1)
      for (let e = 0; e < 12; e++) {
        let t = M(i, e % 2 ? T : E, 0, 1.1 + e * 0.37, -0.47, 3.3, 0.33, 2.3);
        ((t.rotation.y = e * 0.125),
          e % 2 &&
            (M(
              i,
              A,
              0,
              1.27 + e * 0.37,
              -0.47,
              3.3,
              0.038,
              2.32,
              !0,
            ).rotation.y = e * 0.125));
      }
    if (e === 2) {
      for (let e = 0; e < 4; e++)
        (N(i, e % 2 ? T : Ne, 0, 1.4 + e * 0.86, -0.4, 2.11 - e * 0.21, 0.93),
          P(i, k, 0, 1.85 + e * 0.86, -0.4, 2.15 - e * 0.21, 0.085));
      (j(i, new ve(1.18), 0xffad38, 0, 5.92, -0.4),
        (P(i, D, 0, 5.92, -0.4, 1.41, 0.035).rotation.x = 0.32));
    }
    if (e === 3)
      for (let e = -1; e <= 1; e++) {
        let t = e === 0 ? 7 : 5.55;
        (qe(i, e * 1.36, -0.79, 1.13, 1.77, t, T, o),
          N(i, w, e * 1.36, t + 0.62, -0.79, 0.038, 1.3, !1, 6),
          N(i, A, e * 1.36, t + 1.25, -0.79, 0.063, 0.17, !0, 6));
      }
    if (e === 4) {
      for (let e = 0; e < 14; e++) {
        let t = M(
          i,
          e % 2 ? Ne : C,
          0,
          1.24 + e * 0.28,
          -0.54,
          3.8,
          0.26,
          2.35,
        );
        t.rotation.y = Math.sin(e * 0.4) * 0.27;
      }
      for (let e = 0; e < 3; e++)
        P(
          i,
          e === 1 ? Pe : D,
          0,
          4.94,
          -0.6,
          1.2 + e * 0.25,
          0.069,
        ).rotation.set(0.38, e * 0.46, e);
    }
    if (e === 5) {
      (N(i, T, 0, 1.83, -0.6, 2.16, 2.1),
        j(i, new f(2.04, 24, 12, 0, h, 0, Math.PI / 2), T, 0, 2.86, -0.6));
      for (let e = 0; e < 8; e++)
        P(i, o, 0, 2.86, -0.6, 2.08, 0.021).rotation.set(0, e * 0.393, 0);
      P(i, o, 0, 2.86, -0.6, 2.14, 0.065);
    }
  }
  for (let e = 1; e < _.length; e++) {
    let [t, n] = _[e],
      r = Math.hypot(t, n),
      i = F(S);
    ((i.rotation.y = Math.atan2(t, n)),
      M(i, w, 0, 0.82, r / 2, 0.82, 0.22, r - 6));
    for (let e of [-1, 1])
      M(i, k, e * 0.38, 0.98, r / 2, 0.045, 0.03, r - 6, !0);
  }
  for (let e = 0; e < 2; e++) {
    let t = e ? 15.85 : 6.31;
    P(S, C, 0, 1.29, 0, t, 0.188, !1);
    for (let e of [-1, 1])
      P(S, e === 1 ? D : O, 0, 1.43, 0, t + e * 0.14, 0.038);
    for (let e = 0; e < 40; e++) {
      let n = (h * e) / 40;
      N(S, w, t * Math.sin(n), 0.66, t * Math.cos(n), 0.095, 1.29, !1, 6);
    }
  }
  for (let e = 0; e < 142; e++) {
    let n = x() * h,
      r = 38 + x() * 28,
      i = Math.sin(n) * r,
      a = Math.cos(n) * r,
      o = 1 + x() ** 2 * 8;
    if (e % 3) {
      let e = 0.65 + x() * 2.2;
      (M(S, w, i, o * 0.5, a, e, o, e),
        o > 5 && M(S, C, i, o, a, e * 0.78, o * 0.21, e * 0.78));
      for (let t = 0; t < 4; t++)
        M(S, k, i, o * 0.22 + t * 0.73, a + e / 2, e * 0.94, 0.06, 0.05, !0);
    } else {
      let e = j(S, new t(1), 4276065, i, -2, a);
      (e.scale.set(6, o + 4, 5), (e.rotation.y = n));
    }
  }
  for (let e = 0; e < 32; e++) {
    let t = e * 2.4,
      n = 19 + x() * 8;
    N(
      S,
      e % 2 ? O : D,
      Math.sin(t) * n,
      0.2,
      Math.cos(t) * n,
      0.11,
      0.5,
      !0,
      6,
    );
  }
  ze(S);
  let Qe = [];
  for (let e = 0; e < 2; e++) {
    let t = F(Le),
      n = e ? 15.85 : 6.31;
    for (let r = 0; r < 5; r++) {
      let i = F(t);
      ((i.rotation.y = (r * 1.16) / n),
        M(i, e ? O : E, 0, 1.71, n, 1.12, 0.49, 0.48),
        M(i, C, 0, 1.76, n, 1.13, 0.22, 0.49),
        M(i, D, 0, 1.89, n, 1.06, 0.04, 0.49, !0),
        r || M(i, A, -0.55, 1.72, n, 0.03, 0.1, 0.4, !0));
    }
    (ze(t), Qe.push(t));
  }
  let R = F(Le);
  (j(R, new f(1, 20, 12), E, 0, 0, 0).scale.set(1.44, 0.54, 0.54),
    M(R, Ne, 0, -0.52, 0, 0.84, 0.22, 0.37),
    M(R, k, 0, -0.56, 0, 0.85, 0.064, 0.38, !0),
    (M(R, O, -1.15, 0, 0, 0.39, 1.28, 0.096).rotation.z = 0.37));
  for (let e = -1; e <= 1; e++)
    P(R, Ne, e * 0.46, 0, 0, 0.55 - 0.021 * e * e, 0.03, !1).rotation.set(
      0,
      Math.PI / 2,
      0,
    );
  ze(R);
  let $e = new ne(),
    et = Array.from({ length: Oe ? 130 : 350 }, () => [
      (x() - 0.5) * 46,
      x() * 13,
      (x() - 0.5) * 46,
    ]).flat();
  $e.setAttribute(`position`, new n(et, 3));
  let tt = new Ce(
    $e,
    new ae({ size: 0.044, color: 0xffcc8f, transparent: !0, opacity: 0.82 }),
  );
  y.add(tt);
  let glowAt = [], glowTint = [], glowSize = [];
  let glow = (x, y, z, hex, size) => {
    glowAt.push(x, y, z);
    let k = new me(hex);
    glowTint.push(k.r, k.g, k.b);
    glowSize.push(size);
  };
  _.forEach(([X, Z2], i) => {
    let rad = i ? 4 : 4.8;
    for (let a = 0; a < 12; a++) glow(X + Math.sin((a * h) / 12) * rad, 1, Z2 + Math.cos((a * h) / 12) * rad, a % 3 ? k : Ze[i], 1.5);
    glow(X, i ? 3 : 6.4, Z2 + 1.2, Ze[i], 7);
  });
  for (let a = 0; a < 32; a++) {
    let r2 = 21 + (a % 5) * 1.6;
    glow(Math.sin(a * 2.4) * r2, 0.6, Math.cos(a * 2.4) * r2, a % 2 ? O : k, 1.1);
  }
  let glowGeo = new ne();
  glowGeo.setAttribute(`position`, new n(glowAt, 3));
  glowGeo.setAttribute(`tint`, new n(glowTint, 3));
  glowGeo.setAttribute(`size`, new n(glowSize, 1));
  let glowPx = { value: 400 };
  let glows = new Ce(glowGeo, new ie({
    uniforms: { n: Ve, px: glowPx }, transparent: !0, depthWrite: !1, blending: 2,
    vertexShader: `attribute vec3 tint;attribute float size;uniform float px;varying vec3 T;void main(){T=tint;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(260.,size*px/-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float n;varying vec3 T;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(T*a*mix(.32,.85,n),a);}`,
  }));
  glows.frustumCulled = !1;
  y.add(glows);
  let boats = Array.from({ length: Oe ? 4 : 7 }, (q2, i) => {
    let b2 = new s();
    M(b2, i % 2 ? E : Ne, 0, 0.16, 0, 1.5, 0.3, 0.56);
    M(b2, C, 0.1, 0.42, 0, 0.62, 0.3, 0.4);
    M(b2, k, 0.1, 0.44, 0, 0.64, 0.13, 0.42, !0);
    let sail = j(b2, new oe(0.42, 1.7, 3), i % 3 ? D : O, -0.34, 1.2, 0);
    sail.scale.z = 0.12;
    M(b2, 0xffc890, -1.7, 0.015, 0.16, 1.7, 0.012, 0.03, !0);
    M(b2, 0xffc890, -1.7, 0.015, -0.16, 1.7, 0.012, 0.03, !0);
    ze(b2);
    y.add(b2);
    return b2;
  });
  let nt = new a(new f(0.155, 12, 10), new m({ color: 0xfff9de }));
  y.add(nt);
  let rt = _.slice(1).map(([e, t, n], r) => {
      let i = new ge(
          g(e, n + 0.18, t),
          g(e * 0.62, 11 + r * 0.36, t * 0.62),
          g(0, 8.95, 0),
        ),
        o = new a(
          new ce(i, 42, 0.027, 5, !1),
          new m({ color: Ze[r + 1], transparent: !0, opacity: 0.65 }),
        ),
        s = new a(new f(0.118, 10, 8), new m({ color: 0xfffcdf }));
      return (
        (o.visible = s.visible = !1),
        y.add(o, s),
        { path: o, signal: s, line: i }
      );
    }),
    z = new a(
      new ue(1, 0.006, 6, 100),
      new m({ color: 0xffb252, transparent: !0 }),
    );
  ((z.position.y = 0.46),
    (z.rotation.x = Math.PI / 2),
    (z.visible = !1),
    y.add(z));
  let it = !1,
    B = g(0, 2, 0),
    at = g(),
    ot = g(),
    V = g();
  g();
  let st = g(),
    H = g(),
    U,
    W,
    G,
    K = 0,
    q = 0,
    J = 0,
    ct = 1,
    lt = 1,
    ut = 0,
    Y = 0,
    X = 0,
    dt = 0,
    ft = 0,
    pt = !1,
    mt = (e) => e * e * e * (10 + e * (-15 + 6 * e));
  function ht(e) {
    let [t, n] = _[e];
    if (e === 0) {
      let e = Math.max(37.5, 36 / G),
        t = G < 0.81 ? 0.85 : G < 1.16 ? 0.62 : 0.3;
      (ot.set(0, e * Math.sin(t) + 2, e * Math.cos(t)),
        H.set(0, G < 1 ? -0.7 : 2.7, 0));
    } else {
      let r = Math.max(14, (e === 3 ? 9.3 : 8.45) / G),
        i = [0, 0.38, -0.43, 0.33, -0.42, 0.43][e];
      (H.set(t, (e === 3 ? 3.86 : 3.1) - (G < 0.8 ? 1.05 : 0), n),
        ot
          .copy(H)
          .add(g(Math.sin(i) * r * 0.91, r * 0.39, Math.cos(i) * r * 0.91)));
    }
  }
  function gt() {
    ((U = u.clientWidth),
      (W = u.clientHeight),
      (G = U / W),
      v.setPixelRatio(
        Math.min(
          u.ratio || devicePixelRatio,
          1.65,
          Math.sqrt((Oe ? 51e4 * bt : 162e4 * bt) / (U * W)),
        ),
      ),
      v.setSize(U, W, !1),
      (glowPx.value = u.height * 0.62),
      L.material.uniforms.size.value.set(u.width, u.height));
    let e = Oe ? 0.36 : 0.48;
    (Ke.setSize(Math.floor(u.width * e), Math.floor(u.height * e)),
      (b.aspect = G),
      b.updateProjectionMatrix(),
      (I.aspect = G),
      I.updateProjectionMatrix(),
      ht(K),
      Z?.layout(G));
  }
  let Z = Te?.(y),
    Q = 0,
    _t = 0,
    vt = 0,
    yt = 0,
    bt = 1,
    $ = 0,
    xt = [];
  for (let e = 0; e < 4; e++) {
    let e = new a(
      new oe(0.21, 1.55, 5),
      new te({ color: 0xfef1de, metalness: 0.45 }),
    );
    e.geometry.rotateX(Math.PI / 2);
    let t = new a(
      new oe(0.105, 2, 6),
      new m({ color: 0xff9250, transparent: !0, opacity: 0.6 }),
    );
    ((t.rotation.x = -Math.PI / 2),
      (t.position.z = -1.5),
      e.add(t),
      y.add(e),
      xt.push(e));
  }
  (navigator.connection?.saveData ||
    fetch(`/city/harbour.bin`)
      .then((e) => e.arrayBuffer())
      .then((e) => {
        let t = e.byteLength / 10,
          n = new DataView(e),
          r = new Float32Array(t * 3),
          i = new Float32Array(r.length);
        for (let e = 0; e < t; e++)
          for (let t = 0; t < 3; t++)
            ((r[e * 3 + t] = n.getInt16(e * 10 + t * 2, !0) / 500),
              (i[e * 3 + t] = (n.getUint8(e * 10 + 6 + t) / 255) ** 2.2));
        for (let e = 0; e < r.length; e += 3)
          Math.hypot(r[e], r[e + 2]) > 23 &&
            ((r[e] *= 1.66), (r[e + 2] *= 1.66));
        let o = new ne();
        (o.setAttribute(`position`, new p(r, 3)),
          o.setAttribute(`color`, new p(i, 3)));
        let s = new a(o, new m({ vertexColors: !0, side: 2 }));
        y.add(s);
      })
      .catch(() => {}),
    gt(),
    V.copy(ot),
    B.copy(H));
  function St(e, t = !1) {
    (e && (rt[e - 1].path.visible = !0),
      (it = rt.every((e) => e.path.visible)),
      (K = e),
      (J = 0),
      (q = 0),
      at.copy(V),
      st.copy(B),
      ht(e),
      (ct = t ? 0.001 : 1.6),
      (lt = 0));
  }
  St(0, !0);
  let Ct = _.slice(1).map(([e, t, n]) => g(e, n + 0.88, t)),
    wt = g(),
    Tt = g();
  function Et(e) {
    let t = Math.max(0, Math.min(0.055, (e - ut) / 1e3));
    ((ut = e), pt || (Y += t));
    let n = Z ? Math.abs(Q - _t) > 1e-4 : lt < ct || Math.abs(J - q) > 0.001;
    ((_t = Q),
      n && t > 0.037 ? $++ : ($ = Math.max(0, $ - 1)),
      $ > 16 && bt > 0.51 && ((bt *= 0.7), ($ = 0), gt()),
      xt.forEach((e, t) => {
        let n = Y * (0.18 + t * 0.04) + t * 2,
          r = 16 + t * 1.6;
        (e.position.set(
          Math.sin(n) * r,
          8 + t * 0.92 + Math.sin(n * 3),
          Math.cos(n) * r,
        ),
          (e.rotation.y = n + Math.PI / 2));
      }));
    let r = 1 - Math.exp(-t * 9);
    ((X += (dt - X) * r),
      (Be.value = Y),
      (Ve.value = X),
      (Ae.intensity = 1.58 - 1.13 * X),
      (je.intensity = 2.27 - 1.8 * X),
      y.fog.color.set(0xffb994).lerp(new me(2699352), X),
      (y.fog.density = 0.34 / Math.max(34, V.length())),
      (Qe[0].rotation.y = -Y * 0.32),
      (Qe[1].rotation.y = Y * 0.16 + 1.2),
      R.position.set(
        Math.sin(Y * 0.083 - 0.87) * 17,
        8.25 + Math.sin(Y * 0.77) * 0.5,
        -Math.cos(Y * 0.083 - 0.87) * 17,
      ),
      (R.rotation.y = 0.87 - Y * 0.083),
      (tt.rotation.y = Y * 0.027),
      boats.forEach((b2, i) => {
        let r2 = 17.6 + i * 1.75, v2 = (i % 2 ? 1 : -1) * (0.05 + i * 0.004), a2 = Y * v2 + i * 1.9;
        b2.position.set(Math.sin(a2) * r2, 0.03 * Math.sin(Y * 1.6 + i), Math.cos(a2) * r2);
        b2.rotation.set(0.035 * Math.sin(Y * 1.3 + i), a2 + (v2 > 0 ? 0 : Math.PI), 0.03 * Math.sin(Y + i));
      }));
    for (let [e, t] of rt.entries())
      ((t.signal.visible = t.path.visible),
        t.path.visible &&
          (t.line.getPoint((Y * 0.35 + e * 0.23) % 1, t.signal.position),
          (t.path.material.opacity = K ? 0.29 : 0.82)));
    if (((z.visible = it), it)) {
      let e = (Y * 0.26) % 1;
      ((z.material.opacity = 0.9 * (1 - e)), z.scale.setScalar(4 + 22 * e));
    }
    (nt.position.set(
      4 * Math.cos(Y),
      6.3 + 0.84 * Math.sin(Y),
      4 * Math.sin(Y),
    ),
      (lt += t));
    let i = mt(Math.min(1, lt / ct));
    (B.lerpVectors(st, H, i),
      (q += (J - q) * r),
      V.lerpVectors(at, ot, i),
      (V.y += Math.sin(i * Math.PI) ** 2 * (K ? 10 : 6)),
      (V.x += Math.sin(i * Math.PI) ** 2 * 4));
    let a = V.z - B.z,
      o = V.x - B.x;
    ((V.x = B.x + o * Math.cos(q) + a * Math.sin(q)),
      (V.z = B.z + a * Math.cos(q) - o * Math.sin(q)),
      Z && ((yt = Z.position(Q, Y, V, B, vt)), (dt = Math.min(1, Q * 0.26))),
      b.position.copy(V),
      b.lookAt(B),
      b.rotateZ(Z ? yt : Math.sin(i * h) * 0.038),
      b.updateMatrixWorld());
    let s = i < 1 || Math.abs(J - q) > 0.001 || Math.abs(dt - X) > 0.001;
    for (let e = 0; e < pe.length; e++) {
      let t = pe[e];
      ((t.hidden = K !== 0 || i < 0.86),
        t.hidden ||
          (wt.copy(Ct[e]).project(b),
          (t.style.transform =
            `translate3d(` +
            Math.max(24, Math.min(U - 24, (wt.x + 1) * 0.5 * U)) +
            `px,` +
            Math.max(106, (1 - wt.y) * 0.5 * W) +
            `px,0)`)));
    }
    return (
      ft++ % (Oe ? (n || s ? 2 : 4) : 2) == 0 &&
        (I.position.copy(V),
        (I.position.y *= -1),
        I.up.set(0, -1, 0),
        I.lookAt(Tt.set(B.x, -B.y, B.z)),
        I.rotateZ(Z ? -yt : -Math.sin(i * h) * 0.045),
        (L.visible = !1),
        v.setRenderTarget(Ke),
        v.render(y, I),
        (L.visible = !0),
        v.setRenderTarget(null)),
      v.render(y, b),
      s
    );
  }
  return {
    route(e, t) {
      ((Q = e), (vt = t));
    },
    frame: Et,
    select: St,
    resize: gt,
    rotate(e) {
      J -= (e / U) * 4.6;
    },
    day(e) {
      dt = +e;
    },
    freeze(e) {
      pt = e;
    },
    pick(e, t) {
      let n = new ee();
      n.setFromCamera(new c((e / U) * 2 - 1, 1 - (t / W) * 2), b);
      let r = 0,
        i = 1 / 0;
      return (
        _.forEach(([e, t, a], o) => {
          if (!o) return;
          let s = n.ray.intersectSphere(new se(g(e, a * 0.4, t), 3.4), g());
          s && V.distanceTo(s) < i && ((i = V.distanceTo(s)), (r = o));
        }),
        r
      );
    },
  };
}
export { De as buildCity };
