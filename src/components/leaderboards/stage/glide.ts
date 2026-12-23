/** A value on its way to a goal, with its speed. */
export interface Gliding {
  at: number;
  speed: number;
}

/** Moves a value to its goal with a soft start and a soft stop. A new goal half way bends the motion and does not break it. */
export function glide(moving: Gliding, goal: number, pace: number, delta: number): number {
  const off = moving.at - goal;
  const push = (moving.speed + pace * off) * delta;
  const fade = Math.exp(-pace * delta);
  moving.speed = (moving.speed - pace * push) * fade;
  moving.at = goal + (off + push) * fade;
  if (Math.abs(moving.at - goal) < 0.002 && Math.abs(moving.speed) < 0.01) {
    moving.at = goal;
    moving.speed = 0;
  }
  return moving.at;
}
