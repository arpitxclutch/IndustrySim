import { AiDecision, ScenarioResult, SensorPayload } from "@/lib/types";

export function buildAiDecision(predictedEvent: string, scenarios: ScenarioResult[], sensors: SensorPayload): AiDecision {
  const best = scenarios[0];
  const confidenceBase = 92 - Math.min(35, Math.abs(scenarios[0].risk - scenarios[1].risk));
  const confidence = Number(Math.max(55, Math.min(96, confidenceBase)).toFixed(1));
  const safeTimeSeconds = Math.max(25, Math.round((100 - best.risk) * 3.1));
  const rootCause = sensors.gas_ppm > 500 ? "Potential valve leakage causing gas accumulation" : sensors.temperature > 48 ? "Rapid thermal rise in reactor jacket" : "Early anomaly across process zone";

  return {
    predictedEvent,
    confidence,
    safeTimeSeconds,
    rootCause,
    actions: [
      best.title,
      best.control.relay ? "Maintain relay power path" : "Isolate relay-controlled line",
      sensors.motion ? "Evacuate occupied zone via Exit B" : "Lock zone and monitor",
    ],
    productionLossPct: Number((best.cost * 1.2).toFixed(1)),
    reasoning: `Selected ${best.title} because it provides the lowest combined risk-cost score (${best.risk.toFixed(1)} risk, ${best.cost.toFixed(1)} cost). Current sensor pattern: gas ${sensors.gas_ppm.toFixed(0)} ppm, temperature ${sensors.temperature.toFixed(1)}°C, flame ${sensors.flame ? "detected" : "not detected"}.`,
  };
}
