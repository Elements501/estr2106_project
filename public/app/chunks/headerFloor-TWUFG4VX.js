/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK (built bundle, source in client/src)
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 */
import"./chunk-TJUC4B7Y.js";var P="attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }",C=`
precision mediump float;
uniform vec2 u_res;
uniform vec2 u_ptr;
uniform float u_time;
uniform float u_strength;
uniform float u_scale;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main(){
  vec2 px = gl_FragCoord.xy / u_scale;
  vec2 res = u_res / u_scale;
  float y = res.y - px.y; // top-down
  float lights = 0.0;
  // a row of overhead fittings, reflected as tall soft streaks
  for (int i = 0; i < 6; i++) {
    float cx = (float(i) + 0.5) / 6.0 * res.x + (u_ptr.x - res.x * 0.5) * 0.06;
    float dx = (px.x - cx) / 46.0;
    float dy = (y - res.y * 0.15) / (res.y * 1.2);
    float streak = exp(-dx * dx - dy * dy);
    // the polished floor breaks the reflection into short vertical ripples
    streak *= 0.75 + 0.25 * noise(vec2(px.x * 0.08, y * 0.02 + u_time * 0.05));
    lights += streak;
  }
  float d = distance(vec2(px.x, y), u_ptr);
  float pool = exp(-(d * d) / (2.0 * 170.0 * 170.0));
  float grain = noise(px * 0.9) * 0.5 + noise(px * 2.3) * 0.5;
  float a = u_strength * (0.075 * lights + 0.11 * pool) * (0.85 + 0.3 * grain);
  // fade out at the band's lower edge so the layer has no visible seam
  a *= smoothstep(res.y, res.y * 0.45, y);
  gl_FragColor = vec4(vec3(a), a);
}`;function B(r,R){let e=r.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!e)return null;let p=(t,a)=>{let c=e.createShader(t);if(e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(c)||"shader");return c},o;try{if(o=e.createProgram(),e.attachShader(o,p(e.VERTEX_SHADER,P)),e.attachShader(o,p(e.FRAGMENT_SHADER,C)),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return null}catch{return null}e.useProgram(o);let E=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,E),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let x=e.getAttribLocation(o,"p");e.enableVertexAttribArray(x),e.vertexAttribPointer(x,2,e.FLOAT,!1,0,0);let s=t=>e.getUniformLocation(o,t),F=s("u_res"),S=s("u_ptr"),M=s("u_time"),T=s("u_strength"),L=s("u_scale"),f=.5,g=window.matchMedia("(prefers-reduced-motion: reduce)").matches,u=0,l=0,i={x:0,y:0},n={x:0,y:0},v=()=>{let t=r.getBoundingClientRect();u=t.width,l=t.height,r.width=Math.max(1,Math.round(u*f)),r.height=Math.max(1,Math.round(l*f)),e.viewport(0,0,r.width,r.height),i.x||(i.x=n.x=u*.72,i.y=n.y=l*.4)},h=t=>{e.uniform2f(F,r.width,r.height),e.uniform1f(L,f),e.uniform2f(S,n.x,n.y),e.uniform1f(M,t/1e3),e.uniform1f(T,R.strength),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},d=0,m=0,_=!0,y=t=>{if(d=requestAnimationFrame(y),!_||document.hidden||t-m<33)return;let a=1-Math.exp(-(t-m||16)/260);m=t,n.x+=(i.x-n.x)*a,n.y+=(i.y-n.y)*a,h(t)},A=t=>{let a=r.getBoundingClientRect();i.x=Math.min(u,Math.max(0,t.clientX-a.left)),i.y=Math.min(l*1.5,Math.max(-l*.5,t.clientY-a.top))},w=new IntersectionObserver(([t])=>_=t.isIntersecting);w.observe(r);let b=new ResizeObserver(()=>{v(),g&&h(0)});return b.observe(r),v(),g?h(0):(window.addEventListener("pointermove",A,{passive:!0}),d=requestAnimationFrame(y)),{stop:()=>{cancelAnimationFrame(d),window.removeEventListener("pointermove",A),w.disconnect(),b.disconnect(),e.getExtension("WEBGL_lose_context")?.loseContext()}}}export{B as startHeaderFloor};
