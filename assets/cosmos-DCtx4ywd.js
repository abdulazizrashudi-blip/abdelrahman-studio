import{D as e,K as t,N as n,a as r,cn as i,ct as a,en as o,fn as s,it as c,kn as l,sn as u,st as d}from"./three.core-CR8HpcOb.js";import{t as f}from"./three.module-DXszfDYw.js";var p=`
varying vec3 localP;
varying vec3 N;
varying vec3 V;
void main(){
 localP=position;
 N=normalize(normalMatrix*normal);
 vec4 p=modelViewMatrix*vec4(position,1.);
 V=-p.xyz;
 gl_Position=projectionMatrix*p;
}`,m=`
float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 u=vec2(0.,1.);
 return mix(mix(mix(hash(i),hash(i+u.yxx),f.x),mix(hash(i+u.xyx),hash(i+u.yyx),f.x),f.y),
 mix(mix(hash(i+u.xxy),hash(i+u.yxy),f.x),mix(hash(i+u.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fb(vec3 x){
 return .5*noise3(x)+.26*noise3(x*2.1)+.14*noise3(x*4.25)+.07*noise3(x*8.65)+.03*noise3(x*17.7);
}`,h=`varying vec3 localP,N,V; uniform vec3 tint;`;function g(g,_){let v=new f({canvas:g,alpha:!0,antialias:!1,powerPreference:`low-power`}),y=new u,b=new c(48,1,.08,100),x=new n,S=new l;y.add(x);function C(e,n,r={}){let a=new t(e,new i({uniforms:{tint:{value:S}},vertexShader:p,fragmentShader:h+n,...r}));return x.add(a),a}let w=C(new s(1,96,64),m+`
 void main(){
 vec3 p=normalize(localP),n=normalize(N),v=normalize(V);
 float f=fb(p*3.8);
 float bands=fb(vec3(p.x,p.y*7.+f*.83,p.z)*4.);
 float filament=sin(p.y*230.+f*28.+bands*11.)*.045;
 float density=smoothstep(.18,.81,bands+.36*(f-.5)+filament);
 vec3 l=normalize(vec3(.74,.62,-.22));
 float d=dot(n,l), edge=1.-max(0.,dot(n,v));
 float light=smoothstep(-.16,.92,d+f*.13);
 vec3 sand=mix(tint*.44,mix(tint,vec3(1.,.96,.88),.63),density);
 vec3 c=mix(vec3(.012,.014,.028),sand,.018+.073*density+light);
 c+=pow(edge,3.)*(.23+light)*tint+pow(edge,10.)*vec3(.98,.81,.64)*(.35+light);
 gl_FragColor=vec4(c,1.);
 }`),T={transparent:!0,depthWrite:!1,blending:2};C(new s(1.36,80,56),`
 void main(){
 float r=length(cross(normalize(N),normalize(V)))*1.36;
 float glow=exp(-abs(r-1.)*14.)*(1.-smoothstep(1.01,1.34,r));
 gl_FragColor=vec4(tint,glow*.54);
 }`,{...T,side:1});let E=C(new o(1.24,2.31,256),m+`
 void main(){
 float r=length(localP);
 float dust=noise3(vec3(r*188.,0.,0.))*.45+noise3(vec3(r*32.,0.,0.))*.5;
 float lane=smoothstep(1.24,1.38,r)*(1.-smoothstep(1.75,2.31,r))*(.1+.9*smoothstep(.009,.02,abs(r-1.78)));
 lane+=.5*(1.-smoothstep(.001,.006,abs(r-2.235)));
 gl_FragColor=vec4(mix(tint,vec3(1.),dust*.8),lane*dust*.98);
 }`,{...T,side:2});E.rotation.x=-Math.PI/2;let D=new r,O=[];for(let e=0;e<(_?1300:3400);e++)O.push(Math.random()*34-17,Math.random()*22-11,-Math.random()*32);D.setAttribute(`position`,new e(O,3));let k=new d(D,new a({size:.028,color:0xffe6d3,opacity:.85,...T}));y.add(k);let A=[[1,.34,.072],[.07,.68,1],[1,.67,.24],[.64,.26,1],[.98,.2,.33],[.18,.91,.72],[1,.42,.16]],j;function M(){let e=g.clientWidth,t=g.clientHeight;j=e/t<1.03,b.aspect=e/t,b.updateProjectionMatrix(),v.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt((_?45e4:165e4)/(e*t)))),v.setSize(e,t,!1)}return M(),{resize:M,render(e,t,n,r,i){let a=Math.floor(e),o=e-a,s=Math.sin(o*Math.PI)**2,c=A[a],u=A[Math.min(6,a+1)];S.fromArray(c).lerp(new l(...u),o),b.position.set(r*.12,i*.11,-e*3.3),b.rotation.z=.23*Math.sin(e*2.6)+r*.04,k.position.z=-1.1*e-5,k.rotation.z=t*.003+n*.04;let d=(j?Math.max(3.6,3.9/b.aspect):3.42)*(1-.55*s),f=j?0:.42*Math.cos(e*Math.PI),p=j?.34+.36*Math.sin(e*2.25):.32*Math.sin(e*1.85);x.position.set(f*d*.445*b.aspect,p*d*.445,b.position.z-d),x.rotation.set(.29+.08*Math.sin(t*.2)+i*.12,0,.43+n*.14+.46*Math.sin(e*2.5),`ZXY`),w.rotation.y=t*.046+e*1.5+n,v.render(y,b)},dispose(){y.traverse(e=>{e.geometry?.dispose(),e.material?.dispose()}),v.dispose()}}}export{g as init};