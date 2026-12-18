import{K as e,N as t,cn as n,it as r,ot as i,pn as a,sn as o}from"./three.core-CR8HpcOb.js";import{t as s}from"./three.module-DXszfDYw.js";function c(c,l,u){let d=new s({canvas:c,alpha:!0,antialias:!0,powerPreference:`low-power`}),f=new o,p=new r(55,1,.1,24),m=new i(1,1,l?114:208,l?26:48),h=new a(u);h.needsUpdate=!0;let g=new t,_=new t;f.add(g,_);let v={value:1},y={value:0},b={value:0};for(let t of[g,_])for(let r=0;r<2;r++){let i=t===_,a=new n({side:2,vertexShader:`
 uniform float phase,offset;
 varying vec3 V,N;
 const float tau=6.2831853;
 vec3 shape(float a,float b){
   float s=a*2.+phase;
   vec3 radial=vec3(cos(a),sin(a),0.);
   vec3 axis=vec3(0.,0.,1.);
   float twist=s+offset;
   float width=.185+.048*cos(s*2.+.7);
   float r=.875+.205*cos(twist)+.066*sin(a*3.-phase);
   float h=.29*sin(twist)+.09*cos(a*3.+phase);
   float angle=a*3.+phase;
   vec2 section=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*vec2(width*cos(b),.084*sin(b));
   return radial*(r+section.x)+axis*(h+section.y);
 }
 void main(){
   float a=uv.x*tau,b=uv.y*tau;
   vec3 p=shape(a,b);
   vec3 n=cross(shape(a+.003,b)-shape(a-.003,b),shape(a,b+.003)-shape(a,b-.003));
   vec4 view=modelViewMatrix*vec4(p,1.);
   N=normalMatrix*normalize(n); V=-view.xyz;
   gl_Position=projectionMatrix*view;
 }`,fragmentShader:`
 varying vec3 V,N;
 uniform sampler2D environment;
 uniform float offset,mirror,time,height;
 void main(){
   vec3 v=normalize(V),n=normalize(N);
   vec3 r=reflect(-v,n);
   float fres=pow(max(0.,1.-abs(dot(n,v))),3.);
   vec2 uv=vec2(.5+atan(r.x,r.z)*.15915,.4+.52*r.y);
   vec3 plate=texture2D(environment,clamp(uv,.001,.999)).rgb;
   vec3 c=mix(plate*1.05,vec3(.77,.83,.96),smoothstep(.03,.94,r.y));
   c*=.35+.65*smoothstep(-.48,-.22,r.y);
   c+=vec3(.94,.82,.68)*pow(max(0.,dot(r,normalize(vec3(1.,.29,.3)))),22.)*1.7;
   c+=vec3(.9,.92,1.)*smoothstep(.93,.98,cos(r.y*8.+r.x*1.4))*smoothstep(.02,.7,r.y);
   c+=vec3(.99,.43,.12)*pow(max(0.,1.-abs(r.y+.13)),24.);
   c+=vec3(.93,.77,.66)*fres*.88;
   if(offset>1.)c=mix(c,c*vec3(1.45,.54,.22),.88);
   float alpha=1.;
   if(mirror>.5){
    float wave=sin(gl_FragCoord.y*2.2+sin(gl_FragCoord.x*.04+time)*1.8+time*2.);
    alpha=(.26+.18*wave)*smoothstep(0.,.13,gl_FragCoord.y/height);
    c*=vec3(.9,.6,.45);
   }
   gl_FragColor=vec4(c,alpha);
 }`,transparent:i,uniforms:{height:v,phase:y,time:b,offset:{value:r*Math.PI},environment:{value:h},mirror:{value:+i}}}),o=new e(m,a);o.frustumCulled=!1,t.add(o)}function x(){let e=c.clientWidth,t=c.clientHeight;d.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt((l?39e4:135e4)/(e*t)))),d.setSize(e,t,!1),v.value=c.height}return x(),{resize:x,draw(e,t,n,r,i,a=!1){y.value=e*.38+n+t*2.5,b.value=e,p.position.z=(innerWidth<=800?3.87:4.5)-2.85*t,g.rotation.set(-.13+i*.55+.14*Math.sin(e*.41),.35+r*.5+Math.sin(e*.34)*.18+n*.25-t*.32,.22+e*.076+t*1.7),g.position.y=.045*Math.sin(e*1.16),_.rotation.copy(g.rotation),_.position.y=-2.98-g.position.y,_.scale.y=-1,_.visible=!a&&innerWidth>800&&innerWidth/innerHeight>1.36&&t<.32,d.render(f,p)}}}export{c as sculpture};