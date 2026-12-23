import * as THREE from "three";
import { LAVA } from "@/components/lava/palette";
import { NOISE } from "./moltenRock";

const VERTEX = `
varying vec2 vPool;
void main() {
  vPool = vec2(position.x, -position.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = `
uniform float time;
uniform float radius;
uniform vec2 heart;
uniform vec3 bands[6];
uniform vec3 crust[2];
varying vec2 vPool;
${NOISE}
vec2 seat(vec2 cell) { return 0.5 + 0.34 * sin(time * 0.32 + 6.2831 * spot(cell)); }

/* Distance to the nearest seam between plates, the random numbers of the plate, and where its middle is. */
vec4 plate(vec2 p, out vec2 middle) {
  vec2 home = floor(p), f = fract(p), near, mine;
  float best = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + seat(home + g) - f;
    float d = dot(r, r);
    if (d < best) { best = d; near = r; mine = g; }
  }
  float seam = 9.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 r = mine + vec2(x, y);
    r = r + seat(home + r) - f;
    if (dot(near - r, near - r) > 0.0001) seam = min(seam, dot(0.5 * (near + r), normalize(r - near)));
  }
  middle = p + near;
  return vec4(seam, spot(home + mine + 7.0), 0.0);
}

void main() {
  float rim = length(vPool) / radius;
  vec2 drift = vec2(swell(vPool * 1.3 + time * 0.07), swell(vPool * 1.3 + 9.0 - time * 0.06)) - 0.5;
  float ripple = swell(vPool * 2.1 + drift * 1.6 - time * 0.09) - 0.5;
  float heat = 0.88 - length(vPool - heart) / radius + ripple * 0.34 + drift.x * 0.16;

  float level = clamp(heat * 6.4, 0.0, 5.0);
  float low = floor(level), edge = fwidth(level) * 0.8;
  vec3 color = mix(bands[int(low)], bands[int(min(low + 1.0, 5.0))], smoothstep(1.0 - edge, 1.0, fract(level)));

  /* A plate is cold or hot as a whole, and shrinks to nothing as it nears the heat, so none is cut or pops. */
  vec2 middle;
  vec4 cell = plate(vPool * 2.15 + drift * 0.35, middle);
  float cold = length(middle) / (2.15 * radius) + (cell.y - 0.5) * 0.46 - 0.55;
  float gap = 0.035 + 0.5 * pow(1.0 - clamp(cold / 0.3, 0.0, 1.0), 2.0);
  float soft = fwidth(cell.x);
  float solid = smoothstep(gap, gap + soft, cell.x) * step(0.0, cold);
  float lip = 1.0 - smoothstep(gap + 0.035, gap + 0.035 + soft, cell.x);
  vec3 stone = mix(crust[0], crust[1], step(0.5, cell.z));
  stone = mix(stone, bands[1], 0.35 * (1.0 - smoothstep(gap, gap + 0.2, cell.x)));
  color = mix(color, bands[2], smoothstep(0.12, 0.3, cold));
  color = mix(color, mix(stone, bands[3], lip), solid);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

const PACE = 0.65;

export interface LavaPool {
  mesh: THREE.Mesh;
  flow: (seconds: number) => void;
}

/** The surface of the pool as one moving material: bands of heat that drift, and a crust that breaks up towards the middle. */
export function lavaPool(radius: number, heart: [number, number]): LavaPool {
  const time = { value: 20 };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      time, radius: { value: radius }, heart: { value: new THREE.Vector2(...heart) },
      bands: { value: LAVA.core.map(([, color]) => new THREE.Color(color)) },
      crust: { value: [new THREE.Color("#24110d"), new THREE.Color("#351a12")] },
    },
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 64), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.03;
  return { mesh, flow: (seconds) => { time.value += seconds * PACE; } };
}
