import type * as THREE from "three";

/** The one clock of all moving lava, as a uniform the materials share. */
export const lavaClock = { value: 0 };

export const NOISE = `
vec2 spot(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float swell(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(spot(i).x, spot(i + vec2(1, 0)).x, f.x), mix(spot(i + vec2(0, 1)).x, spot(i + vec2(1, 1)).x, f.x), f.y);
}`;

const FRACTURE = `
float fracture(vec2 p) {
  vec2 home = floor(p), f = fract(p), near = vec2(0.0), mine = vec2(0.0);
  float best = 9.0, seam = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + spot(home + g) - f;
    if (dot(r, r) < best) { best = dot(r, r); near = r; mine = g; }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = mine + vec2(x, y), r = g + spot(home + g) - f;
    if (dot(near - r, near - r) < 0.0001) continue;
    float open = step(0.55, spot((home + mine) + (home + g)).x);
    seam = min(seam, mix(9.0, dot(0.5 * (near + r), normalize(r - near)), open));
  }
  return seam;
}`;

export interface Molten {
  /** How high the heat from below reaches. */
  reach: number;
  /** How strong the glowing cracks are, from 0 to 1. */
  veins: number;
  /** The height the cracks fade out at. */
  top: number;
  /** How far the rock is under its full height, as a uniform. */
  sunk?: { value: number };
}

/** Lights a rock material from below, with thin jagged cracks that glow near the lava. */
export function meltRock(material: THREE.MeshStandardMaterial, { reach, veins, top, sunk = { value: 0 } }: Molten): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = lavaClock;
    shader.uniforms.sunk = sunk;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRock;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvRock = transformed;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vRock;\nuniform float clock;\nuniform float sunk;\n${NOISE}${FRACTURE}`)
      .replace("#include <opaque_fragment>", `
        vec3 face = normalize(cross(dFdx(vRock), dFdy(vRock)));
        float above = vRock.y + sunk;
        float low = pow(clamp(1.0 - above / ${reach.toFixed(2)}, 0.0, 1.0), 2.0) * step(-0.03, above);
        outgoingLight += vec3(1.0, 0.33, 0.05) * low * ${reach > 0.05 ? "0.3" : "0.0"};
        vec2 wall = vec2(vRock.x * 1.1 + vRock.z * 0.9, vRock.y);
        float ridge = fracture(wall * vec2(3.1, 2.3));
        float where = smoothstep(0.5, 0.64, swell(wall * vec2(1.3, 0.7) + 31.0));
        float fade = 1.0 - smoothstep(0.25, 1.0, above / ${top.toFixed(2)});
        float pulse = 0.7 + 0.3 * sin(clock * 0.7 + wall.x * 3.0);
        float side = 1.0 - smoothstep(0.35, 0.6, abs(face.y));
        float strength = where * fade * side * ${veins.toFixed(2)} * smoothstep(-0.3, 0.0, vRock.y);
        float core = 1.0 - smoothstep(0.012, 0.02, ridge);
        float halo = 1.0 - smoothstep(0.012, 0.07, ridge);
        outgoingLight += vec3(1.0, 0.16, 0.02) * halo * strength * pulse * 0.16;
        outgoingLight = mix(outgoingLight, vec3(0.8, 0.12, 0.01) * pulse, core * strength);
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `molten${reach}-${veins}-${top}`;
}

/** Lights a figure from below, most on the faces that look down, up to a height. */
export function heatFromBelow(material: THREE.Material, reach: number): void {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStage;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvStage = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStage;")
      .replace("#include <opaque_fragment>", `
        vec3 face = normalize(cross(dFdx(vStage), dFdy(vStage)));
        float low = pow(clamp(1.0 - vStage.y / ${reach.toFixed(2)}, 0.0, 1.0), 2.0);
        outgoingLight += vec3(1.0, 0.33, 0.05) * low * (0.16 + 0.5 * clamp(0.35 - face.y, 0.0, 1.0));
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `heat${reach.toFixed(2)}`;
}
