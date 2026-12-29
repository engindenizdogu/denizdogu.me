var C="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",R=`precision highp float;
uniform vec2 size;      // hero size in CSS px
uniform float scale;    // canvas px per CSS px
uniform float time;
uniform float dark;     // 1 in the dark theme
uniform float stacked;  // 1 when the photo sits above the text
uniform float count;
uniform vec3 trail[28]; // x, y, heat

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

float heatAt(vec2 p){
  float h=0.;
  for(int i=0;i<28;i++){
    if(float(i)>=count)break;
    vec2 d=p-trail[i].xy;
    h+=trail[i].z*exp(-dot(d,d)/4232.);
  }
  return min(h,1.35);
}

// Four interfering plane waves; contour lines sit where the sum crosses zero
float field(vec2 p,float h){
  vec2 q=p/17.;
  return cos(q.x*1.02+q.y*.16+time*.22+h*1.6)
    +.95*cos(q.x*.78-q.y*.30-time*.15+1.3-h*1.1)
    +.90*cos(q.x*.24+q.y*.46+time*.11+.6+h*.9)
    +.55*cos(q.x*1.26-q.y*.14+time*.08+2.2);
}

vec3 ramp(float v){
  vec3 low=mix(vec3(.60,.78,.98),vec3(.10,.27,.47),dark);
  vec3 mid=mix(vec3(.01,.53,.99),vec3(.16,.58,1.),dark);
  vec3 high=mix(vec3(.49,.36,1.),vec3(.60,.48,1.),dark);
  vec3 hot=vec3(1.,.45,.27);
  if(v<.5)return mix(low,mid,v*2.);
  if(v<.95)return mix(mid,high,(v-.5)/.45);
  return mix(high,hot,min((v-.95)/.3,1.));
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
  float h=heatAt(p);
  float ridge=exp(-abs(field(p,h))*1.55);
  // Keep the field faint behind the text: on the left, or at the bottom when stacked
  float beside=smoothstep(.36,.80,p.x/size.x);
  float above=1.-smoothstep(.16,.42,p.y/size.y)*.93;
  float mask=mix(.07,1.,mix(beside,above,stacked));
  vec3 color=ramp(ridge*.72+h*.62);
  float a=(ridge*(.62+.3*h)+.10*(1.-ridge)+h*.12)*mix(mask,1.,min(h,1.)*.34);
  a=clamp(a*(.74+.52*hash(gl_FragCoord.xy)),0.,.92); // grain
  gl_FragColor=vec4(color*a,a);
}`;function T(t){let r=t.createProgram();if(!r)return null;for(let[e,h]of[[t.VERTEX_SHADER,C],[t.FRAGMENT_SHADER,R]]){let c=t.createShader(e);if(!c)return null;t.shaderSource(c,h),t.compileShader(c),t.attachShader(r,c)}return t.linkProgram(r),t.getProgramParameter(r,t.LINK_STATUS)?r:null}function I(t){let r=document.createElement("canvas");r.className="harbor-hero-field",r.setAttribute("aria-hidden","true");let e=r.getContext("webgl",{alpha:!0,premultipliedAlpha:!0}),h=e&&T(e);if(!e||!h)return;e.useProgram(h),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let c=e.getAttribLocation(h,"a");e.enableVertexAttribArray(c),e.vertexAttribPointer(c,2,e.FLOAT,!1,0,0);let s=n=>e.getUniformLocation(h,n),m={size:s("size"),scale:s("scale"),time:s("time"),dark:s("dark"),stacked:s("stacked"),count:s("count"),trail:s("trail")},u=window.matchMedia("(prefers-reduced-motion: reduce)"),o=[],x=new Float32Array(84),f=0,v=0,p=20,g=0,b=0,S=!0,y=!1,l=()=>{x.fill(0),o.forEach((n,i)=>x.set([n.x,n.y,n.heat],i*3)),e.uniform1f(m.time,p),e.uniform1f(m.dark,document.documentElement.getAttribute("saved-theme")==="dark"?1:0),e.uniform1f(m.count,o.length),e.uniform3fv(m.trail,x),e.drawArrays(e.TRIANGLES,0,3)},F=()=>{f=t.clientWidth,v=t.clientHeight;let n=Math.min(window.devicePixelRatio||1,1.5);r.width=Math.round(f*n),r.height=Math.round(v*n),e.viewport(0,0,r.width,r.height),e.uniform2f(m.size,f,v),e.uniform1f(m.scale,n);let i=getComputedStyle(t).gridTemplateColumns.split(" ").length;e.uniform1f(m.stacked,i>1?0:1),l()},E=(n,i)=>{let[a,A]=o,k=_=>Math.hypot(_.x-n,_.y-i)<18;if(a&&k(a)&&(!A||k(A))){a.x=n,a.y=i,a.heat=Math.min(a.heat+.03,.5),A||o.push({x:n,y:i,heat:.2});return}o.unshift({x:n,y:i,heat:.4}),o.length=Math.min(o.length,28)},w=n=>{let i=g?Math.min((n-g)/1e3,.05):.016;g=n,p+=i,y||E(f*(.7+.17*Math.sin(p*.9)),v*(.5+.32*Math.sin(p*1.43)));for(let a of o)a.heat*=Math.exp(-i*1.15);for(;o.length>0&&o[o.length-1].heat<.01;)o.pop();l(),b=requestAnimationFrame(w)},d=()=>{cancelAnimationFrame(b),g=0,u.matches?(o.length=0,l()):S&&!document.hidden&&(b=requestAnimationFrame(w))},P=n=>{if(u.matches)return;y=!0;let i=t.getBoundingClientRect();E(n.clientX-i.left,n.clientY-i.top)};t.prepend(r);let M=new ResizeObserver(F);M.observe(t);let L=new IntersectionObserver(n=>{S=n[n.length-1].isIntersecting,d()});L.observe(t),t.addEventListener("pointermove",P),document.addEventListener("visibilitychange",d),document.addEventListener("themechange",l),u.addEventListener("change",d),window.addCleanup(()=>{cancelAnimationFrame(b),M.disconnect(),L.disconnect(),t.removeEventListener("pointermove",P),document.removeEventListener("visibilitychange",d),document.removeEventListener("themechange",l),u.removeEventListener("change",d),e.getExtension("WEBGL_lose_context")?.loseContext(),r.remove()})}document.addEventListener("nav",()=>{let t=document.querySelector(".harbor-hero");t&&I(t)});
