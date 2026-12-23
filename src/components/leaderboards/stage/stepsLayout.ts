/** How far a chosen step rises. */
export const LIFT = 0.45;

export interface StepPlace {
  x: number;
  z: number;
  tall: number;
  wide: number;
}

export interface StepsLayout {
  places: StepPlace[];
  /** The width of a step, and of the last one. */
  wide: number;
  big: number;
  /** Half the width of the whole row. */
  reach: number;
}

/** Where the casket steps stand: a row that climbs, and the last step is the wide one. */
export function stepsLayout(count: number, isPhone: boolean): StepsLayout {
  const [apart, wide] = isPhone ? [1.1, 0.56] : [1.58, 0.78];
  const big = wide * 1.35;
  const last = count - 1;
  const across = apart * (last - 1) + wide + big + 0.04;
  const half = (across + wide + big) / 2;
  const places = Array.from({ length: count }, (_, i) => ({
    x: wide - half + (i === last ? across : i * apart), z: 0.85 - i * 0.16, tall: 1.05 + i * 0.28, wide: i === last ? big : wide,
  }));
  return { places, wide, big, reach: half + 0.1 };
}
