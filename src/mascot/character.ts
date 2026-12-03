import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  Object3D,
  RedFormat,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three';
import { Face } from './face';
import { createFringeTexture, FRINGE_PATCH } from './fringe';

/**
 * Procedural build of Muay: a chibi-proportioned tutor in a navy cardigan with a pink ribbon.
 * Everything here is replaceable by a commissioned model, as long as the returned `Rig` keeps its shape.
 */
export interface Rig {
  root: Group;
  body: Group;
  head: Group;
  ahoge: Group;
  armRight: Group;
  forearmRight: Group;
  armLeft: Group;
  face: Face;
  dispose(): void;
}

const HEAD_RADIUS = 0.5;
const HAIR_RADIUS = 0.53;
const HEAD_Y = 1.42;

const palette = {
  skin: '#f8dccb',
  hair: '#2f3350',
  cardigan: '#283150',
  shirt: '#f6f4f0',
  ribbon: '#d48e97',
  clip: '#9d94d9',
  outline: '#1b1f2e',
};

/** Face patch: angular window on the head sphere that the face canvas maps onto. */
const FACE_PATCH = {
  phiStart: Math.PI / 2 - 0.85,
  phiLength: 1.7,
  thetaStart: 1.15,
  thetaLength: 1.15,
};

export function buildCharacter(): Rig {
  const disposables: Array<BufferGeometry | Material> = [];
  const track = <T extends BufferGeometry | Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const gradient = new DataTexture(new Uint8Array([120, 190, 255]), 3, 1, RedFormat);
  gradient.minFilter = NearestFilter;
  gradient.magFilter = NearestFilter;
  gradient.needsUpdate = true;

  const skinGradient = new DataTexture(new Uint8Array([214, 242, 255]), 3, 1, RedFormat);
  skinGradient.minFilter = NearestFilter;
  skinGradient.magFilter = NearestFilter;
  skinGradient.needsUpdate = true;

  const toon = (color: string, map = gradient) => track(new MeshToonMaterial({ color: new Color(color), gradientMap: map }));

  const outlineMaterial = track(
    new ShaderMaterial({
      uniforms: { color: { value: new Color(palette.outline) }, thickness: { value: 0.011 } },
      vertexShader: /* glsl */ `
        uniform float thickness;
        void main() {
          vec3 p = position + normal * thickness;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 color;
        void main() { gl_FragColor = vec4(color, 1.0); }`,
      side: BackSide,
    }),
  );

  const materials = {
    skin: toon(palette.skin, skinGradient),
    hair: toon(palette.hair),
    hairShell: track(new MeshToonMaterial({ color: new Color(palette.hair), gradientMap: gradient, side: DoubleSide })),
    cardigan: toon(palette.cardigan),
    shirt: toon(palette.shirt),
    ribbon: toon(palette.ribbon),
    clip: toon(palette.clip),
  };

  /** Adds a mesh with an inverted-hull ink outline. */
  const part = (parent: Object3D, geometry: BufferGeometry, material: Material, outline = true): Mesh => {
    track(geometry);
    const mesh = new Mesh(geometry, material);
    if (outline) {
      const hull = new Mesh(geometry, outlineMaterial);
      hull.renderOrder = -1;
      mesh.add(hull);
    }
    parent.add(mesh);
    return mesh;
  };

  const root = new Group();
  const body = new Group();
  root.add(body);

  // ── Torso ─────────────────────────────────────────────
  const torso = part(body, new CapsuleGeometry(0.3, 0.36, 8, 32), materials.cardigan);
  torso.scale.set(1.14, 1, 0.78);
  torso.position.y = 0.6;

  // Shirt collar: two white wings forming a V, and a ribbon bow
  for (const side of [-1, 1]) {
    const wing = part(body, new BoxGeometry(0.17, 0.07, 0.03), materials.shirt);
    wing.position.set(side * 0.075, 0.9, 0.205);
    wing.rotation.set(-0.35, side * 0.25, side * -0.55);
  }
  const bow = new Group();
  bow.position.set(0, 0.86, 0.235);
  body.add(bow);
  for (const side of [-1, 1]) {
    const loop = part(bow, new ConeGeometry(0.055, 0.1, 16), materials.ribbon);
    loop.rotation.z = (side * Math.PI) / 2;
    loop.position.x = side * 0.05;
    loop.scale.z = 0.55;
  }
  part(bow, new SphereGeometry(0.03, 16, 12), materials.ribbon);
  for (const side of [-1, 1]) {
    const tail = part(bow, new ConeGeometry(0.03, 0.12, 12), materials.ribbon);
    tail.position.set(side * 0.025, -0.07, 0);
    tail.rotation.z = Math.PI + side * 0.25;
    tail.scale.z = 0.5;
  }

  // ── Arms ──────────────────────────────────────────────
  const arm = (side: -1 | 1) => {
    const shoulder = new Group();
    shoulder.position.set(side * 0.33, 0.84, 0);
    body.add(shoulder);
    const upper = part(shoulder, new CapsuleGeometry(0.085, 0.16, 6, 20), materials.cardigan);
    upper.position.y = -0.14;
    const elbow = new Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);
    const lower = part(elbow, new CapsuleGeometry(0.078, 0.14, 6, 20), materials.cardigan);
    lower.position.y = -0.11;
    const hand = part(elbow, new SphereGeometry(0.07, 20, 16), materials.skin);
    hand.position.y = -0.25;
    hand.scale.set(0.9, 1.05, 0.8);
    return { shoulder, elbow };
  };
  const right = arm(-1);
  const left = arm(1);

  // Long hair drape behind the shoulders
  const drape = part(body, new CapsuleGeometry(0.34, 0.5, 8, 24), materials.hair);
  drape.scale.set(1.25, 1, 0.45);
  drape.position.set(0, 0.98, -0.2);

  // ── Neck & head ───────────────────────────────────────
  part(body, new CylinderGeometry(0.072, 0.085, 0.2, 20), materials.skin).position.y = 1.0;

  const head = new Group();
  head.position.y = 1.08;
  body.add(head);
  const headOffset = HEAD_Y - head.position.y;

  part(head, shapeHead(new SphereGeometry(HEAD_RADIUS, 64, 48)), materials.skin).position.y = headOffset;

  const face = new Face();
  const faceGeometry = track(
    shapeHead(
      new SphereGeometry(
        HEAD_RADIUS * 1.004,
        48,
        36,
        FACE_PATCH.phiStart,
        FACE_PATCH.phiLength,
        FACE_PATCH.thetaStart,
        FACE_PATCH.thetaLength,
      ),
    ),
  );
  const faceMaterial = track(new MeshBasicMaterial({ map: face.texture, transparent: true, depthWrite: false }));
  const faceMesh = new Mesh(faceGeometry, faceMaterial);
  faceMesh.position.y = headOffset;
  faceMesh.renderOrder = 1;
  head.add(faceMesh);

  // ── Hair ──────────────────────────────────────────────
  const hair = new Group();
  hair.position.y = headOffset;
  head.add(hair);

  // Back: everything behind the face, down past the jaw
  const back = part(
    hair,
    scaleLikeHead(
      new SphereGeometry(
        HAIR_RADIUS,
        48,
        32,
        FRINGE_PATCH.phiStart + FRINGE_PATCH.phiLength - 0.05,
        Math.PI * 2 - FRINGE_PATCH.phiLength + 0.1,
        0,
        Math.PI * 0.8,
      ),
    ),
    materials.hairShell,
    false,
  );
  back.position.z = -0.005;

  // Front: fringe and side locks painted on a shell (see fringe.ts)
  const fringeTexture = createFringeTexture();
  const fringeMaterial = track(
    new MeshToonMaterial({ map: fringeTexture, gradientMap: gradient, side: DoubleSide, alphaTest: 0.5, alphaToCoverage: true }),
  );
  const front = part(
    hair,
    scaleLikeHead(
      new SphereGeometry(
        HAIR_RADIUS,
        64,
        56,
        FRINGE_PATCH.phiStart,
        FRINGE_PATCH.phiLength,
        FRINGE_PATCH.thetaStart,
        FRINGE_PATCH.thetaLength,
      ),
    ),
    fringeMaterial,
    false,
  );
  front.renderOrder = 2;

  // Ahoge: the single stubborn strand on top
  const ahoge = new Group();
  ahoge.position.set(0.02, 0.53, 0.04);
  hair.add(ahoge);
  const curve = new CatmullRomCurve3([
    new Vector3(0, 0, 0),
    new Vector3(0.02, 0.1, 0.02),
    new Vector3(0.09, 0.18, 0.05),
    new Vector3(0.16, 0.16, 0.08),
  ]);
  part(ahoge, new TubeGeometry(curve, 24, 0.016, 8, false), materials.hair);

  // Hair clip: two small bars echoing the brand mark
  const clip = new Group();
  clip.position.set(0.31, 0.26, 0.345);
  clip.rotation.order = 'YXZ';
  clip.rotation.set(-0.5, 0.74, -0.6);
  hair.add(clip);
  part(clip, new CapsuleGeometry(0.018, 0.1, 4, 10), materials.ribbon).position.x = -0.022;
  part(clip, new CapsuleGeometry(0.018, 0.1, 4, 10), materials.clip).position.x = 0.022;

  return {
    root,
    body,
    head,
    ahoge,
    armRight: right.shoulder,
    forearmRight: right.elbow,
    armLeft: left.shoulder,
    face,
    dispose() {
      disposables.forEach((d) => d.dispose());
      gradient.dispose();
      skinGradient.dispose();
      fringeTexture.dispose();
      face.dispose();
    },
  };
}

/** The head's overall proportions, without the jaw taper, so hair hangs clear of the cheeks. */
function scaleLikeHead(geometry: SphereGeometry): SphereGeometry {
  geometry.scale(1, 0.96, 0.94);
  return geometry;
}

/** Narrows the lower half of a sphere into a soft anime jaw. */
function shapeHead(geometry: SphereGeometry): SphereGeometry {
  const pos = geometry.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y / HEAD_RADIUS;
    if (ny < 0) {
      const t = ny * ny;
      v.x *= 1 - 0.2 * t;
      v.z *= 1 - 0.08 * t;
      v.y *= 1 + 0.06 * t;
    }
    v.x *= 1.0;
    v.y *= 0.96;
    v.z *= 0.94;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}
