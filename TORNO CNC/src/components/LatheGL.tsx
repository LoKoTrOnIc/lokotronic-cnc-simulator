import './../glPolyfill';
import { useEffect, useRef } from 'react';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import { CHUCK_BODY, partLayout, type PartLayout, type WorkOffset } from '../engine/latheSim';
import type { SimApi } from '../state/useSimulator';

export type GfxStats = { fps: number; poly: number; vram: number; img: number; spt: number };

const ZERO: WorkOffset = { x: 0, z: 0 };

type SimRef = { current: SimApi };
type StatsRef = { current?: (s: GfxStats) => void };

export function LatheView({ simRef, statsRef }: { simRef: SimRef; statsRef: StatsRef }) {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    const glAny = gl as ExpoWebGLRenderingContext & { getContextAttributes?: () => { alpha?: boolean } | null };
    const readAttrs = glAny.getContextAttributes?.bind(glAny);
    (gl as unknown as { getContextAttributes: () => { alpha: boolean } }).getContextAttributes = () => {
      const attrs = readAttrs?.();
      return { alpha: attrs?.alpha ?? false };
    };

    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const canvas = {
      width,
      height,
      clientWidth: width,
      clientHeight: height,
      style: {},
      addEventListener() {},
      removeEventListener() {},
      getContext: () => gl,
    };
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas as unknown as HTMLCanvasElement,
      context: gl as unknown as WebGLRenderingContext,
      antialias: false,
      alpha: false,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x121a24, 1);

    const scene = new THREE.Scene();
    const ortho = new THREE.OrthographicCamera(-120, 40, 60, -60, 0.1, 2500);
    const persp = new THREE.PerspectiveCamera(30, width / Math.max(1, height), 0.1, 2500);
    let camera: THREE.Camera = ortho;

    const brushed = noiseTexture();
    const metal = (color: number, rough = 0.38) =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.62,
        roughness: rough,
        roughnessMap: brushed,
      });

    const stockMat = metal(0x2ec4cc, 0.32);
    const chuckMat = metal(0xd5dbe2, 0.28);
    const jawMat = metal(0x9aa3ad, 0.4);
    const turretMat = metal(0x3a424c, 0.45);
    const holderMat = new THREE.MeshStandardMaterial({ color: 0x1f8a45, metalness: 0.2, roughness: 0.55 });
    const insertMat = new THREE.MeshStandardMaterial({
      color: 0xe6c84a,
      metalness: 0.7,
      roughness: 0.25,
      emissive: 0x6a5a10,
      emissiveIntensity: 0.35,
    });
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0x2f62e6, metalness: 0.15, roughness: 0.45 });
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x8d949c, metalness: 0.35, roughness: 0.5 });

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(80, 120, 160);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xb9d4ff, 0.45);
    fill.position.set(-60, 20, 40);
    scene.add(fill);
    scene.add(new THREE.HemisphereLight(0xdde7f2, 0x1a1c20, 0.35));

    const grid = new THREE.GridHelper(520, 52, 0x3c5870, 0x1c2836);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -36;
    scene.add(grid);

    const axes = new THREE.Group();
    axes.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 26, 0xff3b3b, 5, 2.4));
    axes.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 34, 0x3d8bff, 5, 2.4));
    const origin = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf4f7fb, metalness: 0.4, roughness: 0.3 }));
    axes.add(origin);
    scene.add(axes);

    const spin = new THREE.Group();
    scene.add(spin);
    const turret = new THREE.Group();
    scene.add(turret);
    const extras = new THREE.Group();
    scene.add(extras);
    const machine = new THREE.Group();
    scene.add(machine);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 16, 8), turretMat);
    head.rotation.z = Math.PI / 2;
    const shank = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 7), holderMat);
    const insert = new THREE.Mesh(new THREE.ConeGeometry(2.4, 8, 4), insertMat);
    insert.rotation.z = Math.PI * 1.15;
    turret.add(head, shank, insert);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1, 8, 16), bedMat);
    scene.add(bed);

    const trailGeo = new THREE.BufferGeometry();
    const trail = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ vertexColors: true })
    );
    scene.add(trail);

    let stockMesh: THREE.Mesh | null = null;
    let chuck: THREE.Group | null = null;
    let layoutKey = '';
    let radiiKey = '';
    let trailN = -1;
    let spinAngle = 0;
    let bytes = 0;
    let stockBytes = 0;
    let frames = 0;
    let statsAcc = 0;
    let last = performance.now();
    let raf = 0;
    const drops: THREE.Mesh[] = [];
    let hoseCurve: THREE.CatmullRomCurve3 | null = null;

    const track = (geo: THREE.BufferGeometry) => {
      for (const attr of Object.values(geo.attributes)) bytes += attr.array.byteLength;
      if (geo.index) bytes += geo.index.array.byteLength;
    };

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length) {
        const child = group.children[0];
        group.remove(child);
        child.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
        });
      }
    };

    const buildStock = (sim: SimApi, layout: PartLayout) => {
      if (stockMesh) {
        spin.remove(stockMesh);
        stockMesh.geometry.dispose();
        stockMesh = null;
      }
      const step = sim.stock.step;
      const radii = sim.stock.radii;
      const cap = sim.settings.quality === 'BAJA' ? 48 : sim.settings.quality === 'ALTA' ? 180 : 100;
      const stride = Math.max(1, Math.ceil(radii.length / cap));
      const sides = sim.settings.quality === 'BAJA' ? 12 : sim.settings.quality === 'ALTA' ? 48 : 24;
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < radii.length; i += stride) {
        pts.push(new THREE.Vector2(Math.max(0.35, radii[i]), layout.faceZ - i * step));
      }
      const lastI = radii.length - 1;
      pts.push(new THREE.Vector2(Math.max(0.35, radii[lastI]), layout.faceZ - lastI * step));
      pts.sort((a, b) => a.y - b.y);
      const geo = new THREE.LatheGeometry(pts, sides);
      geo.rotateZ(-Math.PI / 2);
      geo.computeVertexNormals();
      bytes -= stockBytes;
      const before = bytes;
      track(geo);
      stockBytes = bytes - before;
      stockMesh = new THREE.Mesh(geo, stockMat);
      stockMesh.position.y = layout.centerY;
      spin.add(stockMesh);
    };

    const buildFixture = (sim: SimApi, layout: PartLayout) => {
      if (chuck) {
        spin.remove(chuck);
        chuck.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
        });
      }
      clearGroup(extras);
      clearGroup(machine);
      drops.length = 0;
      const r = layout.diameter / 2;
      chuck = new THREE.Group();
      const bodyLen = CHUCK_BODY + 8;
      const bodyGeo = new THREE.CylinderGeometry(r * 1.65, r * 1.85, bodyLen, 48);
      bodyGeo.rotateZ(Math.PI / 2);
      track(bodyGeo);
      const body = new THREE.Mesh(bodyGeo, chuckMat);
      body.position.x = layout.tailZ - bodyLen / 2 + 4;
      chuck.add(body);

      const plateGeo = new THREE.CylinderGeometry(r * 1.35, r * 1.35, 7, 48);
      plateGeo.rotateZ(Math.PI / 2);
      const plate = new THREE.Mesh(plateGeo, chuckMat);
      plate.position.x = layout.tailZ + 3;
      chuck.add(plate);

      const jawLen = Math.max(14, layout.clamped * 0.72);
      for (let i = 0; i < 3; i++) {
        const jawGeo = new THREE.BoxGeometry(jawLen, Math.max(7, r * 0.62), Math.max(6, r * 0.46));
        const jaw = new THREE.Mesh(jawGeo, jawMat);
        const ang = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const rad = r + Math.max(4, r * 0.28);
        jaw.position.set(layout.jawFaceZ - jawLen * 0.42, Math.cos(ang) * rad, Math.sin(ang) * rad);
        jaw.rotation.x = ang;
        chuck.add(jaw);
      }
      chuck.position.y = layout.centerY;
      spin.add(chuck);

      bed.scale.set(Math.max(layout.length + 30, 80), 1, 1);
      bed.position.set((layout.tailZ + layout.faceZ) / 2, layout.centerY - r - 10, 0);

      hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(layout.jawFaceZ + 8, r + 34, 10),
        new THREE.Vector3(layout.jawFaceZ + 18, r + 42, 6),
        new THREE.Vector3(layout.faceZ - 18, r + 24, 4),
        new THREE.Vector3(layout.faceZ - 4, r + 8, 2),
      ]);
      const hoseGeo = new THREE.TubeGeometry(hoseCurve, 36, 1.7, 10, false);
      track(hoseGeo);
      const hose = new THREE.Mesh(hoseGeo, hoseMat);
      const nozzle = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.4 }));
      nozzle.position.copy(hoseCurve.getPoint(1));
      extras.add(hose, nozzle);
      for (let i = 0; i < 10; i++) {
        const drop = new THREE.Mesh(
          new THREE.SphereGeometry(0.7, 8, 6),
          new THREE.MeshStandardMaterial({ color: 0x9fd7ff, transparent: true, opacity: 0.85 })
        );
        drops.push(drop);
        extras.add(drop);
      }

      buildMachine(machine, layout, metal);
    };

    const loop = () => {
      if (!alive.current) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sim = simRef.current;
      const layout = partLayout(sim.wp, sim.g54 ?? ZERO);
      const nextLayout = `${layout.length}|${layout.diameter}|${layout.clamped}|${layout.faceZ}|${layout.centerY}`;
      if (nextLayout !== layoutKey) {
        layoutKey = nextLayout;
        radiiKey = '';
        buildFixture(sim, layout);
      }
      const sample = sim.stock.radii;
      const nextRadii = `${sim.settings.quality}:${sample.length}:${sample[0]}:${sample[Math.floor(sample.length / 2)]}:${sample[sample.length - 1]}`;
      if (nextRadii !== radiiKey) {
        radiiKey = nextRadii;
        buildStock(sim, layout);
      }

      const spinning = sim.playing || sim.machine.spindleDir !== 0;
      if (spinning) {
        const rpm = Math.min(900, Math.max(420, sim.machine.s || 700));
        spinAngle += dt * (rpm / 60) * Math.PI * 2 * (sim.machine.spindleDir < 0 ? -1 : 1);
      }
      spin.rotation.x = spinAngle;

      const tool = sim.tools[Math.max(0, (sim.machine.tool || 1) - 1)] ?? sim.tools[0];
      const lz = Math.max(16, tool?.lz || 30);
      const lx = Math.max(18, tool?.lx || 36);
      turret.position.set(sim.pos.z, sim.pos.x / 2 + (sim.g54?.x ?? 0) / 2, 0);
      head.position.set(lz * 0.55, lx * 0.42, 0);
      head.scale.set(1, Math.max(0.85, lz / 34), Math.max(0.85, lx / 48));
      shank.position.set(lz * 0.28, lx * 0.2, 0);
      shank.scale.set(lz * 0.55, Math.max(6, lx * 0.12), 1);
      insert.scale.set(1, Math.max(0.7, (tool?.inscribed || 8) / 8), 1);

      const close = sim.viewMode === 'close';
      const full = sim.viewMode === 'machine';
      const pathOnly = sim.settings.debugMode === 'SOLO TRAYECTORIA';
      stockMat.color.set(close || full ? 0x7a45c4 : 0x2ec4cc);
      if (stockMesh) stockMesh.visible = !pathOnly;
      if (chuck) chuck.visible = !pathOnly;
      extras.visible = (close || full) && !pathOnly;
      machine.visible = full;
      bed.visible = close && !pathOnly;
      grid.visible = !full;

      if (hoseCurve) {
        drops.forEach((drop, i) => {
          const u = ((now / 1000) * 0.55 + i / drops.length) % 1;
          drop.position.copy(hoseCurve!.getPoint(u));
          drop.visible = spinning && (close || full);
        });
      }

      if (sim.trail.length !== trailN) {
        trailN = sim.trail.length;
        const n = trailN;
        const pos = new Float32Array(Math.max(2, n) * 3);
        const col = new Float32Array(Math.max(2, n) * 3);
        sim.trail.forEach((p, i) => {
          pos[i * 3] = p.z;
          pos[i * 3 + 1] = p.x / 2;
          pos[i * 3 + 2] = 0.6;
          const c = p.rapid ? [0.95, 0.72, 0.28] : [0.25, 1, 0.55];
          col[i * 3] = c[0];
          col[i * 3 + 1] = c[1];
          col[i * 3 + 2] = c[2];
        });
        trailGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        trailGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        trail.visible = n > 1;
      }

      const zoom = Math.max(0.15, sim.camera.zoom);
      const panX = sim.camera.x * 0.12;
      const panY = -sim.camera.y * 0.12;
      const w = gl.drawingBufferWidth;
      const h = Math.max(1, gl.drawingBufferHeight);
      if (full) {
        persp.aspect = w / h;
        persp.fov = 28;
        const cx = (layout.tailZ + layout.faceZ) / 2;
        persp.position.set(cx + 10 + panX, 48 + panY, 420 / zoom);
        persp.lookAt(cx, 6, 0);
        persp.updateProjectionMatrix();
        camera = persp;
      } else if (close) {
        persp.aspect = w / h;
        persp.fov = 32 / Math.sqrt(zoom);
        persp.position.set(layout.faceZ + 70 + panX, layout.diameter * 0.55 + panY, 150 / zoom);
        persp.lookAt(layout.jawFaceZ + layout.stick * 0.35, layout.centerY + 4, 0);
        persp.updateProjectionMatrix();
        camera = persp;
      } else {
      const aspect = w / h;
        const cx = (layout.tailZ + layout.faceZ) / 2 + panX;
        const cy = layout.centerY + panY;
        const halfH = Math.max(layout.diameter, 36) * 1.8 / zoom;
        const halfW = halfH * aspect;
        ortho.left = cx - halfW;
        ortho.right = cx + halfW;
        ortho.top = cy + halfH;
        ortho.bottom = cy - halfH;
        ortho.position.set(cx, cy, 500);
        ortho.lookAt(cx, cy, 0);
        ortho.updateProjectionMatrix();
        ortho.zoom = 1;
        camera = ortho;
      }

      renderer.render(scene, camera);
      gl.endFrameEXP();

      frames += 1;
      statsAcc += dt;
      if (statsAcc >= 0.5) {
        const info = renderer.info;
        statsRef.current?.({
          fps: frames / statsAcc,
          poly: info.render.triangles,
          vram: bytes / (1024 * 1024),
          img: info.memory.textures,
          spt: info.render.calls,
        });
        frames = 0;
        statsAcc = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  };

  return <GLView style={{ flex: 1 }} msaaSamples={0} onContextCreate={onContextCreate} />;
}

function noiseTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const n = 150 + ((x * 17 + y * 31) % 80) + ((y % 3) * 12);
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function buildMachine(group: THREE.Group, layout: PartLayout, metal: (color: number, rough?: number) => THREE.MeshStandardMaterial) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf3f5f7, metalness: 0.06, roughness: 0.62 });
  const black = new THREE.MeshStandardMaterial({ color: 0x171717, metalness: 0.25, roughness: 0.7 });
  const panel = metal(0x2a3038, 0.5);
  const screen = new THREE.MeshStandardMaterial({ color: 0x143044, emissive: 0x12384e, emissiveIntensity: 0.6, roughness: 0.3 });
  const cx = (layout.tailZ + layout.faceZ) / 2 - 6;
  const bodyW = Math.max(230, layout.length + 150);
  const back = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 118, 18), white);
  back.position.set(cx, 10, -42);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 22, 78), black);
  skirt.position.set(cx, -46, -16);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 12, 70), white);
  roof.position.set(cx, 64, -12);
  const left = new THREE.Mesh(new THREE.BoxGeometry(16, 100, 70), white);
  left.position.set(cx - bodyW / 2 + 8, 8, -12);
  const right = new THREE.Mesh(new THREE.BoxGeometry(18, 100, 70), white);
  right.position.set(cx + bodyW / 2 - 9, 8, -12);
  group.add(back, skirt, roof, left, right);

  const winX = cx - bodyW * 0.22;
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(12, 12, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xd5dee6, metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.55 })
      );
      pane.position.set(winX + col * 15, 18 + row * 15, 6);
      group.add(pane);
    }
  }
  const console = new THREE.Mesh(new THREE.BoxGeometry(42, 58, 8), panel);
  console.position.set(cx + bodyW * 0.22, 16, 8);
  const lcd = new THREE.Mesh(new THREE.BoxGeometry(30, 18, 1.2), screen);
  lcd.position.set(cx + bodyW * 0.22, 28, 12.2);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(8, 28, 8), black);
  handle.position.set(cx + bodyW / 2 + 6, 4, 10);
  group.add(console, lcd, handle);
}
