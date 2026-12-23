import * as THREE from "three";
import { LAVA } from "@/components/lava/palette";
import { lavaClock, NOISE } from "./moltenRock";

const VERTEX = `
varying vec2 vRun;
varying float vHeight;
void main() { vRun = uv; vHeight = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAGMENT = `
uniform float clock;
uniform float heat;
uniform float seed;
uniform vec3 bands[6];
varying vec2 vRun;
varying float vHeight;
${NOISE}
void main() {
  float across = abs(vRun.x * 2.0 - 1.0);
  float along = vRun.y;
  if (across > 0.68 + 0.5 * (swell(vec2(vRun.x * 2.0 + seed, along * 3.2 - clock * 0.32)) - 0.35)) discard;
  float slide = swell(vec2(vRun.x * 3.5 + seed, along * 2.6 - clock * 0.26));
  float level = clamp((1.0 - across) * 2.6 + (slide - 0.5) * 3.0 + heat, 0.0, 4.0);
  vec3 color = bands[int(floor(level + 0.5))];
  color *= smoothstep(-0.6, -0.12, vHeight);
  gl_FragColor = vec4(color, smoothstep(-0.6, -0.3, vHeight));
  #include <colorspace_fragment>
}`;

/** The cut through a stream: how far each edge is to the side, and how far it stands off the rock. The outer edges are in the rock. */
const CUT: [number, number][] = [[-1, -0.045], [-0.6, 0.02], [0, 0.045], [0.6, 0.02], [1, -0.045]];
const STEPS = 40;

type Place = [number, number, number];

function streamShape(points: Place[], sideways: [number, number], width: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const length = curve.getLength();
  const across = new THREE.Vector3(sideways[0], 0, sideways[1]);
  const [places, runs, faces]: [number[], number[], number[]] = [[], [], []];
  for (let i = 0; i <= STEPS; i += 1) {
    const at = curve.getPointAt(i / STEPS);
    const off = across.clone().cross(curve.getTangentAt(i / STEPS)).normalize();
    for (const [side, away] of CUT) {
      const place = at.clone().addScaledVector(across, (width / 2) * side).addScaledVector(off, away);
      places.push(place.x, place.y, place.z);
      runs.push((side + 1) / 2, (i / STEPS) * length);
    }
    for (let k = 0; i < STEPS && k < CUT.length - 1; k += 1) {
      const [a, b] = [i * CUT.length + k, (i + 1) * CUT.length + k];
      faces.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(runs, 2));
  shape.setIndex(faces);
  return shape;
}

export interface StreamLook {
  heat: number;
  seed: number;
}

/** A thick stream along a path of points that lie on the rock. */
export function rockStream(points: Place[], sideways: [number, number], width: number, { heat, seed }: StreamLook): THREE.Mesh {
  return new THREE.Mesh(streamShape(points, sideways, width), new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, transparent: true,
    uniforms: {
      clock: lavaClock, heat: { value: heat }, seed: { value: seed },
      bands: { value: LAVA.core.map(([, color]) => new THREE.Color(color)) },
    },
  }));
}

export interface Ledge extends StreamLook {
  middle: [number, number];
  angle: number;
  /** Where on the ledge the stream starts, from the middle out. */
  from: number;
  wall: number;
  ledge: number;
  foot: number;
  width: number;
}

/** A stream that leaves a ledge at a wall and stays on that wall down to its foot. */
export function overLedge({ middle: [x, z], angle, from, wall, ledge, foot, width, heat, seed }: Ledge): THREE.Mesh {
  const [out, down] = [Math.cos(angle), Math.sin(angle)];
  const at = (away: number, y: number): Place => [x + out * away, y, z + down * away];
  const drop = ledge - foot;
  const points = [
    at(from, ledge), at(wall - 0.05, ledge - 0.004), at(wall - 0.008, ledge - 0.02), at(wall + 0.004, ledge - 0.07),
    at(wall + 0.006, ledge - drop * 0.35), at(wall + 0.008, ledge - drop * 0.7), at(wall + 0.01, foot),
  ];
  return rockStream(points, [-down, out], width, { heat, seed });
}

/** A stream from the top of a column down its side, for a column that stands at `x`, `z`. */
export function columnSpill({ x, z, tall, wall, start, out, width, seed }: {
  x: number; z: number; tall: number; wall: number; start: number; out: number; width: number; seed: number;
}): THREE.Mesh {
  const down = 0.5;
  const at = (away: number, y: number): Place => [x + out * away, y, z + down * away];
  const points = [at(start, tall + 0.01), at(wall - 0.045, tall + 0.008), at(wall, tall - 0.06), at(wall + 0.006, tall * 0.5), at(wall + 0.01, -0.03)];
  return rockStream(points, [-down, out], width, { heat: 0, seed });
}
