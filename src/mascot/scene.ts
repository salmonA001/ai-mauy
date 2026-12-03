import { Color, DirectionalLight, HemisphereLight, MathUtils, PerspectiveCamera, Scene, Timer, Vector3, WebGLRenderer } from 'three';
import { buildCharacter } from './character';
import type { FaceState } from './face';

export type Expression = 'idle' | 'thinking' | 'talking' | 'happy' | 'wave';
export type Framing = 'bust' | 'portrait' | 'head';

export interface MascotHandle {
  setExpression(expression: Expression): void;
  dispose(): void;
}

const framings: Record<Framing, { target: Vector3; distance: number }> = {
  bust: { target: new Vector3(0, 1.26, 0), distance: 5.0 },
  portrait: { target: new Vector3(0, 1.38, 0), distance: 4.1 },
  head: { target: new Vector3(0, 1.44, 0), distance: 2.75 },
};

const damp = (current: number, target: number, rate: number, dt: number) => MathUtils.lerp(current, target, 1 - Math.exp(-rate * dt));

export function mountMascot(
  container: HTMLElement,
  options: { framing: Framing; expression: Expression; onReady: () => void },
): MascotHandle {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = reducedMotion ? 0 : 1;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(new Color(0x000000), 0);
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(22, 1, 0.1, 50);
  const { target, distance } = framings[options.framing];
  camera.position.set(0, target.y + 0.12, distance);
  camera.lookAt(target);

  scene.add(new HemisphereLight('#ffffff', '#c9c3ee', 1.25));
  const key = new DirectionalLight('#fff4ec', 2.0);
  key.position.set(1.6, 2.6, 3);
  scene.add(key);
  const rim = new DirectionalLight('#c3bcf0', 1.6);
  rim.position.set(-2.5, 1.5, -2);
  scene.add(rim);

  const rig = buildCharacter();
  scene.add(rig.root);

  let expression = options.expression;
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let nextBlink = 1.5;
  let blinkStart = -1;
  let elapsed = 0;
  let ready = false;

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    pointer.x = MathUtils.clamp((e.clientX - (rect.left + rect.width / 2)) / (innerWidth / 2), -1, 1);
    pointer.y = MathUtils.clamp((e.clientY - (rect.top + rect.height / 3)) / (innerHeight / 2), -1, 1);
  };
  addEventListener('pointermove', onPointerMove);

  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const timer = new Timer();

  function update(dt: number) {
    elapsed += dt;
    const t = elapsed;
    const { head, body, root, ahoge, armRight, forearmRight, armLeft, face } = rig;

    // Gaze eases toward the pointer, except while thinking (eyes drift up and away)
    const thinking = expression === 'thinking';
    look.x = damp(look.x, thinking ? 0.65 : pointer.x, 6, dt);
    look.y = damp(look.y, thinking ? -0.8 : pointer.y, 6, dt);

    // Breathing and idle sway
    const breathe = Math.sin(t * 2.1) * motion;
    body.scale.set(1, 1 + breathe * 0.006, 1);
    const bounce = expression === 'happy' ? Math.abs(Math.sin(t * 5.5)) * 0.035 * motion : 0;
    root.position.y = damp(root.position.y, breathe * 0.006 + bounce, 12, dt);

    const headTarget = {
      idle: { x: look.y * 0.12, y: look.x * 0.32, z: Math.sin(t * 0.9) * 0.03 * motion },
      thinking: { x: -0.1, y: 0.22, z: 0.17 },
      talking: { x: Math.sin(t * 3.1) * 0.03 * motion, y: look.x * 0.18, z: Math.sin(t * 1.6) * 0.045 * motion },
      happy: { x: 0.04, y: 0, z: Math.sin(t * 5.5) * 0.06 * motion },
      wave: { x: 0, y: 0.12, z: 0.1 },
    }[expression];
    head.rotation.x = damp(head.rotation.x, headTarget.x, 7, dt);
    head.rotation.y = damp(head.rotation.y, headTarget.y, 7, dt);
    head.rotation.z = damp(head.rotation.z, headTarget.z, 7, dt);

    // Arms: rest slightly away from the body; wave raises the right arm
    const waving = expression === 'wave';
    armRight.rotation.z = damp(armRight.rotation.z, waving ? -2.45 : -0.14, 8, dt);
    forearmRight.rotation.z = damp(forearmRight.rotation.z, waving ? 0.15 + Math.sin(t * 9) * 0.45 * motion : 0.08, waving ? 14 : 8, dt);
    armLeft.rotation.z = damp(armLeft.rotation.z, 0.14 + breathe * 0.01, 8, dt);

    ahoge.rotation.z = Math.sin(t * 2.4) * (expression === 'happy' ? 0.22 : 0.07) * motion;

    // Blink every few seconds
    if (blinkStart < 0 && t > nextBlink) blinkStart = t;
    let openness = 1;
    if (blinkStart >= 0) {
      const p = (t - blinkStart) / 0.16;
      openness = p < 0.5 ? 1 - p * 2 : (p - 0.5) * 2;
      if (p >= 1) {
        blinkStart = -1;
        nextBlink = t + 2.2 + Math.random() * 3.2;
        openness = 1;
      }
    }

    const talk = Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 23) * 0.4);
    const faceState: FaceState = {
      eyes: expression === 'happy' ? 'happy' : 'open',
      openness,
      lookX: look.x,
      lookY: look.y,
      mouth: { idle: 'smile', thinking: 'small', talking: 'open', happy: 'grin', wave: 'open' }[expression] as FaceState['mouth'],
      mouthOpen: expression === 'talking' ? talk : 0.4,
      browRaise: thinking ? 1 : 0,
      blush: expression === 'happy' || waving ? 0.75 : 0.45,
    };
    face.update(faceState);
  }

  let visible = true;
  const loop = () => {
    timer.update();
    update(Math.min(timer.getDelta(), 0.05));
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady();
    }
  };
  const syncLoop = () => renderer.setAnimationLoop(visible && document.visibilityState === 'visible' ? loop : null);

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncLoop();
  });
  intersection.observe(container);
  document.addEventListener('visibilitychange', syncLoop);
  syncLoop();

  return {
    setExpression(next) {
      expression = next;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      intersection.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', syncLoop);
      removeEventListener('pointermove', onPointerMove);
      rig.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
