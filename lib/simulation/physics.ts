import { SensorPayload } from "@/lib/types";

export type PhysicsState = {
  gasField: number[];
  heatField: number[];
  workerOffset: number;
  smoke: number;
};

const GRID_W = 20;
const GRID_H = 14;

const idx = (x: number, y: number) => y * GRID_W + x;

export const createPhysicsState = (): PhysicsState => ({
  gasField: new Array(GRID_W * GRID_H).fill(0),
  heatField: new Array(GRID_W * GRID_H).fill(0),
  workerOffset: 0,
  smoke: 0,
});

export function stepPhysics(state: PhysicsState, sensors: SensorPayload, running: boolean): PhysicsState {
  if (!running) {
    return state;
  }

  const gasSource = Math.max(0, sensors.gas_ppm - 250) / 600;
  const heatSource = Math.max(0, sensors.temperature - 26) / 45;

  const gasField = state.gasField.slice();
  const heatField = state.heatField.slice();

  gasField[idx(10, 6)] = Math.min(1, gasField[idx(10, 6)] + gasSource * 0.2);
  heatField[idx(9, 7)] = Math.min(1, heatField[idx(9, 7)] + heatSource * 0.25);

  for (let y = 1; y < GRID_H - 1; y += 1) {
    for (let x = 1; x < GRID_W - 1; x += 1) {
      const i = idx(x, y);
      const gasN = gasField[idx(x, y - 1)] + gasField[idx(x + 1, y)] + gasField[idx(x, y + 1)] + gasField[idx(x - 1, y)];
      const heatN = heatField[idx(x, y - 1)] + heatField[idx(x + 1, y)] + heatField[idx(x, y + 1)] + heatField[idx(x - 1, y)];
      gasField[i] = Math.max(0, Math.min(1, gasField[i] * 0.85 + gasN * 0.035 + (x > 10 ? 0.004 : 0)));
      heatField[i] = Math.max(0, Math.min(1, heatField[i] * 0.88 + heatN * 0.03));
    }
  }

  return {
    gasField,
    heatField,
    workerOffset: (state.workerOffset + 0.8) % 42,
    smoke: Math.min(1, Math.max(state.smoke * 0.94, gasSource * 0.8, heatSource * 0.75)),
  };
}

export function projectField(field: number[]) {
  const points: { x: number; y: number; intensity: number }[] = [];
  for (let y = 0; y < GRID_H; y += 1) {
    for (let x = 0; x < GRID_W; x += 1) {
      const v = field[idx(x, y)];
      if (v > 0.05) {
        points.push({ x: 25 + x * 20, y: 20 + y * 20, intensity: Number(v.toFixed(3)) });
      }
    }
  }
  return points;
}
