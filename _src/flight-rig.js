import {
  K as e,
  N as t,
  cn as n,
  gn as r,
  hn as i,
  kn as a,
  ot as o,
  q as s,
  s as c,
} from "../assets/three.core-CR8HpcOb.js";
function l(l) {
  let u = (...e) => new a(...e),
    d,
    f;
  function p(e) {
    let t = Math.min(1, Math.max(0, (1.3 - e) / 0.85)),
      n = Math.max(37.5, 36 / e),
      r = 0.3 + 0.55 * t,
      i = (e) =>
        new c(
          e.map((e) => u(...e)),
          !1,
          `catmullrom`,
          0.32,
        );
    ((d = i([
      [0, 2 + n * Math.sin(r), n * Math.cos(r)],
      [-8, 15, 25],
      [-9, 4.4 + t, 15 + 6 * t],
      [-14, 4.5, 15 + 4 * t],
      [-20, 5.4, 12 + 13 * t],
      [-6, 14, 22],
      [12, 3.7, 12 + 6 * t],
      [10, 7, 20 + 3 * t],
      [2, 4.2, 20 + 6 * t],
      [-4, 10, 14],
      [0, 7.1, 11 + 9 * t],
    ])),
      (f = i([
        [0, 2.7 - 3 * t, 0],
        [-9, 4, 4],
        [-10, 3.2, 5],
        [-17, 4, 5],
        [-20, 4, 2],
        [0, 4, 5],
        [11, 3.45, 4],
        [6, 3.5, 12],
        [2, 3.4, 12],
        [0, 5, 4],
        [0, 6.55, 0],
      ])));
  }
  let m = { value: 0 },
    h = new e(
      new o(2, 2, 68, 32),
      new n({
        side: 2,
        uniforms: { clock: m },
        vertexShader: `
   uniform float clock;varying vec2 st;
   void main(){
    st=uv;float u=position.x,v=position.y,d=abs(u);
    float span=pow(max(.0,1.-d),.72);
    float y=sin(d*4.-clock*1.5)*d*1.28+span*.46*cos(v*1.57);
    vec3 p=vec3(u*4.65,y,v*span*2.35-d*1.1+sin(d*3.)*.68);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
        fragmentShader: `
   varying vec2 st;
   void main(){
    float d=abs(st.x*2.-1.);
    float g=st.y+.26*sin(d*3.);
    float bands=pow(.5+.5*cos(90.*g+6.*sin(d*8.)),12.);
    float edge=smoothstep(.89,1.,abs(st.y*2.-1.));
    vec3 c=mix(vec3(.013,.11,.22),vec3(.05,.86,1.),.14+bands*.56+edge*.78);
    gl_FragColor=vec4(c+pow(1.-d,35.)*.57,1.);
   }`,
      }),
    );
  (h.position.set(-20, 4.35, 2),
    (h.rotation.x = 0.48),
    (h.frustumCulled = !1),
    l.add(h));
  let g = new e(
    new r(
      new c([u(0, 0, -1), u(0.1, -0.1, -3), u(-1, 0.1, -5), u(-0.5, 0.8, -7)]),
      40,
      0.04,
      6,
    ),
    new s({ color: 7864319 }),
  );
  h.add(g);
  let _ = new t();
  (_.position.set(-20, 4, 1), l.add(_));
  for (let t = 0; t < 3; t++) {
    let n = new e(
      new i(4 + t * 0.4, 0.025, 5, 96, 4.85),
      new s({ color: t === 1 ? 0xeefeff : 4060159 }),
    );
    (n.rotation.set(0.38 * t, t * 0.22, t * 2), _.add(n));
  }
  let v = u(),
    y = u();
  function b(e, t, n, r, i) {
    ((m.value = t),
      (_.rotation.z = t * 0.2),
      (h.rotation.z = 0.13 * Math.sin(t)),
      (h.position.y = 4.35 + 0.21 * Math.sin(t * 1.5)));
    let a = e / 5;
    return (
      d.getPoint(a, n),
      f.getPoint(a, v),
      r.copy(v),
      y.subVectors(n, r),
      (n.x += i * y.z),
      (n.z -= i * y.x),
      (r.y += Math.sin(t * 0.78) * 0.055),
      0.046 * Math.sin(e * 2 * Math.PI) + i * 0.12
    );
  }
  return { layout: p, position: b };
}
export { l as rig };
