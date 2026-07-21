import { SensorPayload } from "@/lib/types";

export function computeRiskScore(sensors: SensorPayload): number {
  const gas = Math.min(100, (sensors.gas_ppm / 1000) * 100);
  const temp = Math.min(100, ((sensors.temperature - 20) / 60) * 100);
  const humidityPenalty = Math.max(0, 50 - sensors.humidity) * 0.4;
  const flame = sensors.flame ? 45 : 0;
  const motion = sensors.motion ? 8 : 0;
  const score = gas * 0.4 + temp * 0.25 + humidityPenalty * 0.15 + flame + motion;
  return Math.max(0, Math.min(100, Number(score.toFixed(1))));
}

export function classifyEvent(riskScore: number, sensors: SensorPayload): string {
  if (sensors.flame || riskScore > 85) return "Ignition risk critical near Reactor B";
  if (sensors.gas_ppm > 550) return "Gas accumulation trend in process line";
  if (riskScore > 60) return "Thermal runaway potential";
  if (riskScore > 30) return "Elevated process anomaly";
  return "Stable operation";
}
