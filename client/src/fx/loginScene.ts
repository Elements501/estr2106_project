/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Login scene (three.js). A low camera over the multi-sport hall floor (the same painted
 * lines as the page background), three overhead lights pooling on the PU, and a ball
 * that drops in, bounces on a damped analytic bounce and rolls to rest on the centre
 * circle. The pointer moves the camera a couple of degrees. One renderer, DPR <= 1.75,
 * paused when hidden, disposed on stop; a still frame under reduced motion.
 */
import {
  NeutralToneMapping,
  CanvasTexture,
  Color,
  Fog,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { paintFloor, themeFloorColors } from './court';

export interface SceneHandle {
  stop: () => void;
}

const R = 0.24; // ball radius in metres (a size 7 basketball is 0.12 m; scaled up to read on screen)

function floorTexture(dark: boolean) {
  const PX = 64; // px per metre
  const W = 40 * PX;
  const H = 26 * PX;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  paintFloor(ctx, W, H, { scale: PX, ox: W / 2, oy: H / 2, colors: themeFloorColors(), alpha: 1, lineWidth: 5, grain: true });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function ballTexture(teal: string, seam: string) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = teal;
  ctx.fillRect(0, 0, 512, 256);
  // pebble grain
  for (let i = 0; i < 9000; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = seam;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128); // equator
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(384, 0);
  ctx.lineTo(384, 256);
  // the two curved seams
  for (const x0 of [0, 256]) {
    ctx.moveTo(x0 + 40, 0);
    ctx.bezierCurveTo(x0 + 150, 80, x0 + 150, 176, x0 + 40, 256);
    ctx.moveTo(x0 + 216, 0);
    ctx.bezierCurveTo(x0 + 106, 80, x0 + 106, 176, x0 + 216, 256);
  }
  ctx.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.7)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function startLoginScene(host: HTMLElement): SceneHandle | null {
  const dark = document.documentElement.dataset.theme === 'dark';
  const css = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const floorHex = v('--scene-floor', '#2f5d50');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  // Neutral tone mapping keeps the court its own green (ACES washed the light court to grey)
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = dark ? 1.1 : 1.0;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.className = 'login-gl';
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(v('--scene-wall', '#16231f'));
  scene.fog = new Fog(floorHex, 14, 34);

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const camBase = new Vector3(-4.6, 3.1, 12.5);
  const look = new Vector3(-2.6, 0.2, 0);

  // floor
  const floorTex = floorTexture(dark);
  const floorMat = new MeshStandardMaterial({ map: floorTex, roughness: dark ? 0.42 : 0.5, metalness: 0 });
  const floor = new Mesh(new PlaneGeometry(40, 26), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // hall lights
  scene.add(new HemisphereLight(0xffffff, new Color(floorHex), dark ? 0.9 : 1.1));
  const spots: SpotLight[] = [];
  for (const x of [-9, 0, 9]) {
    const s = new SpotLight(0xfff6e8, dark ? 140 : 90, 30, 0.55, 0.65, 1.6);
    s.position.set(x, 10, -1.5);
    s.target.position.set(x, 0, 0.5);
    scene.add(s, s.target);
    spots.push(s);
  }

  // ball + contact shadow
  const ballTex = ballTexture(v('--teal', '#2cc4b2'), dark ? '#0b2420' : '#073f3a');
  const ball = new Mesh(new SphereGeometry(R, 48, 32), new MeshStandardMaterial({ map: ballTex, roughness: 0.62, metalness: 0 }));
  scene.add(ball);
  const shadowTex = shadowTexture();
  const shadow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  scene.add(shadow);

  // trajectory: dropped from 4 m, restitution 0.6, rolling in from the left to the centre spot
  const g = 9.8;
  const H0 = 4;
  const e = 0.6;
  const startX = -3.2;
  const endX = 0;
  const startZ = 1.6;
  const T_TOTAL = 3.2; // seconds until it rests
  const bounceAt = (t: number) => {
    // height of a ball dropped from H0 with restitution e
    let v0 = Math.sqrt(2 * g * H0);
    let tFall = v0 / g;
    if (t < tFall) return H0 - 0.5 * g * t * t;
    t -= tFall;
    v0 *= e;
    for (let i = 0; i < 12; i += 1) {
      const flight = (2 * v0) / g;
      if (t < flight) return v0 * t - 0.5 * g * t * t;
      t -= flight;
      v0 *= e;
    }
    return 0;
  };
  const place = (t: number) => {
    const k = Math.min(1, t / T_TOTAL);
    const ease = 1 - (1 - k) ** 2.4;
    const x = startX + (endX - startX) * ease;
    const z = startZ * (1 - ease);
    const y = R + Math.max(0, bounceAt(t));
    ball.position.set(x, y, z);
    // rolling: rotation follows distance travelled
    ball.rotation.z = -(x - startX) / R;
    ball.rotation.x = (z - startZ) / R;
    const hgt = y - R;
    const s = 0.9 + hgt * 0.25;
    shadow.scale.set(s, s, s);
    shadow.position.set(x, 0.005, z);
    (shadow.material as MeshBasicMaterial).opacity = Math.max(0.15, 0.85 - hgt * 0.18);
  };

  const ptr = { x: 0, y: 0 };
  const tgt = { x: 0, y: 0 };
  const onMove = (ev: PointerEvent) => {
    tgt.x = ev.clientX / window.innerWidth - 0.5;
    tgt.y = ev.clientY / window.innerHeight - 0.5;
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    // portrait (phones): the form sits at the bottom, so frame the ball in the top half
    const portrait = camera.aspect < 1;
    camera.fov = portrait ? 46 : 30;
    look.set(portrait ? -0.3 : -2.6, portrait ? -3.6 : 0.2, 0);
    camBase.set(portrait ? -0.6 : -4.6, portrait ? 3.6 : 3.1, portrait ? 11 : 12.5);
    camera.updateProjectionMatrix();
  };
  const render = () => {
    camera.position.set(camBase.x + ptr.x * 0.9, camBase.y - ptr.y * 0.4, camBase.z);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };

  resize();
  const ro = new ResizeObserver(() => {
    resize();
    render();
  });
  ro.observe(host);

  let raf = 0;
  let t0 = 0;
  let last = 0;
  if (reduced) {
    place(T_TOTAL);
    render();
  } else {
    window.addEventListener('pointermove', onMove, { passive: true });
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      if (!t0) t0 = now;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const k = 1 - Math.exp(-dt * 3);
      const moving = Math.abs(tgt.x - ptr.x) + Math.abs(tgt.y - ptr.y) > 0.0005;
      ptr.x += (tgt.x - ptr.x) * k;
      ptr.y += (tgt.y - ptr.y) * k;
      const t = (now - t0) / 1000 - 0.25;
      // once the ball rests, only redraw while the pointer is still moving the camera
      if (t > T_TOTAL + 0.1 && !moving) return;
      place(Math.min(t, T_TOTAL));
      render();
    };
    place(0);
    raf = requestAnimationFrame(loop);
  }

  return {
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      ro.disconnect();
      floorTex.dispose();
      ballTex.dispose();
      shadowTex.dispose();
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as MeshStandardMaterial | undefined;
        mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
