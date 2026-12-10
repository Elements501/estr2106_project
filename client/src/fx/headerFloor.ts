/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Header band shader (raw WebGL, no library). A transparent light layer drawn over the
 * painted floor: the long reflections that a hall's overhead lights leave on a polished
 * PU floor, with a soft pool that eases toward the pointer. Half resolution, 30 fps,
 * paused when offscreen or the tab is hidden, a single still frame under reduced motion.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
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
}`;

export interface HeaderFloorHandle {
  stop: () => void;
}

export function startHeaderFloor(canvas: HTMLCanvasElement, opts: { strength: number }): HeaderFloorHandle | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch {
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u('u_res');
  const uPtr = u('u_ptr');
  const uTime = u('u_time');
  const uStrength = u('u_strength');
  const uScale = u('u_scale');

  const RES = 0.5; // render at half resolution
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  const target = { x: 0, y: 0 };
  const ptr = { x: 0, y: 0 };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    canvas.width = Math.max(1, Math.round(w * RES));
    canvas.height = Math.max(1, Math.round(h * RES));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!target.x) {
      target.x = ptr.x = w * 0.72;
      target.y = ptr.y = h * 0.4;
    }
  };

  const draw = (t: number) => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uScale, RES);
    gl.uniform2f(uPtr, ptr.x, ptr.y);
    gl.uniform1f(uTime, t / 1000);
    gl.uniform1f(uStrength, opts.strength);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  let last = 0;
  let visible = true;
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden || t - last < 33) return; // ~30 fps cap
    const k = 1 - Math.exp(-(t - last || 16) / 260); // frame-rate independent easing
    last = t;
    ptr.x += (target.x - ptr.x) * k;
    ptr.y += (target.y - ptr.y) * k;
    draw(t);
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    target.x = Math.min(w, Math.max(0, e.clientX - r.left));
    target.y = Math.min(h * 1.5, Math.max(-h * 0.5, e.clientY - r.top));
  };
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) draw(0);
  });
  ro.observe(canvas);
  resize();

  if (reduced) draw(0);
  else {
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
  }

  return {
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
