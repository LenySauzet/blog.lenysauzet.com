export const FOLLOW_SPRING = { stiffness: 632, damping: 41, mass: 1 };

export const rubberBand = (distance: number, limit: number, stiffness = 0.55) =>
  Math.sign(distance) * limit * (1 - 1 / ((Math.abs(distance) / limit) * stiffness + 1));
