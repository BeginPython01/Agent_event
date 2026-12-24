// How Scout walks: plain math, no React and no drawing.
// ScoutWalker.tsx asks "where are the feet now?" 60 times a second and moves the SVG.
//
// The idea, like a real walk: each leg repeats one step forever.
//   first half of the step  -> the foot stands still on the ground while the body passes over it
//   second half of the step -> the foot lifts and swings forward to the next spot
// The two legs do the same thing half a step apart, so one foot is always on the ground.
//
// Everything is in the units of the mascot drawing (viewBox 180 x 200), not in screen pixels.

export const HIP_Y = 122; // inside the body, so a leg can never come apart from it
export const GROUND_Y = 170;
const STRIDE = 13; // how far a foot reaches in front of and behind the hip
const LIFT = 11; // how high a foot rises while it swings forward
const BOB = 1.8; // the body dips when the feet are far apart, and rises when they pass

/** One full step moves the body this far. The caller uses it so the feet never slide on the ground. */
export const STEP_LENGTH = STRIDE * 4;

/** Standing still: the feet point outwards a little. While walking the legs come closer
    together, but not so close that they cross in an X. */
const LEGS = {
  left: { hip: 72, foot: 66, walkHip: 75 },
  right: { hip: 101, foot: 107, walkHip: 101 },
};

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Where one foot is, seen from its hip. `t` = how far through the step, 0 to 1. */
function footAt(t: number): { ahead: number; lift: number } {
  if (t < 0.5) return { ahead: STRIDE * (1 - 4 * t), lift: 0 }; // on the ground
  const swing = (t - 0.5) * 2;
  return { ahead: -STRIDE * Math.cos(Math.PI * swing), lift: LIFT * Math.sin(Math.PI * swing) };
}

export interface Pose {
  bob: number; // move the body down by this much
  armSwing: number; // degrees
  left: { path: string; footX: number; footY: number };
  right: { path: string; footX: number; footY: number };
}

/**
 * The whole pose at one moment.
 * - step:   how many steps Scout has made (only the part after the decimal point matters)
 * - amount: 0 = standing, 1 = walking at full speed. In between, the legs move less, so
 *           Scout eases into and out of a walk instead of snapping.
 * - dir:    1 = walking right, -1 = walking left
 */
export function poseAt(step: number, amount: number, dir: 1 | -1): Pose {
  const bob = BOB * Math.cos(step * 4 * Math.PI) * amount;
  const leg = (side: "left" | "right", offset: number) => {
    const { hip, foot, walkHip } = LEGS[side];
    const { ahead, lift } = footAt((step + offset) % 1);
    const hipX = mix(hip, walkHip, amount);
    const hipY = HIP_Y + bob;
    const footX = mix(foot, walkHip + dir * ahead, amount);
    const footY = GROUND_Y - lift * amount;
    // The knee: halfway down the leg, pushed forward when the foot is in the air.
    const kneeX = (hipX + footX) / 2 + dir * (2 + lift * 0.8) * amount;
    const kneeY = (hipY + footY) / 2;
    const r = (n: number) => n.toFixed(1);
    return { path: `M${r(hipX)} ${r(hipY)}Q${r(kneeX)} ${r(kneeY)} ${r(footX)} ${r(footY - 4)}`, footX, footY };
  };
  return { bob, armSwing: 7 * Math.sin(step * 2 * Math.PI) * amount, left: leg("left", 0), right: leg("right", 0.5) };
}
