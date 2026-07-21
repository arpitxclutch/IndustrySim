import { ControlPayload, ScenarioResult, SensorPayload } from "@/lib/types";

function score(baseRisk: number, mitigation: number, cost: number, title: string, control: ControlPayload): ScenarioResult {
  const risk = Math.max(2, Number((baseRisk * mitigation).toFixed(1)));
  return {
    id: title.toLowerCase().replace(/\s+/g, "-"),
    title,
    risk,
    cost,
    explanation: `${title} projects ${risk}% risk at next horizon with cost index ${cost.toFixed(1)}.`,
    control,
  };
}

export function runScenarios(riskScore: number, sensors: SensorPayload): ScenarioResult[] {
  const fireBoost = sensors.flame ? 0.15 : 0;

  return [
    score(riskScore, 1 + fireBoost, 0.4, "Hold State", { led: riskScore > 70 ? "red" : "yellow", buzzer: riskScore > 65, relay: true }),
    score(riskScore, 0.65 + fireBoost, 2.2, "Activate Fan 3", { led: "yellow", buzzer: false, relay: true }),
    score(riskScore, 0.42, 1.4, "Close Valve V12", { led: "red", buzzer: true, relay: false }),
    score(riskScore, 0.38, 3.4, "Sprinkler + Evacuate", { led: "red", buzzer: true, relay: false }),
  ].sort((a, b) => a.risk + a.cost - (b.risk + b.cost));
}
