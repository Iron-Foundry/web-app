/* Bundles art.ts, and gives all motion in the product's scenes a period that fits one loop. Run: bun build.ts <outfile> */
import { join } from "node:path";
import { LOOP } from "./loop";

const TURN = `${((Math.PI * 2) / LOOP).toFixed(8)}`;
const LONG = LOOP.toFixed(4);
const POOL_PACE = 0.65;

/* Two copies of a flow, half a loop apart. Each one jumps back only while it is not seen. The shares are a sine and a cosine, so the mix turns at one even speed; straight shares turn twice as fast in the middle, and the lava seems to rush. */
const FLOW = `
float flowSwell(vec2 p, vec2 run, float at) {
  float a = fract(at / ${LONG}), b = fract(a + 0.5);
  float wa = sin(3.14159265 * a), wb = sin(3.14159265 * b);
  return 0.5 + wa * (swell(p + run * ${LONG} * (a - 0.5)) - 0.5) + wb * (swell(p + 17.3 + run * ${LONG} * (b - 0.5)) - 0.5);
}`;

const CHANGES: Record<string, [string, string][]> = {
  moltenRock: [
    ["mix(spot(i + vec2(0, 1)).x, spot(i + vec2(1, 1)).x, f.x), f.y);\n}`;", `mix(spot(i + vec2(0, 1)).x, spot(i + vec2(1, 1)).x, f.x), f.y);\n}${FLOW}\`;`],
    ["sin(clock * 0.7 +", `sin(clock * ${TURN} +`],
  ],
  stream: [
    ["swell(vec2(vRun.x * 2.0 + seed, along * 3.2 - clock * 0.32))", "flowSwell(vec2(vRun.x * 2.0 + seed, along * 3.2), vec2(0.0, -0.32), clock)"],
    ["swell(vec2(vRun.x * 3.5 + seed, along * 2.6 - clock * 0.26))", "flowSwell(vec2(vRun.x * 3.5 + seed, along * 2.6), vec2(0.0, -0.26), clock)"],
  ],
  pool: [
    ["0.34 * sin(time * 0.32 +", `0.07 * sin(time * ${TURN} +`],
    /* The product runs this clock at 0.65, so the speeds carry that share here. */
    ["swell(vPool * 1.3 + time * 0.07)", `flowSwell(vPool * 1.3, vec2(${0.07 * POOL_PACE}), time)`],
    ["swell(vPool * 1.3 + 9.0 - time * 0.06)", `flowSwell(vPool * 1.3 + 9.0, vec2(${-0.06 * POOL_PACE}), time)`],
    ["swell(vPool * 2.1 + drift * 1.6 - time * 0.09)", `flowSwell(vPool * 2.1 + drift * 1.6, vec2(${-0.09 * POOL_PACE}), time)`],
    [`const PACE = ${POOL_PACE};`, "const PACE = 1;"],
  ],
  scenery: [["Math.sin(seconds * 1.1)", `Math.sin(seconds * ${TURN})`], ["Math.sin(seconds * 2.7)", `Math.sin(seconds * 2 * ${TURN})`]],
  figure: [["if (idle) mixer?.clipAction(idle).play();", `if (idle && mixer) { mixer.clipAction(idle).play(); (scene.userData as { pace?: number }).pace = (Math.max(1, Math.round(${LONG} / idle.duration)) * idle.duration) / ${LONG}; }`],
    ["    const group = new THREE.Group();", "    if (mixer) mixer.timeScale = (scene.userData as { pace: number }).pace;\n    const group = new THREE.Group();"]],
  /* Embers rise in pairs half a rise apart, so a rise of two loops still repeats after one. */
  floaters: [
    ["const life = (lavaClock.value / (6 + 5 * hash(i, 82)) + hash(i, 83)) % 1;", `const twin = i % 2; i = i - twin;\n    const life = (lavaClock.value / ${2 * LOOP} + hash(i, 83) + twin * 0.5) % 1;`],
    ["Math.sin(lavaClock.value * 0.8 + i * 2.1)", `Math.sin(lavaClock.value * ${TURN} + i * 2.1)`],
    ["lavaClock.value / (3.2 + 2.6 * hash(i, 91)) + hash(i, 92)", `lavaClock.value / ${LONG} + hash(i, 92)`],
    ["Math.floor(turn) * 7 + i", "i"],
  ],
};

const built = await Bun.build({
  entrypoints: [join(import.meta.dir, "art.ts")],
  target: "browser",
  plugins: [{
    name: "one-loop",
    setup(build): void {
      build.onLoad({ filter: /leaderboards\/stage\/(moltenRock|stream|pool|scenery|figure|floaters)\.ts$/ }, async ({ path }) => {
        const name = path.split("/").pop()!.replace(".ts", "");
        let contents = await Bun.file(path).text();
        for (const [from, to] of CHANGES[name]!) {
          if (!contents.includes(from)) throw new Error(`${name}.ts no longer holds: ${from}`);
          contents = contents.replace(from, () => to);
        }
        return { contents, loader: "ts" };
      });
    },
  }],
});
if (!built.success) throw new AggregateError(built.logs, "The art page did not build");
await Bun.write(process.argv[2]!, built.outputs[0]!);
